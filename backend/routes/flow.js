import { Router } from 'express';
import flowEngine from '../services/flowEngine.js';

const router = Router();

// GET /api/flow/state - Get current learning state
router.get('/state', (req, res) => {
  try {
    const state = flowEngine.getCurrentState('student-1');
    res.json(state);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/flow/start - Start learning a new topic
router.post('/start', (req, res) => {
  try {
    const { topicId } = req.body;
    if (!topicId) return res.status(400).json({ error: 'Missing topicId' });
    const state = flowEngine.startFlow('student-1', topicId);
    res.json(state);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/flow/complete - Complete the current step
router.post('/complete', (req, res) => {
  try {
    const { stepData } = req.body;
    const nextState = flowEngine.completeStep('student-1', stepData || {});
    res.json(nextState);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/flow/advance - Manually advance to the next step
router.post('/advance', (req, res) => {
  try {
    const state = flowEngine.advanceStep('student-1');
    res.json(state);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/flow/status - Simple summary of active pipeline status
router.get('/status', (req, res) => {
  try {
    const state = flowEngine.getCurrentState('student-1');
    res.json({
      topicId: state.topicId,
      step: state.step,
      activeAgent: state.agentResponse?.agent?.name || 'None'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
