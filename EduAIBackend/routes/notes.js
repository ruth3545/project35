const express = require('express');
const router = express.Router();
const Notes = require('../models/Notes');
const authMiddleware = require('../middleware/auth');
const { processSyncBatch, filterByTimestamp, getNextSyncTimestamp, validateSyncRequest } = require('../utils/syncUtils');

// Get user notes
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { lessonId } = req.query;
    const query = { userId: req.userId };

    if (lessonId) {
      query.lessonId = lessonId;
    }

    const notes = await Notes.find(query).sort({ updatedAt: -1 });

    res.json({
      success: true,
      data: notes
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create or update a note
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { lessonId, content } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Content is required'
      });
    }

    let note = await Notes.findOneAndUpdate(
      { userId: req.userId, lessonId },
      {
        userId: req.userId,
        lessonId,
        content,
        updatedAt: new Date()
      },
      { upsert: true, new: true, runValidators: false }
    );

    res.json({
      success: true,
      message: 'Note saved',
      data: note
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Delete a note
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const note = await Notes.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    res.json({
      success: true,
      message: 'Note deleted'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Sync notes endpoint
// POST /api/notes/sync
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
    const syncResult = await processSyncBatch(Notes, req.userId, itemsToSync, null);

    res.json({
      success: true,
      synced: syncResult.synced,
      failed: syncResult.failed,
      errors: syncResult.errors.length > 0 ? syncResult.errors : undefined,
      nextSync: getNextSyncTimestamp()
    });
  } catch (err) {
    console.error('Notes sync error:', err);
    res.status(500).json({
      success: false,
      message: 'Notes sync failed',
      error: err.message
    });
  }
});

module.exports = router;
