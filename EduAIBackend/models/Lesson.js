const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  courseId: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  explanation: {
    type: String,
    required: true
  },
  codeExample: {
    type: String,
    default: ''
  },
  exercise: {
    type: String,
    required: true
  },
  resources: [String],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  order: {
    type: Number,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Lesson', lessonSchema);
