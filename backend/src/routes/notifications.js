const express = require('express');
const router = express.Router();
const { db, schema, isConnected } = require('../db');
const { eq, desc, and } = require('drizzle-orm');
const { inMemoryActivities } = require('./activity');

// In-memory fallback stores
const inMemoryNotifications = [];
const inMemorySettings = {};

// Helper: compute streak from activity events
function computeStreakFromEvents(events) {
  if (events.length === 0) return 0;
  const daySet = new Set();
  events.forEach(e => {
    const d = new Date(e.createdAt);
    daySet.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
  });
  const today = new Date();
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const check = new Date(today);
    check.setDate(check.getDate() - i);
    const key = `${check.getFullYear()}-${check.getMonth()}-${check.getDate()}`;
    if (daySet.has(key)) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

// Helper: check if user studied today
function hasStudiedToday(events) {
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return events.some(e => new Date(e.createdAt) >= todayStart);
}

// Helper: check if streak was broken yesterday (had streak before, missed yesterday)
function wasStreakBrokenYesterday(events) {
  if (events.length === 0) return false;
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = `${yesterday.getFullYear()}-${yesterday.getMonth()}-${yesterday.getDate()}`;
  
  const twoDaysAgo = new Date(today);
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
  const twoDaysAgoKey = `${twoDaysAgo.getFullYear()}-${twoDaysAgo.getMonth()}-${twoDaysAgo.getDate()}`;
  
  const daySet = new Set();
  events.forEach(e => {
    const d = new Date(e.createdAt);
    daySet.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
  });

  // Had activity 2 days ago but not yesterday = streak broken
  return daySet.has(twoDaysAgoKey) && !daySet.has(yesterdayKey);
}

// Helper: get user events (merged DB + in-memory)
async function getUserEvents(userId) {
  let dbEvents = [];
  let memEvents = [];

  if (isConnected() && db) {
    try {
      dbEvents = await db.select()
        .from(schema.activityEvents)
        .where(eq(schema.activityEvents.userId, userId))
        .orderBy(desc(schema.activityEvents.createdAt));
    } catch (err) {
      console.warn('Notification events query:', err.message);
    }
  }

  memEvents = inMemoryActivities
    .filter(e => e.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (dbEvents.length > 0 && memEvents.length > 0) {
    const dbIds = new Set(dbEvents.map(e => e.id));
    const uniqueMemEvents = memEvents.filter(e => !dbIds.has(e.id));
    return [...dbEvents, ...uniqueMemEvents].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  return dbEvents.length > 0 ? dbEvents : memEvents;
}

// Helper: generate smart notifications based on user activity
async function generateSmartNotifications(userId) {
  const events = await getUserEvents(userId);
  const generated = [];
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  const streak = computeStreakFromEvents(events);
  const studiedToday = hasStudiedToday(events);
  const streakBroken = wasStreakBrokenYesterday(events);

  // Daily study reminder — if user hasn't studied today
  if (!studiedToday) {
    generated.push({
      type: 'daily_reminder',
      title: 'Time to study! 📚',
      description: streak > 0
        ? `You have a ${streak}-day streak going! Don't let it break — study now to keep it alive.`
        : 'Start your study session today. Every small step counts toward your goals!',
      actionUrl: '/courses',
    });
  }

  // Streak break warning — if user has a streak and hasn't studied today  
  if (streak > 0 && !studiedToday) {
    const hoursLeft = 24 - now.getHours();
    generated.push({
      type: 'streak_warning',
      title: `⚠️ Streak Alert! ${streak}-day streak at risk`,
      description: `Complete any activity in the next ${hoursLeft} hours to preserve your ${streak}-day learning streak!`,
      actionUrl: '/quizzes',
    });
  }

  // Streak broken — if streak was broken yesterday
  if (streakBroken) {
    generated.push({
      type: 'streak_broken',
      title: '💔 Streak Broken',
      description: 'You missed yesterday and your streak was reset. No worries — start building a new one today!',
      actionUrl: '/',
    });
  }

  // Achievement milestones
  const totalQuizzes = events.filter(e => e.eventType === 'quiz_complete').length;
  const totalLessons = events.filter(e => e.eventType === 'lesson_watch').length;
  const totalMinutes = events.reduce((sum, e) => sum + (e.durationMinutes || 0), 0);

  const milestones = [
    { check: streak >= 7, type: 'achievement', title: '🔥 7-Day Streak!', desc: 'Amazing! You\'ve studied for 7 consecutive days. Keep the momentum!' },
    { check: streak >= 30, type: 'achievement', title: '🏆 30-Day Streak!', desc: 'Incredible dedication! A full month of daily learning. You\'re unstoppable!' },
    { check: totalQuizzes >= 5, type: 'achievement', title: '🧠 Quiz Champion', desc: `You've completed ${totalQuizzes} quizzes! Your knowledge is growing fast.` },
    { check: totalQuizzes >= 10, type: 'achievement', title: '🎯 Quiz Master', desc: `${totalQuizzes} quizzes mastered! You're becoming an expert.` },
    { check: totalLessons >= 10, type: 'achievement', title: '📖 Bookworm', desc: `${totalLessons} lessons completed! You're on a great learning path.` },
    { check: totalMinutes >= 600, type: 'achievement', title: '⏰ 10-Hour Club', desc: `You've studied for over 10 hours total. That's real commitment!` },
  ];

  milestones.forEach(m => {
    if (m.check) {
      generated.push({
        type: m.type,
        title: m.title,
        description: m.desc,
        actionUrl: '/analytics',
      });
    }
  });

  return generated;
}

// GET /api/notifications — Get user's notifications with smart auto-generated ones
router.get('/', async (req, res) => {
  const userId = req.user?.id || 1;

  // Get persisted notifications
  let savedNotifications = [];
  if (isConnected() && db) {
    try {
      savedNotifications = await db.select()
        .from(schema.notifications)
        .where(eq(schema.notifications.userId, userId))
        .orderBy(desc(schema.notifications.createdAt));
    } catch (err) {
      console.warn('Notifications query:', err.message);
    }
  }

  if (savedNotifications.length === 0) {
    savedNotifications = inMemoryNotifications
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // Generate smart notifications
  const smartNotifications = await generateSmartNotifications(userId);

  // Merge: smart notifications that don't already exist in saved (by type + today's date)
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysSaved = savedNotifications.filter(n =>
    new Date(n.createdAt).toISOString().split('T')[0] === todayStr
  );
  const todaysSavedTypes = new Set(todaysSaved.map(n => n.type));

  const newSmartNotifications = smartNotifications.filter(n => !todaysSavedTypes.has(n.type));

  // Save new smart notifications
  for (const notif of newSmartNotifications) {
    const entry = {
      id: Date.now() + Math.random(),
      userId,
      type: notif.type,
      title: notif.title,
      description: notif.description,
      read: false,
      actionUrl: notif.actionUrl,
      createdAt: new Date().toISOString(),
    };

    if (isConnected() && db) {
      try {
        await db.insert(schema.notifications).values({
          userId,
          type: notif.type,
          title: notif.title,
          description: notif.description,
          actionUrl: notif.actionUrl,
        });
      } catch (err) {
        console.warn('Notification insert:', err.message);
      }
    }

    inMemoryNotifications.push(entry);
    savedNotifications.unshift(entry);
  }

  // Return last 20 notifications
  const notifications = savedNotifications.slice(0, 20).map(n => ({
    id: n.id,
    type: n.type,
    title: n.title,
    description: n.description,
    read: n.read || false,
    actionUrl: n.actionUrl || n.action_url,
    createdAt: n.createdAt || n.created_at,
  }));

  res.json({ notifications });
});

// POST /api/notifications/mark-read — Mark notifications as read
router.post('/mark-read', async (req, res) => {
  const userId = req.user?.id || 1;
  const { ids } = req.body; // array of notification IDs, or 'all'

  if (isConnected() && db) {
    try {
      if (ids === 'all') {
        await db.update(schema.notifications)
          .set({ read: true })
          .where(eq(schema.notifications.userId, userId));
      } else if (Array.isArray(ids)) {
        for (const id of ids) {
          await db.update(schema.notifications)
            .set({ read: true })
            .where(and(eq(schema.notifications.id, id), eq(schema.notifications.userId, userId)));
        }
      }
    } catch (err) {
      console.warn('Mark read DB:', err.message);
    }
  }

  // Also mark in-memory
  inMemoryNotifications.forEach(n => {
    if (n.userId === userId) {
      if (ids === 'all' || (Array.isArray(ids) && ids.includes(n.id))) {
        n.read = true;
      }
    }
  });

  res.json({ success: true });
});

// GET /api/notifications/settings — Get notification preferences
router.get('/settings', async (req, res) => {
  const userId = req.user?.id || 1;

  let settings = {
    dailyReminderEnabled: true,
    dailyReminderTime: '09:00',
    streakAlertsEnabled: true,
    achievementAlertsEnabled: true,
  };

  if (isConnected() && db) {
    try {
      const rows = await db.select()
        .from(schema.notificationSettings)
        .where(eq(schema.notificationSettings.userId, userId));
      if (rows.length > 0) {
        settings = {
          dailyReminderEnabled: rows[0].dailyReminderEnabled ?? true,
          dailyReminderTime: rows[0].dailyReminderTime || '09:00',
          streakAlertsEnabled: rows[0].streakAlertsEnabled ?? true,
          achievementAlertsEnabled: rows[0].achievementAlertsEnabled ?? true,
        };
      }
    } catch (err) {
      console.warn('Notification settings query:', err.message);
    }
  }

  if (inMemorySettings[userId]) {
    settings = { ...settings, ...inMemorySettings[userId] };
  }

  res.json({ settings });
});

// POST /api/notifications/settings — Update notification preferences
router.post('/settings', async (req, res) => {
  const userId = req.user?.id || 1;
  const { dailyReminderEnabled, dailyReminderTime, streakAlertsEnabled, achievementAlertsEnabled } = req.body;

  const update = {
    dailyReminderEnabled: dailyReminderEnabled ?? true,
    dailyReminderTime: dailyReminderTime || '09:00',
    streakAlertsEnabled: streakAlertsEnabled ?? true,
    achievementAlertsEnabled: achievementAlertsEnabled ?? true,
  };

  if (isConnected() && db) {
    try {
      const existing = await db.select()
        .from(schema.notificationSettings)
        .where(eq(schema.notificationSettings.userId, userId));

      if (existing.length > 0) {
        await db.update(schema.notificationSettings)
          .set({ ...update, updatedAt: new Date() })
          .where(eq(schema.notificationSettings.userId, userId));
      } else {
        await db.insert(schema.notificationSettings).values({ userId, ...update });
      }
    } catch (err) {
      console.warn('Notification settings update:', err.message);
    }
  }

  inMemorySettings[userId] = update;

  res.json({ success: true, settings: update });
});

module.exports = router;
