const express = require('express');
const router = express.Router();
const Lesson = require('../models/Lesson');
const authMiddleware = require('../middleware/auth');

function serializeLesson(lesson) {
  return {
    id: lesson._id,
    courseId: lesson.courseId,
    title: lesson.title,
    explanation: lesson.explanation,
    codeExample: lesson.codeExample,
    exercise: lesson.exercise,
    resources: lesson.resources,
    difficulty: lesson.difficulty,
    order: lesson.order,
    createdAt: lesson.createdAt ? lesson.createdAt.getTime() : null
  };
}

// Get all lessons
router.get('/', async (req, res) => {
  try {
    const lessons = await Lesson.find().sort({ order: 1 });
    res.json({
      success: true,
      data: lessons.map(serializeLesson),
      total: lessons.length
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get single lesson
router.get('/detail/:lessonId', async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.lessonId);
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found' });
    }
    res.json(serializeLesson(lesson));
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get lessons by course
router.get('/:courseId', async (req, res) => {
  try {
    const lessons = await Lesson.find({ courseId: req.params.courseId }).sort({ order: 1 });
    res.json({
      success: true,
      data: lessons.map(serializeLesson),
      total: lessons.length
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create lesson (admin only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { courseId, title, explanation, codeExample, exercise, difficulty, order } = req.body;

    const lesson = new Lesson({
      courseId,
      title,
      explanation,
      codeExample,
      exercise,
      difficulty,
      order
    });

    await lesson.save();

    res.status(201).json({
      success: true,
      message: 'Lesson created',
      data: lesson
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
