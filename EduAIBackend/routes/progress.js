const express = require('express');
const router = express.Router();
const Progress = require('../models/Progress');
const authMiddleware = require('../middleware/auth');
const { processSyncBatch, filterByTimestamp, getNextSyncTimestamp, validateSyncRequest } = require('../utils/syncUtils');

// Get user progress
router.get('/', authMiddleware, async (req, res) => {
  try {
    const progress = await Progress.find({ userId: req.userId }).populate('lessonId');
    res.json(progress);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:userId', authMiddleware, async (req, res) => {
  try {
    if (req.params.userId !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const progress = await Progress.find({ userId: req.userId }).populate('lessonId');
    res.json(progress);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update progress
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { lessonId, completed, score, attempts } = req.body;

    let progress = await Progress.findOne({ userId: req.userId, lessonId });

    if (!progress) {
      progress = new Progress({
        userId: req.userId,
        lessonId,
        completed,
        score,
        attempts: attempts || 1
      });
    } else {
      progress.completed = completed;
      progress.score = score;
      progress.attempts = (progress.attempts || 0) + 1;
      progress.lastAttemptTime = new Date();
    }

    await progress.save();

    res.json({
      success: true,
      message: 'Progress updated',
      data: progress
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Sync progress endpoint
// POST /api/progress/sync
// Request: { lastSync: "2024-05-28T12:00:00Z", items: [...] } or [...] directly
// Response: { success: true, syncedCount: 5, failed: 0, nextSync: "2024-05-28T12:35:00Z" }
router.post('/sync', authMiddleware, async (req, res) => {
  try {
    const rawItems = Array.isArray(req.body) ? req.body : req.body.items || [];
    const lastSync = !Array.isArray(req.body) ? req.body.lastSync : null;

    // Validate request
    const validation = validateSyncRequest(req, rawItems);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid sync request',
        errors: validation.errors
      });
    }

    // Filter items by timestamp for delta sync
    const itemsToSync = filterByTimestamp(rawItems, lastSync);

    if (itemsToSync.length === 0) {
      return res.json({
        success: true,
        syncedCount: 0,
        failed: 0,
        nextSync: getNextSyncTimestamp()
      });
    }

    // Process sync with conflict resolution (server wins)
    const syncResult = await processSyncBatch(Progress, req.userId, itemsToSync, 'lessonId');

    res.json({
      success: true,
      message: 'Progress sync completed',
      syncedCount: syncResult.synced,
      failed: syncResult.failed,
      errors: syncResult.errors.length > 0 ? syncResult.errors : undefined,
      nextSync: getNextSyncTimestamp()
    });
  } catch (err) {
    console.error('Progress sync error:', err);
    res.status(500).json({
      success: false,
      message: 'Progress sync failed',
      error: err.message
    });
  }
});

module.exports = router;
