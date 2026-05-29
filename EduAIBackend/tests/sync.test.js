/**
 * Sync API Endpoints Test Suite
 * 
 * Tests for progress, notes, compiler, and analytics sync endpoints
 */

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Progress = require('../models/Progress');
const Notes = require('../models/Notes');
const CompilerHistory = require('../models/CompilerHistory');
const Analytics = require('../models/Analytics');

describe('Sync API Endpoints', () => {
  let token;
  let userId;
  let lessonId;

  beforeAll(async () => {
    // Create test user
    const user = await User.create({
      name: 'Test User',
      email: 'sync-test@example.com',
      password: 'hashed_password'
    });
    userId = user._id;

    // Create test lesson
    const lesson = await mongoose.model('Lesson').create({
      courseId: 1,
      title: 'Test Lesson',
      explanation: 'Test',
      codeExample: 'test',
      exercise: 'test'
    });
    lessonId = lesson._id;

    // Generate token
    token = jwt.sign(
      { userId: userId.toString() },
      process.env.JWT_SECRET || 'test-secret'
    );
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Progress.deleteMany({});
    await Notes.deleteMany({});
    await CompilerHistory.deleteMany({});
    await Analytics.deleteMany({});
  });

  describe('Progress Sync', () => {
    test('should sync progress items', async () => {
      const now = new Date();
      const itemsToSync = [
        {
          lessonId: lessonId.toString(),
          progress: 80,
          completed: true,
          score: 95,
          attempts: 3,
          timestamp: now.toISOString()
        }
      ];

      const response = await request(app)
        .post('/api/progress/sync')
        .set('Authorization', `Bearer ${token}`)
        .send({
          lastSync: new Date(now.getTime() - 60000).toISOString(),
          items: itemsToSync
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.synced).toBe(1);
      expect(response.body.failed).toBe(0);
      expect(response.body.nextSync).toBeDefined();
    });

    test('should not sync items older than lastSync', async () => {
      const now = new Date();
      const oldTime = new Date(now.getTime() - 120000);

      const response = await request(app)
        .post('/api/progress/sync')
        .set('Authorization', `Bearer ${token}`)
        .send({
          lastSync: now.toISOString(),
          items: [
            {
              lessonId: lessonId.toString(),
              progress: 50,
              timestamp: oldTime.toISOString()
            }
          ]
        });

      expect(response.status).toBe(200);
      expect(response.body.synced).toBe(0);
    });

    test('should reject sync without token', async () => {
      const response = await request(app)
        .post('/api/progress/sync')
        .send({
          lastSync: new Date().toISOString(),
          items: []
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test('should reject sync with invalid items format', async () => {
      const response = await request(app)
        .post('/api/progress/sync')
        .set('Authorization', `Bearer ${token}`)
        .send({
          lastSync: new Date().toISOString(),
          items: 'not-an-array'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('Notes Sync', () => {
    test('should sync notes', async () => {
      const now = new Date();

      const response = await request(app)
        .post('/api/notes/sync')
        .set('Authorization', `Bearer ${token}`)
        .send({
          lastSync: new Date(now.getTime() - 60000).toISOString(),
          items: [
            {
              lessonId: lessonId.toString(),
              content: 'Important note about this lesson',
              timestamp: now.toISOString()
            }
          ]
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.synced).toBe(1);
    });

    test('should create notes via POST', async () => {
      const response = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({
          lessonId: lessonId.toString(),
          content: 'Test note'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.content).toBe('Test note');
    });

    test('should get notes', async () => {
      const response = await request(app)
        .get('/api/notes')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('Compiler Sync', () => {
    test('should sync compiler history', async () => {
      const now = new Date();

      const response = await request(app)
        .post('/api/compiler-sync/sync')
        .set('Authorization', `Bearer ${token}`)
        .send({
          lastSync: new Date(now.getTime() - 60000).toISOString(),
          items: [
            {
              code: "print('Hello')",
              language: 'python',
              output: 'Hello',
              error: null,
              executionTime: 100,
              timestamp: now.toISOString()
            }
          ]
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.synced).toBe(1);
    });

    test('should log code execution', async () => {
      const response = await request(app)
        .post('/api/compiler-sync/log')
        .set('Authorization', `Bearer ${token}`)
        .send({
          code: "x = 5",
          language: 'python',
          output: '',
          error: null,
          executionTime: 50
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.code).toBe('x = 5');
    });

    test('should get compiler history', async () => {
      const response = await request(app)
        .get('/api/compiler-sync')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('Analytics Sync', () => {
    test('should sync analytics events', async () => {
      const now = new Date();

      const response = await request(app)
        .post('/api/analytics/sync')
        .set('Authorization', `Bearer ${token}`)
        .send({
          lastSync: new Date(now.getTime() - 60000).toISOString(),
          items: [
            {
              eventType: 'lesson_opened',
              lessonId: lessonId.toString(),
              metadata: { scrollPosition: 0 },
              duration: 300,
              timestamp: now.toISOString()
            },
            {
              eventType: 'exercise_completed',
              lessonId: lessonId.toString(),
              metadata: { score: 95 },
              success: true,
              timestamp: new Date(now.getTime() + 5000).toISOString()
            }
          ]
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.synced).toBe(2);
    });

    test('should track individual event', async () => {
      const response = await request(app)
        .post('/api/analytics/event')
        .set('Authorization', `Bearer ${token}`)
        .send({
          eventType: 'lesson_opened',
          lessonId: lessonId.toString(),
          metadata: { source: 'direct' },
          duration: 120
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.eventType).toBe('lesson_opened');
    });

    test('should get analytics events', async () => {
      const response = await request(app)
        .get('/api/analytics')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    test('should filter events by type', async () => {
      const response = await request(app)
        .get('/api/analytics?eventType=lesson_opened')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      response.body.data.forEach(event => {
        expect(event.eventType).toBe('lesson_opened');
      });
    });

    test('should get analytics summary', async () => {
      const response = await request(app)
        .get('/api/analytics/summary/week')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.period).toBe('week');
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('Conflict Resolution', () => {
    test('should apply server-wins conflict resolution', async () => {
      const now = new Date();
      const pastTime = new Date(now.getTime() - 30000);

      // Create initial item on server
      await Progress.create({
        userId,
        lessonId,
        progress: 100,
        completed: true,
        score: 100,
        updatedAt: now
      });

      // Try to sync older version
      const response = await request(app)
        .post('/api/progress/sync')
        .set('Authorization', `Bearer ${token}`)
        .send({
          lastSync: pastTime.toISOString(),
          items: [
            {
              lessonId: lessonId.toString(),
              progress: 50,
              completed: false,
              score: 50,
              timestamp: pastTime.toISOString()
            }
          ]
        });

      // Server should skip update (server wins)
      const progress = await Progress.findOne({ userId, lessonId });
      expect(progress.progress).toBe(100);
    });
  });

  describe('Batch Processing', () => {
    test('should handle large batch of items', async () => {
      const now = new Date();
      const items = [];

      for (let i = 0; i < 50; i++) {
        items.push({
          eventType: 'lesson_opened',
          metadata: { index: i },
          timestamp: new Date(now.getTime() + i * 1000).toISOString()
        });
      }

      const response = await request(app)
        .post('/api/analytics/sync')
        .set('Authorization', `Bearer ${token}`)
        .send({
          lastSync: new Date(now.getTime() - 60000).toISOString(),
          items
        });

      expect(response.status).toBe(200);
      expect(response.body.synced).toBe(50);
      expect(response.body.failed).toBe(0);
    });
  });
});

module.exports = {};
