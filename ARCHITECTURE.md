# EduAI Tutor - Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     EduAI Tutor System                       │
└─────────────────────────────────────────────────────────────┘
                              │
         ┌────────────────────┼────────────────────┐
         │                    │                    │
    ┌────▼─────┐      ┌──────▼──────┐    ┌──────▼──────┐
    │  Android  │      │  Node.js    │    │   MongoDB   │
    │    App    │      │   Backend   │    │   Atlas     │
    │  (Kotlin) │      │ (Express)   │    │   Database  │
    └────┬─────┘      └──────┬──────┘    └─────────────┘
         │                   │
         └───────────────────┘
              REST API
              (Retrofit2)
              
         ┌─────────────────────────────┐
         │   Google Gemini API         │
         │   (AI Mentor)               │
         └─────────────────────────────┘
              (Backend proxy)
```

## Data Flow

### 1. Offline-First Architecture
```
User Action (Online)
    ↓
Make API Request
    ↓
Get Response from Backend
    ↓
Store in Room Database
    ↓
Update UI
    ↓
Sync updates via WorkManager

User Action (Offline)
    ↓
Load from Room Database
    ↓
Update UI
    ↓
Queue action for sync
    ↓
When online: Sync via WorkManager
```

### 2. Authentication Flow
```
Register/Login
    ↓
Backend validates credentials
    ↓
Generate JWT token
    ↓
Store securely in EncryptedSharedPreferences
    ↓
Add token to request headers
    ↓
Access protected endpoints
```

### 3. Lesson Loading Flow
```
Open Lesson
    ↓
Check if online
    ├─ YES: Fetch from API
    │   ├─ Cache in Room DB
    │   └─ Display
    └─ NO: Load from Room DB
           └─ Display
```

### 4. AI Mentor Flow
```
Ask AI Question
    ↓
Gather context:
  - Current lesson
  - User progress
  - Failed exercises
  - Compiler errors
  - Study history
    ↓
Send to backend
    ↓
Backend proxies to Gemini API
    ↓
Receive contextual response
    ↓
Display with typing animation
    ↓
Track AI usage (freemium limits)
```

### 5. Background Sync Flow
```
App Goes Online
    ↓
WorkManager triggers
    ↓
Check what needs sync:
  - Progress updates
  - Notes
  - Compiler history
  - Analytics
    ↓
Batch API requests
    ↓
Update local db
    ↓
Mark as synced
```

## Module Architecture

### Android MVVM Pattern

```
┌─────────────────────┐
│     Activity        │ ← User Interactions
└──────────┬──────────┘
           │ observes
┌──────────▼──────────┐
│    ViewModel        │ ← State Management
└──────────┬──────────┘
           │ uses
┌──────────▼──────────┐
│    Repository       │ ← Data Access
└──────────┬──────────┘
           │
        ┌──┴────────┐
        │           │
    ┌───▼──┐   ┌───▼────┐
    │ API  │   │  Room   │
    │      │   │  Database
    └──────┘   └────────┘
```

### Backend MVC Pattern

```
Routes (Express Router)
    ↓
Middleware (Auth, validation)
    ↓
Controller Logic
    ↓
Mongoose Models
    ↓
MongoDB
```

## Key Architectural Decisions

### 1. Offline-First with Room Database
**Why**: 
- Users need to access lessons without internet
- Reduced API calls saves bandwidth
- Better user experience
- Cache reduces latency

**Trade-offs**:
- Added complexity for sync logic
- Need conflict resolution strategy
- Storage constraints on low-end devices

### 2. Repository Pattern
**Why**:
- Abstraction between data sources (API/Room)
- Easy to test
- Can switch data sources
- Single source of truth

### 3. MVVM + LiveData
**Why**:
- Reactive updates
- ViewModel survives configuration changes
- Testable
- Follow Android best practices

### 4. Chaquopy for Python Execution
**Why**:
- Full Python support
- No internet required
- Safer than browser execution
- Direct access to Android APIs

### 5. JWT Authentication
**Why**:
- Stateless (no session storage needed)
- Secure (HTTPS)
- Standard (widely supported)
- Fits REST architecture

### 6. AI Context Awareness (Backend Proxy)
**Why**:
- Never expose API keys in app
- Backend controls rate limiting
- Can cache responses
- Security and control

## Database Schema

### Room Database (Local)
```
lessons
  ├─ id (PK)
  ├─ courseId
  ├─ title
  ├─ explanation
  ├─ codeExample
  ├─ exercise
  └─ downloadedAt

progress
  ├─ id (PK)
  ├─ userId
  ├─ lessonId (FK)
  ├─ completed
  ├─ attempts
  └─ score

notes
  ├─ id (PK)
  ├─ lessonId (FK)
  ├─ userId
  ├─ content
  └─ syncedToCloud

compiler_history
  ├─ id (PK)
  ├─ userId
  ├─ code
  ├─ output
  └─ error

ai_sessions
  ├─ id (PK)
  ├─ userId
  ├─ lessonId (FK)
  ├─ question
  ├─ response
  └─ questionsAskedToday

user_stats
  ├─ userId (PK)
  ├─ totalLessonsCompleted
  ├─ totalExercisesAttempted
  ├─ studyStreakDays
  └─ totalTimeSpent

downloaded_lessons
  ├─ lessonId (PK)
  ├─ userId
  ├─ downloadedAt
  └─ isAvailableOffline
```

### MongoDB (Cloud)
```
users
  ├─ _id (PK)
  ├─ name
  ├─ email (unique)
  ├─ password (hashed)
  ├─ isPremium
  ├─ premiumExpiry
  └─ subscriptionPlan

lessons
  ├─ _id (PK)
  ├─ courseId
  ├─ title
  ├─ explanation
  ├─ codeExample
  ├─ exercise
  ├─ difficulty
  └─ order

progress
  ├─ _id (PK)
  ├─ userId (FK)
  ├─ lessonId (FK)
  ├─ completed
  ├─ attempts
  ├─ score
  └─ timeSpent

ai_history
  ├─ _id (PK)
  ├─ userId (FK)
  ├─ question
  ├─ response
  ├─ context
  └─ timestamp

compiler_logs
  ├─ _id (PK)
  ├─ userId (FK)
  ├─ code
  ├─ output
  ├─ error
  └─ timestamp
```

## API Contract

### Request/Response Pattern
```
Request:
{
  "method": "POST/GET/etc",
  "path": "/api/endpoint",
  "headers": {
    "Authorization": "Bearer token",
    "Content-Type": "application/json"
  },
  "body": { /* data */ }
}

Response:
{
  "success": true/false,
  "message": "Description",
  "data": { /* payload */ },
  "error": { /* if applicable */ }
}
```

## Performance Optimizations

### Android
1. **Lazy Loading**: Load data on demand
2. **Pagination**: Limit query results
3. **Image Compression**: Optimize images
4. **ViewHolder Pattern**: Efficient RecyclerView rendering
5. **Database Indexing**: Fast Room queries
6. **WorkManager**: Battery-efficient background sync

### Backend
1. **Query Optimization**: MongoDB indexes
2. **Response Caching**: Reduce API calls
3. **Batch Operations**: Combine multiple requests
4. **Rate Limiting**: Protect from abuse
5. **Compression**: GZIP responses

### Network
1. **Delta Sync**: Only sync changed data
2. **Offline Queue**: Minimize API calls
3. **Connection Detection**: Smart sync trigger
4. **Exponential Backoff**: Retry with delays

## Security Measures

1. **Encryption**:
   - Passwords: bcryptjs (backend)
   - Tokens: JWT with secrets
   - Shared Prefs: EncryptedSharedPreferences (Android)

2. **API Security**:
   - HTTPS/TLS required
   - Rate limiting
   - Input validation
   - CORS properly configured

3. **Data Security**:
   - No sensitive data in logs
   - API keys in environment variables
   - Secure credential storage

4. **Network Security**:
   - Certificate pinning (optional)
   - Secure socket factory
   - TLS v1.2+

## Scalability

### Horizontal Scaling
- **Backend**: Deploy multiple Node instances with load balancer
- **Database**: MongoDB Atlas auto-scaling
- **CDN**: Serve static assets globally

### Vertical Scaling
- **App**: Optimize for low-end devices
- **Backend**: Increase server specs
- **Database**: Upgrade tier

### Features Scaling
- Add more courses
- Expand AI capabilities
- Add analytics dashboard
- Implement social features

## Monitoring & Analytics

### Android
- Crash reporting (Firebase)
- Performance monitoring
- User behavior analytics
- Feature usage tracking

### Backend
- Server logs
- API performance metrics
- Database query logs
- Error tracking (Sentry)

### Database
- Query performance
- Storage usage
- Connection monitoring
- Backup status

---

**Architecture follows SOLID principles and Android best practices for maintainability and scalability.**
