import { Router } from 'express';
import learningAnalytics from '../services/learningAnalytics.js';

const router = Router();

// GET /api/analytics/progress - Progress stats dashboard overview
router.get('/progress', (req, res) => {
  try {
    const stats = learningAnalytics.getProgressStats('student-1');
    const dimensions = learningAnalytics.getDimensionBreakdown('student-1');
    res.json({ stats, dimensions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/strengths - Top topics
router.get('/strengths', (req, res) => {
  try {
    const list = learningAnalytics.getStrengths('student-1');
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/weaknesses - Weakest topics
router.get('/weaknesses', (req, res) => {
  try {
    const list = learningAnalytics.getWeaknesses('student-1');
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/gaps - Predicted knowledge gaps
router.get('/gaps', (req, res) => {
  try {
    const list = learningAnalytics.predictGaps('student-1');
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/revision - Spaced repetition review list
router.get('/revision', (req, res) => {
  try {
    const schedule = learningAnalytics.generateRevisionSchedule('student-1');
    res.json(schedule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/recommendations - Recommender engine output
router.get('/recommendations', (req, res) => {
  try {
    const list = learningAnalytics.getRecommendations('student-1');
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
