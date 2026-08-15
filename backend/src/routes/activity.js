const express = require('express');
const router = express.Router();
const { db, schema, isConnected } = require('../db');

// In-memory fallback for activity events
const inMemoryActivities = [];

// POST /api/activity/track — Record an activity event
router.post('/track', async (req, res) => {
  const userId = req.user?.id || 1;
  const { eventType, durationMinutes = 0, metadata = {} } = req.body;

  if (!eventType) {
    return res.status(400).json({ error: 'eventType is required' });
  }

  const event = {
    id: Date.now(),
    userId,
    eventType,
    durationMinutes: Math.max(0, Math.round(durationMinutes)),
    metadata,
    createdAt: new Date().toISOString(),
  };

  // Save to DB if connected
  if (isConnected() && db) {
    try {
      await db.insert(schema.activityEvents).values({
        userId,
        eventType,
        durationMinutes: event.durationMinutes,
        metadata,
      });
    } catch (err) {
      console.warn('Activity DB insert fallback:', err.message);
    }
  }

  // Always save to in-memory as well
  inMemoryActivities.push(event);

  res.json({ success: true, event });
});

// GET /api/activity/events — Get all activity events for a user (used internally)
router.get('/events', async (req, res) => {
  const userId = req.user?.id || 1;

  let events = [];

  if (isConnected() && db) {
    try {
      const { eq, desc } = require('drizzle-orm');
      events = await db.select()
        .from(schema.activityEvents)
        .where(eq(schema.activityEvents.userId, userId))
        .orderBy(desc(schema.activityEvents.createdAt));
    } catch (err) {
      console.warn('Activity DB query fallback:', err.message);
    }
  }

  if (events.length === 0) {
    events = inMemoryActivities
      .filter(e => e.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  res.json({ events });
});

// Export both router and in-memory store (so dashboard/analytics can access it)
module.exports = router;
module.exports.inMemoryActivities = inMemoryActivities;
