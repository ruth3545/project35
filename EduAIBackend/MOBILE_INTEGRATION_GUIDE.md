# Sync API Quick Start for Mobile Team

## Overview
The backend now provides comprehensive sync endpoints for offline-first synchronization of:
- Lesson progress
- User notes
- Code execution history
- Learning analytics events

## Base URL
```
https://api.example.com/api
```

## Authentication
All requests require JWT token in Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Endpoints

### 1. Sync Progress
**POST** `/progress/sync`

```json
Request:
{
  "lastSync": "2024-05-28T12:00:00Z",
  "items": [
    {
      "lessonId": "lesson_123",
      "progress": 80,
      "completed": true,
      "score": 95,
      "attempts": 3,
      "timestamp": "2024-05-28T12:30:00Z"
    }
  ]
}

Response:
{
  "success": true,
  "synced": 1,
  "failed": 0,
  "nextSync": "2024-05-28T12:35:00Z"
}
```

### 2. Sync Notes
**POST** `/notes/sync`

```json
Request:
{
  "lastSync": "2024-05-28T12:00:00Z",
  "items": [
    {
      "lessonId": "lesson_123",
      "content": "Important: Remember edge cases",
      "timestamp": "2024-05-28T12:30:00Z"
    }
  ]
}

Response:
{
  "success": true,
  "synced": 1,
  "failed": 0,
  "nextSync": "2024-05-28T12:35:00Z"
}
```

**Additional Endpoints:**
- `GET /notes` - Get all notes
- `POST /notes` - Create/update single note
- `DELETE /notes/:id` - Delete note

### 3. Sync Compiler History
**POST** `/compiler-sync/sync`

```json
Request:
{
  "lastSync": "2024-05-28T12:00:00Z",
  "items": [
    {
      "code": "print('Hello')",
      "language": "python",
      "output": "Hello",
      "error": null,
      "executionTime": 100,
      "timestamp": "2024-05-28T12:30:00Z"
    }
  ]
}

Response:
{
  "success": true,
  "synced": 1,
  "failed": 0,
  "nextSync": "2024-05-28T12:35:00Z"
}
```

**Additional Endpoints:**
- `GET /compiler-sync` - Get history (with pagination)
- `POST /compiler-sync/log` - Log single execution
- `DELETE /compiler-sync/:id` - Delete entry

### 4. Sync Analytics
**POST** `/analytics/sync`

```json
Request:
{
  "lastSync": "2024-05-28T12:00:00Z",
  "items": [
    {
      "eventType": "lesson_opened",
      "lessonId": "lesson_123",
      "metadata": { "scrollPosition": 100 },
      "duration": 300,
      "timestamp": "2024-05-28T12:30:00Z"
    },
    {
      "eventType": "exercise_completed",
      "lessonId": "lesson_123",
      "metadata": { "score": 95 },
      "success": true,
      "timestamp": "2024-05-28T12:32:00Z"
    }
  ]
}

Response:
{
  "success": true,
  "synced": 2,
  "failed": 0,
  "nextSync": "2024-05-28T12:35:00Z"
}
```

**Event Types:**
- `lesson_opened`
- `lesson_completed`
- `exercise_attempted`
- `exercise_completed`
- `ai_question`
- `code_executed`
- `note_added`
- `app_opened`
- `app_closed`

**Additional Endpoints:**
- `GET /analytics` - Get events
- `POST /analytics/event` - Track single event
- `GET /analytics/summary/:period` - Get summary (today/week/month)

## Key Features

### Delta Sync (Bandwidth Optimization)
```
1. Client stores lastSync timestamp
2. On next sync, send: lastSync = previous nextSync
3. Server only accepts items with timestamp > lastSync
4. Reduces bandwidth by ~80% on repeated syncs
```

### Batch Processing
```
- Max 100 items per request
- Safe to split large batches
- All items processed independently
- Failed items don't block others
```

### Conflict Resolution
```
If item exists on server:
  If server.updatedAt >= client.timestamp:
    Skip update (server wins)
  Else:
    Update with client data

This prevents data loss and ensures consistency
```

### Retry Logic
```
1. Requests are idempotent (safe to retry)
2. Use exponential backoff: 2s, 4s, 8s...
3. Max 3-5 retry attempts
4. Include same lastSync on retry
```

## Implementation Example

### Kotlin/Java
```kotlin
data class SyncRequest(
    val lastSync: String,  // ISO 8601 format
    val items: List<SyncItem>
)

data class SyncResponse(
    val success: Boolean,
    val synced: Int,
    val failed: Int,
    val errors: List<SyncError>?,
    val nextSync: String
)

// Usage
val request = SyncRequest(
    lastSync = lastSyncTime,  // "2024-05-28T12:00:00Z"
    items = pendingProgress
)

val response = api.syncProgress(
    "Bearer $token",
    request
)

if (response.success) {
    // Update lastSync for next sync
    preferences.putString("lastSync", response.nextSync)
    // Mark items as synced
    markAsSynced(response.synced)
}
```

### Retrofit Interface
```kotlin
interface SyncApiService {
    @POST("progress/sync")
    suspend fun syncProgress(
        @Header("Authorization") token: String,
        @Body request: SyncRequest
    ): SyncResponse

    @POST("notes/sync")
    suspend fun syncNotes(
        @Header("Authorization") token: String,
        @Body request: SyncRequest
    ): SyncResponse

    @POST("compiler-sync/sync")
    suspend fun syncCompiler(
        @Header("Authorization") token: String,
        @Body request: SyncRequest
    ): SyncResponse

    @POST("analytics/sync")
    suspend fun syncAnalytics(
        @Header("Authorization") token: String,
        @Body request: SyncRequest
    ): SyncResponse
}
```

## Best Practices

### 1. Timestamps
- Always use ISO 8601 format: `YYYY-MM-DDTHH:mm:ssZ`
- Example: `2024-05-28T12:35:45Z`
- Include timezone (Z = UTC)

### 2. Sync Triggers
Sync when:
- App launches
- Internet connection detected
- Every 30-60 minutes (timer)
- Before app close
- When 50+ items pending

### 3. Error Handling
```
success: true but synced < items.length
  → Some items failed
  → Check errors array
  → Retry failed items in next sync

success: false
  → Entire request failed
  → Check error message
  → Retry with exponential backoff
```

### 4. Data Validation
Before syncing:
- Validate all required fields are present
- Ensure timestamps are ISO 8601
- Remove null values (or be explicit)
- Check for data corruption

### 5. Rate Limiting
- 100 requests per 15 minutes per IP
- If rate limited (429):
  - Wait before retrying
  - Reduce sync frequency
  - Batch items more aggressively

## Rate Limits

- **100** requests per 15 minutes
- **1000** items max per request (use batching)
- **100** items recommended per batch

## Error Codes

| Code | Meaning | Action |
|------|---------|--------|
| 200  | Success | Continue |
| 400  | Bad request | Check request format |
| 401  | Unauthorized | Refresh token |
| 429  | Rate limited | Exponential backoff |
| 500  | Server error | Retry after delay |

## Testing

### Manual Testing
```bash
curl -X POST https://api.example.com/api/progress/sync \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "lastSync": "2024-05-28T12:00:00Z",
    "items": [{
      "lessonId": "test",
      "progress": 50,
      "timestamp": "2024-05-28T12:30:00Z"
    }]
  }'
```

## Troubleshooting

### Items not syncing
- Check token is valid
- Verify timestamp format is ISO 8601
- Ensure lastSync < item.timestamp
- Check request body format

### High error rate
- Validate JSON structure
- Check all required fields present
- Verify MongoDB connection
- Review server logs

### Data conflicts
- Server-wins strategy applied
- Older client data won't overwrite
- Use nextSync for delta sync
- Don't modify server-newer items locally

## Documentation Files

Read for more details:
- **SYNC_API_DOCUMENTATION.md** - Complete API reference
- **SYNC_IMPLEMENTATION_GUIDE.md** - Server-side details
- **tests/sync.test.js** - Test examples

## Support

For issues or questions:
1. Check documentation above
2. Review test examples
3. Check server logs
4. Contact backend team

---

**Version:** 1.0.0  
**Last Updated:** 2024-05-28  
**Status:** Ready for Mobile Integration
