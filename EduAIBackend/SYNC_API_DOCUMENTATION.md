# Sync API Endpoints Documentation

## Overview
These endpoints provide delta sync functionality for offline-first mobile app support. Each endpoint:
- Requires JWT authentication
- Accepts arrays of items to sync
- Implements server-wins conflict resolution
- Processes in batches (100 items max per batch)
- Returns sync success metrics

## General Sync Response Format
```json
{
  "success": true,
  "synced": 5,
  "failed": 0,
  "errors": [
    {
      "item": "identifier",
      "error": "error message"
    }
  ],
  "nextSync": "2024-05-28T12:35:00Z"
}
```

---

## Progress Sync

### Endpoint
`POST /api/progress/sync`

### Purpose
Sync lesson progress, scores, and completion status.

### Request
```json
{
  "lastSync": "2024-05-28T12:00:00Z",
  "items": [
    {
      "lessonId": "lesson_id_1",
      "progress": 80,
      "completed": true,
      "score": 95,
      "attempts": 3,
      "timestamp": "2024-05-28T12:30:00Z"
    },
    {
      "lessonId": "lesson_id_2",
      "progress": 50,
      "completed": false,
      "score": 60,
      "attempts": 1,
      "timestamp": "2024-05-28T12:25:00Z"
    }
  ]
}
```

### Response
```json
{
  "success": true,
  "synced": 2,
  "failed": 0,
  "nextSync": "2024-05-28T12:35:00Z"
}
```

### Notes
- Uses `lessonId` as unique identifier
- Only syncs items newer than `lastSync` timestamp
- Server timestamp wins in conflicts

---

## Notes Sync

### Endpoint
`POST /api/notes/sync`

### Purpose
Sync user study notes across lessons.

### Request
```json
{
  "lastSync": "2024-05-28T12:00:00Z",
  "items": [
    {
      "_id": "note_id_1",
      "lessonId": "lesson_id_1",
      "content": "Important: Remember to check edge cases",
      "timestamp": "2024-05-28T12:30:00Z"
    },
    {
      "_id": "note_id_2",
      "lessonId": "lesson_id_2",
      "content": "This topic is similar to...",
      "timestamp": "2024-05-28T12:20:00Z"
    }
  ]
}
```

### Response
```json
{
  "success": true,
  "synced": 2,
  "failed": 0,
  "nextSync": "2024-05-28T12:35:00Z"
}
```

### Additional Endpoints

#### Get notes
```
GET /api/notes
GET /api/notes?lessonId=lesson_id_1
```

#### Create/Update note
```
POST /api/notes
{
  "lessonId": "lesson_id_1",
  "content": "Note content here"
}
```

#### Delete note
```
DELETE /api/notes/:id
```

---

## Compiler History Sync

### Endpoint
`POST /api/compiler-sync/sync`

### Purpose
Sync code execution history and compiler output.

### Request
```json
{
  "lastSync": "2024-05-28T12:00:00Z",
  "items": [
    {
      "_id": "exec_id_1",
      "code": "print('Hello, World!')",
      "language": "python",
      "output": "Hello, World!",
      "error": null,
      "executionTime": 125,
      "timestamp": "2024-05-28T12:30:00Z"
    },
    {
      "_id": "exec_id_2",
      "code": "def foo(): pass",
      "language": "python",
      "output": null,
      "error": "IndentationError: expected an indented block",
      "executionTime": 50,
      "timestamp": "2024-05-28T12:25:00Z"
    }
  ]
}
```

### Response
```json
{
  "success": true,
  "synced": 2,
  "failed": 0,
  "nextSync": "2024-05-28T12:35:00Z"
}
```

### Additional Endpoints

#### Get compiler history
```
GET /api/compiler-sync?limit=50&offset=0
```

#### Get specific execution
```
GET /api/compiler-sync/:id
```

#### Log code execution
```
POST /api/compiler-sync/log
{
  "code": "print('test')",
  "language": "python",
  "output": "test",
  "error": null,
  "executionTime": 100,
  "lessonId": "optional_lesson_id"
}
```

#### Delete history entry
```
DELETE /api/compiler-sync/:id
```

---

## Analytics Sync

### Endpoint
`POST /api/analytics/sync`

### Purpose
Sync user activity events for learning analytics.

### Request
```json
{
  "lastSync": "2024-05-28T12:00:00Z",
  "items": [
    {
      "eventType": "lesson_opened",
      "lessonId": "lesson_id_1",
      "metadata": { "scrollPosition": 100 },
      "duration": 300,
      "timestamp": "2024-05-28T12:30:00Z"
    },
    {
      "eventType": "exercise_completed",
      "lessonId": "lesson_id_1",
      "metadata": { "score": 95 },
      "success": true,
      "timestamp": "2024-05-28T12:32:00Z"
    },
    {
      "eventType": "ai_question",
      "lessonId": "lesson_id_2",
      "metadata": { "topic": "functions" },
      "timestamp": "2024-05-28T12:35:00Z"
    }
  ]
}
```

### Response
```json
{
  "success": true,
  "synced": 3,
  "failed": 0,
  "nextSync": "2024-05-28T12:35:00Z"
}
```

### Supported Event Types
- `lesson_opened` - User opened a lesson
- `lesson_completed` - User completed a lesson
- `exercise_attempted` - User attempted an exercise
- `exercise_completed` - User completed an exercise
- `ai_question` - User asked AI a question
- `code_executed` - User executed code
- `note_added` - User added a note
- `app_opened` - App was opened
- `app_closed` - App was closed

### Additional Endpoints

#### Get analytics events
```
GET /api/analytics
GET /api/analytics?eventType=lesson_opened&limit=100&offset=0
```

#### Track single event
```
POST /api/analytics/event
{
  "eventType": "lesson_opened",
  "lessonId": "lesson_id_1",
  "metadata": { "custom": "data" },
  "duration": 300,
  "success": true
}
```

#### Get analytics summary
```
GET /api/analytics/summary/:period
```
Periods: `today`, `week`, `month`

Response:
```json
{
  "success": true,
  "period": "week",
  "data": [
    {
      "_id": "lesson_opened",
      "count": 42,
      "successCount": 40,
      "avgDuration": 285
    }
  ]
}
```

---

## Sync Implementation Details

### Conflict Resolution
- **Strategy**: Server Wins
- **Logic**: If server item has `updatedAt` >= client item's `timestamp`, skip update
- **Reasoning**: Prevents loss of data and ensures consistency

### Delta Sync (Optimization)
- Client provides `lastSync` timestamp
- Server only accepts items with `timestamp` > `lastSync`
- Reduces bandwidth and processing load

### Batch Processing
- Max batch size: **100 items per request**
- Items are processed sequentially
- Failed items don't block others
- All errors returned in response

### Retry Logic Compatibility
- Idempotent operations (upserts)
- Safe to retry failed requests
- Server won't duplicate data on retry
- Include same `lastSync` value on retry

### Rate Limiting
- 100 requests per 15 minutes (app-wide)
- Consider batch sizes to stay within limit
- Exponential backoff recommended on 429 responses

### Error Handling
```json
{
  "success": true,
  "synced": 3,
  "failed": 2,
  "errors": [
    {
      "item": "item_id_4",
      "error": "Validation failed: lessonId is required"
    },
    {
      "item": "item_id_5",
      "error": "Cast to ObjectId failed for value..."
    }
  ],
  "nextSync": "2024-05-28T12:35:00Z"
}
```

---

## Client Implementation Example

### Pseudo-code
```javascript
async function syncProgress(lastSyncTime, pendingUpdates) {
  try {
    // Filter items newer than last sync
    const itemsToSync = pendingUpdates.filter(item => 
      new Date(item.timestamp) > new Date(lastSyncTime)
    );

    if (itemsToSync.length === 0) {
      return { success: true, synced: 0 };
    }

    // Batch if needed
    const batchSize = 100;
    let totalSynced = 0;
    let totalFailed = 0;

    for (let i = 0; i < itemsToSync.length; i += batchSize) {
      const batch = itemsToSync.slice(i, i + batchSize);

      const response = await api.post('/api/progress/sync', {
        lastSync: lastSyncTime,
        items: batch
      });

      totalSynced += response.synced;
      totalFailed += response.failed;

      if (!response.success) {
        // Log errors for user
        console.error('Sync errors:', response.errors);
      }

      // Update last sync time
      lastSyncTime = response.nextSync;
    }

    // Mark synced items as uploaded
    await markAsSynced(totalSynced);

    return {
      success: true,
      synced: totalSynced,
      failed: totalFailed,
      nextSync: lastSyncTime
    };

  } catch (error) {
    // Retry with exponential backoff
    console.error('Sync failed:', error);
    throw error;
  }
}
```

---

## Best Practices

### 1. Timestamp Management
- Always use ISO 8601 format: `YYYY-MM-DDTHH:mm:ssZ`
- Ensure client and server clocks are reasonably synchronized
- Include `timestamp` field in all sync items

### 2. Network Error Recovery
- Implement exponential backoff (2s, 4s, 8s, ...)
- Max retries: 3-5 attempts
- Don't retry client-side validation errors (4xx)

### 3. Batch Size Optimization
- 100 items per request is safe
- Smaller batches (50) reduce memory usage
- Larger batches reduce request overhead

### 4. Data Validation
- Validate data before sending
- Include required fields for each item type
- Don't send null/undefined unless intentional

### 5. Background Sync Triggers
- On app launch
- When internet connection detected
- Periodically (every 30-60 minutes)
- On app close
- When reaching sync threshold (50+ pending items)

---

## Status Codes

- **200 OK**: Sync completed (check response for failures)
- **400 Bad Request**: Invalid request format
- **401 Unauthorized**: Missing or invalid token
- **429 Too Many Requests**: Rate limit exceeded
- **500 Internal Server Error**: Server error

