# EduAI Backend API Documentation

## Overview
RESTful API for EduAI Tutor backend. All endpoints require JWT authentication unless specified.

## Base URL
```
http://localhost:5000/api
```

## Authentication

### Request Headers
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### JWT Token
Obtained from `/auth/login` or `/auth/register`. Valid for 7 days.

---

## Endpoints

### Authentication

#### Register User
```
POST /auth/register
```

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": "user_id",
    "email": "john@example.com",
    "name": "John Doe"
  }
}
```

#### Login
```
POST /auth/login
```

**Request:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user_id",
    "email": "john@example.com",
    "name": "John Doe",
    "isPremium": false,
    "premiumExpiry": null
  }
}
```

#### Refresh Token
```
POST /auth/refresh-token
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Token refreshed",
  "token": "new_jwt_token"
}
```

---

### Lessons

#### Get All Lessons
```
GET /lessons
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "lesson_id",
      "courseId": "python-basics",
      "title": "Introduction to Variables",
      "explanation": "...",
      "codeExample": "...",
      "exercise": "...",
      "difficulty": "beginner",
      "order": 1
    }
  ],
  "total": 10
}
```

#### Get Lessons by Course
```
GET /lessons/:courseId
```

**Example:**
```
GET /lessons/python-basics
```

#### Get Single Lesson
```
GET /lessons/detail/:lessonId
```

---

### Progress

#### Get User Progress
```
GET /progress
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "progress_id",
      "userId": "user_id",
      "lessonId": "lesson_id",
      "completed": true,
      "attempts": 3,
      "score": 85,
      "timeSpent": 45
    }
  ]
}
```

#### Update Progress
```
POST /progress
Authorization: Bearer <token>
```

**Request:**
```json
{
  "lessonId": "lesson_id",
  "completed": true,
  "score": 85,
  "attempts": 3
}
```

**Response:**
```json
{
  "success": true,
  "message": "Progress updated",
  "data": {
    "_id": "progress_id",
    "userId": "user_id",
    "lessonId": "lesson_id",
    "completed": true,
    "attempts": 3,
    "score": 85
  }
}
```

#### Sync Progress (Batch)
```
POST /progress/sync
Authorization: Bearer <token>
```

**Request:**
```json
[
  {
    "lessonId": "lesson1",
    "completed": true,
    "score": 80
  },
  {
    "lessonId": "lesson2",
    "completed": false,
    "attempts": 2
  }
]
```

**Response:**
```json
{
  "success": true,
  "message": "Progress synced",
  "syncedCount": 2
}
```

---

### AI Mentor

#### Ask AI Mentor
```
POST /ai/mentor
Authorization: Bearer <token>
```

**Request:**
```json
{
  "lessonTitle": "Python Loops",
  "question": "Why is my loop infinite?",
  "contextData": {
    "courseId": "python-basics",
    "lessonId": "lesson5",
    "completedLessons": 4,
    "weakTopics": ["variables"],
    "compilerErrors": ["IndentationError"]
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "AI response generated",
  "response": "Based on your context, infinite loops usually occur...",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### Summarize Lesson
```
POST /ai/summarize
Authorization: Bearer <token>
```

**Request:**
```json
{
  "lessonTitle": "Python Loops",
  "timeSpent": 45,
  "exercisesPassed": 3,
  "exercisesFailed": 1
}
```

**Response:**
```json
{
  "success": true,
  "message": "Lesson summary generated",
  "response": "You learned about loops today...",
  "timestamp": "2024-01-15T10:35:00Z"
}
```

---

### Compiler

#### Execute Code
```
POST /compiler/execute
Authorization: Bearer <token>
```

**Note:** Actual code execution happens locally on Android via Chaquopy.

**Request:**
```json
{
  "code": "print('Hello')",
  "language": "python"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Code execution request received. Executed locally on device."
}
```

---

### Subscription

#### Get Available Plans
```
GET /subscription/plans
```

**Response:**
```json
{
  "success": true,
  "message": "Available subscription plans retrieved successfully",
  "data": [
    {
      "id": "free",
      "name": "Free",
      "price": 0,
      "aiQuestions": 2,
      "durationDays": null
    },
    {
      "id": "monthly",
      "name": "Monthly",
      "price": 4.99,
      "aiQuestions": -1,
      "durationDays": 30
    },
    {
      "id": "yearly",
      "name": "Yearly",
      "price": 39.99,
      "aiQuestions": -1,
      "durationDays": 365
    }
  ]
}
```

#### Check User's Premium Status
```
POST /subscription/check
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Subscription status retrieved successfully",
  "data": {
    "userId": "user_id",
    "email": "user@example.com",
    "isPremium": false,
    "currentPlan": "free",
    "expiryDate": null,
    "aiQuestionsUsed": 5,
    "aiQuestionsLimit": 2,
    "daysRemaining": 0
  }
}
```

#### Create Subscription
```
POST /subscription/subscribe
Authorization: Bearer <token>
```

**Request:**
```json
{
  "planId": "monthly"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully subscribed to Monthly plan",
  "data": {
    "userId": "user_id",
    "email": "user@example.com",
    "plan": "monthly",
    "planName": "Monthly",
    "price": 4.99,
    "aiQuestionsLimit": -1,
    "expiryDate": "2024-03-15T10:30:00.000Z",
    "durationDays": 30,
    "activatedAt": "2024-02-15T10:30:00.000Z"
  }
}
```

#### Validate Purchase
```
POST /subscription/validate
Authorization: Bearer <token>
```

**Request:**
```json
{
  "planId": "monthly",
  "purchaseToken": "token_from_google_play",
  "productId": "monthly_subscription"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Purchase validated and subscription activated",
  "data": {
    "userId": "user_id",
    "email": "user@example.com",
    "plan": "monthly",
    "planName": "Monthly",
    "price": 4.99,
    "purchaseToken": "***",
    "productId": "monthly_subscription",
    "aiQuestionsLimit": -1,
    "expiryDate": "2024-03-15T10:30:00.000Z",
    "durationDays": 30,
    "validatedAt": "2024-02-15T10:30:00.000Z"
  }
}
```

#### Get Subscription Status (Legacy)
```
GET /subscription/status
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "userId": "user_id",
    "isPremium": false,
    "expiryDate": null,
    "plan": "free"
  }
}
```

#### Validate Purchase (Legacy - Google Play Billing)
```
POST /subscription/validate-purchase
Authorization: Bearer <token>
```

**Request:**
```json
{
  "productId": "monthly_subscription",
  "purchaseToken": "token_from_google_play"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Subscription activated",
  "data": {
    "userId": "user_id",
    "plan": "monthly",
    "planName": "Monthly",
    "expiryDate": "2024-03-15T10:30:00.000Z",
    "isPremium": true
  }
}
```

---

### Health Check

#### Server Status
```
GET /health
```

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal Server Error",
  "error": {}
}
```

---

## Rate Limiting

- 100 requests per 15 minutes per IP
- Returns `429 Too Many Requests` when exceeded

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Get Lessons (with token)
```bash
curl -X GET http://localhost:5000/api/lessons \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Deployment

See main README.md for deployment instructions.
