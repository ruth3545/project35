const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  eventType: {
    type: String,
    required: true,
    enum: ['lesson_opened', 'lesson_completed', 'exercise_attempted', 'exercise_completed', 'ai_question', 'code_executed', 'note_added', 'app_opened', 'app_closed']
  },
  lessonId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  duration: {
    type: Number,
    default: null
  },
  success: {
    type: Boolean,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

analyticsSchema.index({ userId: 1, createdAt: -1 });
analyticsSchema.index({ userId: 1, eventType: 1, createdAt: -1 });
analyticsSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model('Analytics', analyticsSchema);
