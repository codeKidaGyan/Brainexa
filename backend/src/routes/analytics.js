const express = require('express');
const router = express.Router();
const { db, schema, isConnected } = require('../db');
const { eq, desc } = require('drizzle-orm');
const { inMemoryActivities } = require('./activity');

// Helper: get all activity events for a user (merges DB + in-memory)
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
      console.warn('Analytics events query fallback:', err.message);
    }
  }

  memEvents = inMemoryActivities
    .filter(e => e.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Merge: use DB events as primary, add in-memory events not already in DB
  if (dbEvents.length > 0 && memEvents.length > 0) {
    const dbIds = new Set(dbEvents.map(e => e.id));
    const uniqueMemEvents = memEvents.filter(e => !dbIds.has(e.id));
    return [...dbEvents, ...uniqueMemEvents].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  return dbEvents.length > 0 ? dbEvents : memEvents;
}

// GET /api/analytics/overview — Real student overview analytics
router.get('/overview', async (req, res) => {
  const userId = req.user?.id || 1;
  const events = await getUserEvents(userId);

  // Total study hours
  const totalMinutes = events.reduce((sum, e) => sum + (e.durationMinutes || 0), 0);
  const totalStudyHours = Math.round((totalMinutes / 60) * 10) / 10;

  // Quiz stats
  let totalQuizzes = 0;
  let averageScore = 0;

  if (isConnected() && db) {
    try {
      const attempts = await db.select().from(schema.quizAttempts).where(eq(schema.quizAttempts.userId, userId));
      if (attempts.length > 0) {
        totalQuizzes = attempts.length;
        const sumScore = attempts.reduce((acc, a) => acc + (a.percentage || 0), 0);
        averageScore = Math.round(sumScore / attempts.length);
      }
    } catch (e) {
      console.warn('Analytics quiz query:', e.message);
    }
  }

  if (totalQuizzes === 0) {
    const quizEvents = events.filter(e => e.eventType === 'quiz_complete');
    totalQuizzes = quizEvents.length;
    if (quizEvents.length > 0) {
      const totalScore = quizEvents.reduce((sum, e) => sum + (e.metadata?.percentage || 0), 0);
      averageScore = Math.round(totalScore / quizEvents.length);
    }
  }

  // Streak
  const daySet = new Set();
  events.forEach(e => {
    const d = new Date(e.createdAt);
    daySet.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
  });
  const today = new Date();
  let currentStreak = 0;
  for (let i = 0; i < 365; i++) {
    const check = new Date(today);
    check.setDate(check.getDate() - i);
    const key = `${check.getFullYear()}-${check.getMonth()}-${check.getDate()}`;
    if (daySet.has(key)) {
      currentStreak++;
    } else {
      break;
    }
  }

  // Lessons completed
  const lessonEvents = events.filter(e => e.eventType === 'lesson_watch');
  const uniqueLessons = new Set(lessonEvents.map(e => `${e.metadata?.courseId}-${e.metadata?.lessonTitle || e.metadata?.lessonId}`));
  const lessonsCompleted = uniqueLessons.size;

  // PDF pages covered
  const pdfEvents = events.filter(e => e.eventType === 'pdf_read');
  const pagesCovered = pdfEvents.reduce((sum, e) => sum + (e.metadata?.pagesCount || 1), 0);
  const docsRead = new Set(pdfEvents.map(e => e.metadata?.documentId || e.metadata?.title)).size;

  // Subject-wise breakdown from events
  const subjectMap = {};
  events.forEach(e => {
    const subject = e.metadata?.category || e.metadata?.topic || e.metadata?.title || 'General';
    if (!subjectMap[subject]) {
      subjectMap[subject] = { hours: 0, pagesCovered: 0, quizzes: 0, totalScore: 0 };
    }
    subjectMap[subject].hours += (e.durationMinutes || 0) / 60;
    if (e.eventType === 'pdf_read') {
      subjectMap[subject].pagesCovered += (e.metadata?.pagesCount || 1);
    }
    if (e.eventType === 'quiz_complete') {
      subjectMap[subject].quizzes += 1;
      subjectMap[subject].totalScore += (e.metadata?.percentage || 0);
    }
  });

  const colors = ['from-cyan-500 to-blue-600', 'from-purple-500 to-pink-600', 'from-amber-400 to-orange-500', 'from-emerald-400 to-teal-500', 'from-violet-500 to-indigo-600'];
  const subjectAnalytics = Object.entries(subjectMap).map(([subject, data], idx) => ({
    subject,
    hours: Math.round(data.hours * 10) / 10,
    pagesCovered: data.pagesCovered,
    quizzes: data.quizzes,
    avgScore: data.quizzes > 0 ? Math.round(data.totalScore / data.quizzes) : 0,
    color: colors[idx % colors.length],
  }));

  res.json({
    totalQuizzes,
    averageScore,
    currentStreak,
    longestStreak: currentStreak,
    totalStudyHours,
    lessonsCompleted,
    totalLessons: lessonsCompleted || 0,
    pagesCovered,
    docsRead,
    topicsMastered: 0,
    totalTopics: 0,
    weeklyGoalProgress: 0,
    rank: totalStudyHours > 10 ? 'Rising Star' : totalStudyHours > 0 ? 'Getting Started' : 'New Learner',
    subjectAnalytics,
  });
});

// GET /api/analytics/quiz-history — Real quiz scores from DB
router.get('/quiz-history', async (req, res) => {
  const userId = req.user?.id || 1;
  let history = [];

  if (isConnected() && db) {
    try {
      const attempts = await db.select()
        .from(schema.quizAttempts)
        .where(eq(schema.quizAttempts.userId, userId))
        .orderBy(desc(schema.quizAttempts.completedAt));

      if (attempts.length > 0) {
        history = attempts.map(a => ({
          date: a.completedAt ? new Date(a.completedAt).toISOString().split('T')[0] : 'Just now',
          topic: a.topic || 'General Programming',
          score: a.score,
          total: a.totalQuestions,
          percentage: a.percentage,
        }));
      }
    } catch (e) {
      console.warn('Quiz history DB notice:', e.message);
    }
  }

  // Also check in-memory activity events
  if (history.length === 0) {
    const events = await getUserEvents(userId);
    const quizEvents = events.filter(e => e.eventType === 'quiz_complete');
    history = quizEvents.map(e => ({
      date: new Date(e.createdAt).toISOString().split('T')[0],
      topic: e.metadata?.topic || 'General',
      score: e.metadata?.score || 0,
      total: e.metadata?.totalQuestions || 5,
      percentage: e.metadata?.percentage || 0,
    }));
  }

  res.json({ history });
});

// GET /api/analytics/weak-topics — Real topic performance from quiz attempts
router.get('/weak-topics', async (req, res) => {
  const userId = req.user?.id || 1;
  const topicMap = {};

  if (isConnected() && db) {
    try {
      const attempts = await db.select()
        .from(schema.quizAttempts)
        .where(eq(schema.quizAttempts.userId, userId))
        .orderBy(desc(schema.quizAttempts.completedAt));

      attempts.forEach(a => {
        const topic = a.topic || 'General';
        if (!topicMap[topic]) {
          topicMap[topic] = { totalScore: 0, count: 0, lastAttempt: a.completedAt };
        }
        topicMap[topic].totalScore += (a.percentage || 0);
        topicMap[topic].count++;
      });
    } catch (e) {
      console.warn('Weak topics query:', e.message);
    }
  }

  // Also check in-memory
  if (Object.keys(topicMap).length === 0) {
    const events = await getUserEvents(userId);
    const quizEvents = events.filter(e => e.eventType === 'quiz_complete');
    quizEvents.forEach(e => {
      const topic = e.metadata?.topic || 'General';
      if (!topicMap[topic]) {
        topicMap[topic] = { totalScore: 0, count: 0, lastAttempt: e.createdAt };
      }
      topicMap[topic].totalScore += (e.metadata?.percentage || 0);
      topicMap[topic].count++;
    });
  }

  const allTopics = Object.entries(topicMap).map(([topic, data]) => ({
    topic,
    avgScore: Math.round(data.totalScore / data.count),
    attempts: data.count,
    lastAttempt: data.lastAttempt ? new Date(data.lastAttempt).toISOString().split('T')[0] : 'N/A',
  }));

  const weakTopics = allTopics.filter(t => t.avgScore < 70).sort((a, b) => a.avgScore - b.avgScore);
  const masteredTopics = allTopics.filter(t => t.avgScore >= 70).sort((a, b) => b.avgScore - a.avgScore);

  res.json({ weakTopics, masteredTopics });
});

// GET /api/analytics/activity — Real daily activity from tracked events
router.get('/activity', async (req, res) => {
  const userId = req.user?.id || 1;
  const events = await getUserEvents(userId);

  const activity = [];
  const now = new Date();
  for (let i = 89; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const dayEvents = events.filter(e => {
      const d = new Date(e.createdAt);
      return d >= dayStart && d < dayEnd;
    });

    activity.push({
      date: dayStart.toISOString().split('T')[0],
      minutes: dayEvents.reduce((sum, e) => sum + (e.durationMinutes || 0), 0),
      quizzes: dayEvents.filter(e => e.eventType === 'quiz_complete').length,
      lessons: dayEvents.filter(e => e.eventType === 'lesson_watch').length,
    });
  }

  res.json({ activity });
});

// GET /api/analytics/calendar — 180-day activity heatmap data
router.get('/calendar', async (req, res) => {
  const userId = req.user?.id || 1;
  const events = await getUserEvents(userId);

  const calendar = [];
  const now = new Date();
  for (let i = 179; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const dayEvents = events.filter(e => {
      const d = new Date(e.createdAt);
      return d >= dayStart && d < dayEnd;
    });

    const minutes = dayEvents.reduce((sum, e) => sum + (e.durationMinutes || 0), 0);
    const quizzes = dayEvents.filter(e => e.eventType === 'quiz_complete').length;
    const lessons = dayEvents.filter(e => e.eventType === 'lesson_watch').length;
    const pdfs = dayEvents.filter(e => e.eventType === 'pdf_read').length;

    calendar.push({
      date: dayStart.toISOString().split('T')[0],
      minutes,
      quizzes,
      lessons,
      pdfs,
      totalActivities: dayEvents.length,
    });
  }

  res.json({ calendar });
});

module.exports = router;
