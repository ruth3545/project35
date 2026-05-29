const express = require('express');
const router = express.Router();
const CompilerHistory = require('../models/CompilerHistory');
const authMiddleware = require('../middleware/auth');
const { processSyncBatch, filterByTimestamp, getNextSyncTimestamp, validateSyncRequest } = require('../utils/syncUtils');

// Get compiler history
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;

    const history = await CompilerHistory.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset));

    const total = await CompilerHistory.countDocuments({ userId: req.userId });

    res.json({
      success: true,
      data: history,
      total
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get specific history entry
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const entry = await CompilerHistory.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!entry) {
      return res.status(404).json({
        success: false,
        message: 'Compiler history entry not found'
      });
    }

    res.json({
      success: true,
      data: entry
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Log code execution
router.post('/log', authMiddleware, async (req, res) => {
  try {
    const { code, language = 'python', output, error, executionTime, lessonId } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Code is required'
      });
    }

    const entry = new CompilerHistory({
      userId: req.userId,
      lessonId,
      code,
      language,
      output: output || null,
      error: error || null,
      executionTime: executionTime || null
    });

    await entry.save();

    res.json({
      success: true,
      message: 'Code execution logged',
      data: entry
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Delete history entry
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const entry = await CompilerHistory.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!entry) {
      return res.status(404).json({
        success: false,
        message: 'Compiler history entry not found'
      });
    }

    res.json({
      success: true,
      message: 'Compiler history entry deleted'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Sync compiler history endpoint
// POST /api/compiler/sync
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
    const syncResult = await processSyncBatch(CompilerHistory, req.userId, itemsToSync, null);

    res.json({
      success: true,
      synced: syncResult.synced,
      failed: syncResult.failed,
      errors: syncResult.errors.length > 0 ? syncResult.errors : undefined,
      nextSync: getNextSyncTimestamp()
    });
  } catch (err) {
    console.error('Compiler sync error:', err);
    res.status(500).json({
      success: false,
      message: 'Compiler sync failed',
      error: err.message
    });
  }
});

module.exports = router;
