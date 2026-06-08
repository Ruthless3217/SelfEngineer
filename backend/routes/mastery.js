import { Router } from 'express';
import masteryEngine from '../services/masteryEngine.js';

const router = Router();

// GET /api/mastery - Get all mastery scores
router.get('/', (req, res) => {
  try {
    const scores = masteryEngine.getScores();
    res.json(scores);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/mastery/:topicId - Get mastery for specific topic
router.get('/:topicId', (req, res) => {
  try {
    const score = masteryEngine.getDecayedScore('student-1', req.params.topicId);
    res.json(score);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/mastery/update - Update a specific dimension score
router.post('/update', (req, res) => {
  try {
    const { topicId, dimension, score } = req.body;
    if (!topicId || !dimension || score === undefined) {
      return res.status(400).json({ error: 'Missing required parameters: topicId, dimension, score' });
    }
    const updated = masteryEngine.updateScore('student-1', topicId, dimension, Number(score));
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
