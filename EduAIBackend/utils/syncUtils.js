/**
 * Sync utility for handling delta sync, conflict resolution, and batch processing
 */

const BATCH_SIZE = 100;

/**
 * Process sync items with conflict resolution
 * Server timestamp wins in case of conflicts
 * @param {Model} model - Mongoose model
 * @param {String} userId - User ID
 * @param {Array} items - Items to sync
 * @param {String} identifierField - Field that uniquely identifies each item (e.g., 'lessonId')
 * @returns {Promise} - Result with synced count and errors
 */
async function processSyncBatch(model, userId, items, identifierField) {
  const results = {
    synced: 0,
    failed: 0,
    errors: []
  };

  if (!items || items.length === 0) {
    return results;
  }

  // Process in batches
  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    const batch = items.slice(i, i + BATCH_SIZE);

    try {
      for (const item of batch) {
        try {
          // Check if item already exists on server
          const query = { userId };
          if (identifierField) {
            query[identifierField] = item[identifierField];
          }

          const existingItem = await model.findOne(query);

          // Server wins conflict resolution - only update if client item is newer
          if (existingItem) {
            const serverTime = new Date(existingItem.updatedAt || existingItem.createdAt);
            const clientTime = new Date(item.timestamp || item.updatedAt || item.createdAt);

            // If server is newer or same, skip update (server wins)
            if (serverTime >= clientTime) {
              results.synced++;
              continue;
            }
          }

          // Upsert the item
          const updateData = {
            ...item,
            userId,
            updatedAt: new Date()
          };

          await model.findOneAndUpdate(query, updateData, {
            upsert: true,
            new: true,
            runValidators: false
          });

          results.synced++;
        } catch (itemError) {
          results.failed++;
          results.errors.push({
            item: item[identifierField] || item._id,
            error: itemError.message
          });
        }
      }
    } catch (batchError) {
      results.failed += batch.length;
      results.errors.push({
        batch: `batch ${Math.floor(i / BATCH_SIZE)}`,
        error: batchError.message
      });
    }
  }

  return results;
}

/**
 * Filter items by timestamp for delta sync
 * @param {Array} items - Items to filter
 * @param {String} lastSync - ISO timestamp of last sync
 * @returns {Array} - Filtered items newer than lastSync
 */
function filterByTimestamp(items, lastSync) {
  if (!lastSync) return items;

  const lastSyncTime = new Date(lastSync);

  return items.filter(item => {
    const itemTime = new Date(item.timestamp || item.updatedAt || item.createdAt);
    if (isNaN(itemTime.getTime())) {
      return true;
    }
    return itemTime > lastSyncTime;
  });
}

/**
 * Get next sync timestamp (current time)
 * @returns {String} - ISO timestamp
 */
function getNextSyncTimestamp() {
  return new Date().toISOString();
}

/**
 * Validate sync request
 * @param {Object} req - Express request
 * @returns {Object} - Validation result
 */
function validateSyncRequest(req, items) {
  const errors = [];

  if (!req.userId) {
    errors.push('User ID not found in token');
  }

  if (!Array.isArray(items)) {
    errors.push('Items must be an array');
  }

  if (Array.isArray(items) && items.length > 1000) {
    errors.push('Too many items to sync at once (max 1000)');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

module.exports = {
  processSyncBatch,
  filterByTimestamp,
  getNextSyncTimestamp,
  validateSyncRequest,
  BATCH_SIZE
};
