const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const axios = require('axios');

// Ask AI Mentor
router.post('/mentor', authMiddleware, async (req, res) => {
  try {
    const { lessonTitle, question, contextData } = req.body;

    // Build context-aware prompt
    const systemPrompt = `You are an experienced programming tutor helping a student learn ${lessonTitle}. 
    Student's context: ${JSON.stringify(contextData)}
    Be encouraging, clear, and provide step-by-step guidance.`;

    const userMessage = `${systemPrompt}\n\nStudent question: ${question}`;

    // Call Gemini API
    const response = await axios.post(
      `${process.env.GEMINI_API_URL}/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [{ text: userMessage }]
        }]
      }
    );

    const aiResponse = response.data.candidates[0]?.content?.parts[0]?.text || 'Unable to generate response';

    res.json({
      success: true,
      message: 'AI response generated',
      response: aiResponse,
      timestamp: Date.now()
    });
  } catch (err) {
    console.error('Gemini API error:', err);
    res.status(500).json({
      success: false,
      message: 'Error generating AI response',
      error: err.message
    });
  }
});

// Summarize lesson
router.post('/summarize', authMiddleware, async (req, res) => {
  try {
    const { lessonTitle, timeSpent, exercisesPassed, exercisesFailed } = req.body;

    const prompt = `Create a concise learning summary for a student who just completed "${lessonTitle}". 
    They spent ${timeSpent} minutes and passed ${exercisesPassed} exercises out of ${exercisesPassed + exercisesFailed}.
    Provide: key concepts learned, common mistakes made, and revision tips.`;

    const response = await axios.post(
      `${process.env.GEMINI_API_URL}/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [{ text: prompt }]
        }]
      }
    );

    const summary = response.data.candidates[0]?.content?.parts[0]?.text || '';

    res.json({
      success: true,
      message: 'Lesson summary generated',
      response: summary,
      timestamp: Date.now()
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
