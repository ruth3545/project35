const mongoose = require('mongoose');

const compilerHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lessonId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  },
  code: {
    type: String,
    required: true
  },
  language: {
    type: String,
    default: 'python'
  },
  output: {
    type: String,
    default: null
  },
  error: {
    type: String,
    default: null
  },
  executionTime: {
    type: Number,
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

compilerHistorySchema.index({ userId: 1, createdAt: -1 });
compilerHistorySchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model('CompilerHistory', compilerHistorySchema);
