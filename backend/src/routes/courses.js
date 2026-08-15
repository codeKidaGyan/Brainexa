
const express = require('express');
const router = express.Router();
const { branches, courses } = require('./courses_data');
const { db, schema, isConnected } = require('../db');
const { eq } = require('drizzle-orm');
const { authenticateToken } = require('./auth');

const inMemoryEnrollments = [];

router.get('/', (req, res) => {
  let filteredCourses = courses;
  
  if (req.query.branch && req.query.branch !== 'All') {
    filteredCourses = courses.filter(c => c.branch === req.query.branch);
  }
  
  if (req.query.search) {
    const s = req.query.search.toLowerCase();
    filteredCourses = filteredCourses.filter(c => 
      c.title.toLowerCase().includes(s) || 
      (c.instructorName && c.instructorName.toLowerCase().includes(s)) ||
      (c.description && c.description.toLowerCase().includes(s))
    );
  }

  res.json({
    branches,
    courses: filteredCourses
  });
});

router.post('/:id/enroll', authenticateToken, async (req, res) => {
  const courseId = parseInt(req.params.id);
  const userId = req.user?.id || 1;

  const course = courses.find(c => c.id === courseId);
  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }

  if (isConnected() && db) {
    try {
      const existing = await db.select().from(schema.enrollments).where(eq(schema.enrollments.userId, userId));
      const alreadyEnrolled = existing.find(e => e.courseId === courseId);
      if (!alreadyEnrolled) {
        await db.insert(schema.enrollments).values({
          userId,
          courseId,
          progress: 0,
          completedLessons: [],
        });
      }
    } catch (err) {
      console.warn('DB enrollment insert notice:', err.message);
    }
  }

  const memExists = inMemoryEnrollments.find(e => e.userId === userId && e.courseId === courseId);
  if (!memExists) {
    inMemoryEnrollments.push({
      id: Date.now(),
      userId,
      courseId,
      progress: 0,
      completedLessons: [],
      enrolledAt: new Date().toISOString()
    });
  }

  res.json({ success: true, message: `Successfully enrolled in ${course.title}!`, course });
});

router.get('/:id', (req, res) => {
  const course = courses.find(c => c.id === parseInt(req.params.id));
  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }
  res.json({ course });
});

module.exports = router;
module.exports.inMemoryEnrollments = inMemoryEnrollments;

