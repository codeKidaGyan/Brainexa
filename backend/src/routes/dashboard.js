const express = require('express');
const router = express.Router();
const { db, schema, isConnected } = require('../db');
const { eq, desc, gte } = require('drizzle-orm');
const { inMemoryActivities } = require('./activity');

// Helper: get all activity events for a user (DB + in-memory merged)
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
      console.warn('Dashboard events query fallback:', err.message);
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

// Helper: compute streak (consecutive days with activity)
function computeStreak(events) {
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

// Helper: format minutes to "Xh Ym"
function formatMinutes(totalMin) {
  if (totalMin <= 0) return '0h 0m';
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}h ${m}m`;
}

// GET /api/dashboard — Dashboard with real-time computed data
router.get('/', async (req, res) => {
  const userId = req.user?.id || 1;

  const events = await getUserEvents(userId);

  // --- Study time this week ---
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);

  const thisWeekEvents = events.filter(e => new Date(e.createdAt) >= weekAgo);
  const studyMinutesThisWeek = thisWeekEvents.reduce((sum, e) => sum + (e.durationMinutes || 0), 0);

  // Previous week for delta
  const twoWeeksAgo = new Date(now);
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
  const prevWeekEvents = events.filter(e => {
    const d = new Date(e.createdAt);
    return d >= twoWeeksAgo && d < weekAgo;
  });
  const prevWeekMinutes = prevWeekEvents.reduce((sum, e) => sum + (e.durationMinutes || 0), 0);
  const studyTimeDelta = prevWeekMinutes > 0
    ? `${studyMinutesThisWeek >= prevWeekMinutes ? '+' : ''}${Math.round(((studyMinutesThisWeek - prevWeekMinutes) / prevWeekMinutes) * 100)}%`
    : (studyMinutesThisWeek > 0 ? '+100%' : '0%');

  // --- Current streak ---
  const streak = computeStreak(events);

  // --- Average quiz score ---
  let avgQuizScore = 0;
  let quizCount = 0;
  if (isConnected() && db) {
    try {
      const attempts = await db.select().from(schema.quizAttempts).where(eq(schema.quizAttempts.userId, userId));
      if (attempts.length > 0) {
        quizCount = attempts.length;
        const totalPct = attempts.reduce((sum, a) => sum + (a.percentage || 0), 0);
        avgQuizScore = Math.round(totalPct / attempts.length);
      }
    } catch (err) {
      console.warn('Dashboard quiz query:', err.message);
    }
  }
  // Also check in-memory quiz events
  if (quizCount === 0) {
    const quizEvents = events.filter(e => e.eventType === 'quiz_complete');
    if (quizEvents.length > 0) {
      quizCount = quizEvents.length;
      const totalScore = quizEvents.reduce((sum, e) => sum + (e.metadata?.percentage || 0), 0);
      avgQuizScore = Math.round(totalScore / quizEvents.length);
    }
  }

  // --- Lessons completed ---
  const lessonEvents = events.filter(e => e.eventType === 'lesson_watch');
  const uniqueLessons = new Set(lessonEvents.map(e => `${e.metadata?.courseId}-${e.metadata?.lessonTitle || e.metadata?.lessonId}`));
  const lessonsCompleted = uniqueLessons.size;

  // --- Total lessons available ---
  let totalLessons = 0;
  if (isConnected() && db) {
    try {
      const allLessons = await db.select().from(schema.lessons);
      totalLessons = allLessons.length;
    } catch (err) {
      console.warn('Dashboard lessons count:', err.message);
    }
  }
  if (totalLessons === 0) totalLessons = lessonsCompleted || 0;

  // --- Weekly activity (minutes per day for last 7 days) ---
  const weeklyActivity = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(now);
    day.setDate(day.getDate() - i);
    const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const dayMinutes = events
      .filter(e => {
        const d = new Date(e.createdAt);
        return d >= dayStart && d < dayEnd;
      })
      .reduce((sum, e) => sum + (e.durationMinutes || 0), 0);

    weeklyActivity.push(dayMinutes);
  }

  // --- Enrolled courses ---
  let enrolledCoursesList = [];
  const { courses: allStaticCourses } = require('./courses_data');
  const { inMemoryEnrollments } = require('./courses');

  let dbEnrollments = [];
  if (isConnected() && db) {
    try {
      dbEnrollments = await db.select().from(schema.enrollments).where(eq(schema.enrollments.userId, userId));
    } catch (err) {
      console.warn('Dashboard enrollment query:', err.message);
    }
  }

  const memUserEnrollments = (inMemoryEnrollments || []).filter(e => e.userId === userId);
  const enrolledCourseIds = new Set([
    ...dbEnrollments.map(e => e.courseId),
    ...memUserEnrollments.map(e => e.courseId),
  ]);

  // Also include courses that have lesson_watch activity events
  lessonEvents.forEach(e => {
    if (e.metadata?.courseId) enrolledCourseIds.add(Number(e.metadata.courseId));
  });

  const colors = [
    'from-violet-500 to-indigo-500',
    'from-cyan-400 to-blue-500',
    'from-amber-400 to-orange-500',
    'from-emerald-400 to-teal-500',
    'from-rose-500 to-pink-600',
  ];
  const icons = ['💻', '⚡', '⚙️', '🏗️', '📡', '📚'];

  let idx = 0;
  enrolledCourseIds.forEach(courseId => {
    const match = allStaticCourses.find(c => c.id === courseId);
    if (match) {
      const courseLessonEvents = lessonEvents.filter(e => Number(e.metadata?.courseId) === match.id);
      const courseUniqueWatched = new Set(courseLessonEvents.map(e => e.metadata?.lessonTitle || e.metadata?.lessonId));
      const totalLessonsInCourse = match.lessonsCount || (match.sections ? match.sections.reduce((s, sec) => s + sec.lessons.length, 0) : 10);
      const calculatedProgress = Math.min(100, Math.round((courseUniqueWatched.size / Math.max(1, totalLessonsInCourse)) * 100));

      enrolledCoursesList.push({
        id: match.id,
        title: match.title,
        category: match.branch || 'Engineering',
        level: match.difficulty || 'Intermediate',
        progress: calculatedProgress,
        color: colors[idx % colors.length],
        icon: icons[idx % icons.length],
        lessons: totalLessonsInCourse,
      });
      idx++;
    }
  });

  // Default featured starter courses if user has not enrolled in any yet
  if (enrolledCoursesList.length === 0 && allStaticCourses.length > 0) {
    const starterCourses = allStaticCourses.slice(0, 2);
    enrolledCoursesList = starterCourses.map((match, i) => ({
      id: match.id,
      title: match.title,
      category: match.branch || 'Engineering',
      level: match.difficulty || 'Intermediate',
      progress: 0,
      color: colors[i % colors.length],
      icon: icons[i % icons.length],
      lessons: match.lessonsCount || 4,
    }));
  }

  // --- Recent activity ---
  const recentActivity = events.slice(0, 5).map(e => ({
    type: e.eventType === 'quiz_complete' ? 'quiz' : e.eventType === 'lesson_watch' ? 'lesson' : 'pdf',
    title: e.metadata?.title || e.metadata?.lessonTitle || e.metadata?.topic || e.eventType,
    score: e.metadata?.score ? `${e.metadata.score}/${e.metadata.totalQuestions}` : undefined,
    timestamp: e.createdAt,
  }));

  const statsData = {
    studyTime: formatMinutes(studyMinutesThisWeek),
    studyTimeDelta,
    streak,
    streakNote: streak > 0 ? (streak >= 7 ? 'On fire! 🔥' : 'Keep going!') : 'Start today!',
    avgQuizScore,
    avgQuizDelta: quizCount > 0 ? `${quizCount} quizzes` : 'No quizzes yet',
    lessonsCompleted,
    totalLessons,
  };

  res.json({
    stats: statsData,
    enrolledCourses: enrolledCoursesList,
    weeklyActivity,
    recentActivity,
  });
});

module.exports = router;
