const mongoose = require('mongoose');

const notesSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lessonId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  },
  content: {
    type: String,
    required: true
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

notesSchema.index({ userId: 1, lessonId: 1 });
notesSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model('Notes', notesSchema);
