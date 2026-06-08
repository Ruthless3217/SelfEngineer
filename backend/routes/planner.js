import { Router } from 'express';
import learningPlanner from '../services/learningPlanner.js';

const router = Router();

// GET /api/planner/plan - Get learning path roadmap
router.get('/plan', (req, res) => {
  try {
    const roadmap = learningPlanner.generatePlan('student-1');
    res.json(roadmap);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/planner/next - Get next recommended topic
router.get('/next', (req, res) => {
  try {
    const nextNode = learningPlanner.getNextTopic('student-1');
    res.json(nextNode);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/planner/estimate - Get remaining hours estimation
router.get('/estimate', (req, res) => {
  try {
    const est = learningPlanner.estimateCompletion('student-1');
    res.json(est);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/planner/adjust - Mock endpoint for adjusting plan based on student input
router.post('/adjust', (req, res) => {
  try {
    const { preference } = req.body;
    res.json({ success: true, message: `Curriculum adjusted for ${preference}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
