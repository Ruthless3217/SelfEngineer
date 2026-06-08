import { Router } from 'express';
import assessmentEngine from '../services/assessmentEngine.js';

const router = Router();

// POST /api/assessment/quiz - Generate a quiz
router.post('/quiz', (req, res) => {
  try {
    const { topicId, count, types } = req.body;
    if (!topicId) return res.status(400).json({ error: 'Missing topicId' });
    const quiz = assessmentEngine.generateQuiz(topicId, count, types);
    res.json(quiz);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/assessment/evaluate - Evaluate quiz answers
router.post('/evaluate', (req, res) => {
  try {
    const { topicId, answers } = req.body;
    if (!topicId || !answers) {
      return res.status(400).json({ error: 'Missing topicId or answers array' });
    }
    const result = assessmentEngine.evaluateQuiz('student-1', topicId, answers);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/assessment/history/:topicId - Get history of quiz records
router.get('/history/:topicId', (req, res) => {
  try {
    const history = assessmentEngine.getAssessmentHistory('student-1', req.params.topicId);
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/assessment/debugging - Generate debugging challenge
router.post('/debugging', (req, res) => {
  try {
    const { topicId } = req.body;
    if (!topicId) return res.status(400).json({ error: 'Missing topicId' });
    const challenge = assessmentEngine.generateDebuggingAssessment(topicId);
    res.json(challenge);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/assessment/oral - Generate oral assessment questions
router.post('/oral', (req, res) => {
  try {
    const { topicId } = req.body;
    if (!topicId) return res.status(400).json({ error: 'Missing topicId' });
    const oralQ = assessmentEngine.generateOralQuestions(topicId);
    res.json(oralQ);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
