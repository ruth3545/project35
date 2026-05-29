const express = require('express');
const router = express.Router();
const Analytics = require('../models/Analytics');
const authMiddleware = require('../middleware/auth');
const { processSyncBatch, filterByTimestamp, getNextSyncTimestamp, validateSyncRequest } = require('../utils/syncUtils');

// Get analytics events
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { eventType, limit = 100, offset = 0 } = req.query;
    const query = { userId: req.userId };

    if (eventType) {
      query.eventType = eventType;
    }

    const events = await Analytics.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset));

    const total = await Analytics.countDocuments(query);

    res.json({
      success: true,
      data: events,
      total
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Track a single event
router.post('/event', authMiddleware, async (req, res) => {
  try {
    const { eventType, lessonId, metadata, duration, success } = req.body;

    if (!eventType) {
      return res.status(400).json({
        success: false,
        message: 'Event type is required'
      });
    }

    const event = new Analytics({
      userId: req.userId,
      eventType,
      lessonId: lessonId || null,
      metadata: metadata || {},
      duration: duration || null,
      success: success !== undefined ? success : null
    });

    await event.save();

    res.json({
      success: true,
      message: 'Event tracked',
      data: event
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get analytics summary
router.get('/summary/:period', authMiddleware, async (req, res) => {
  try {
    const { period } = req.params;

    let dateFilter;
    const now = new Date();

    switch (period) {
      case 'today':
        dateFilter = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        dateFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        dateFilter = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid period (use today, week, or month)'
        });
    }

    const events = await Analytics.aggregate([
      {
        $match: {
          userId: require('mongoose').Types.ObjectId(req.userId),
          createdAt: { $gte: dateFilter }
        }
      },
      {
        $group: {
          _id: '$eventType',
          count: { $sum: 1 },
          successCount: { $sum: { $cond: ['$success', 1, 0] } },
          avgDuration: { $avg: '$duration' }
        }
      }
    ]);

    res.json({
      success: true,
      period,
      data: events
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Sync analytics endpoint
// POST /api/analytics/sync
// Request: { lastSync: "2024-05-28T12:00:00Z", items: [...] }
// Response: { success: true, synced: 5, failed: 0, nextSync: "2024-05-28T12:35:00Z" }
router.post('/sync', authMiddleware, async (req, res) => {
  try {
    // Validate request
    const validation = validateSyncRequest(req);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid sync request',
        errors: validation.errors
      });
    }

    const { lastSync, items } = req.body;

    // Filter items by timestamp for delta sync
    const itemsToSync = filterByTimestamp(items, lastSync);

    if (itemsToSync.length === 0) {
      return res.json({
        success: true,
        synced: 0,
        failed: 0,
        nextSync: getNextSyncTimestamp()
      });
    }

    // Process sync with conflict resolution (server wins)
    const syncResult = await processSyncBatch(Analytics, req.userId, itemsToSync, null);

    res.json({
      success: true,
      synced: syncResult.synced,
      failed: syncResult.failed,
      errors: syncResult.errors.length > 0 ? syncResult.errors : undefined,
      nextSync: getNextSyncTimestamp()
    });
  } catch (err) {
    console.error('Analytics sync error:', err);
    res.status(500).json({
      success: false,
      message: 'Analytics sync failed',
      error: err.message
    });
  }
});

module.exports = router;
