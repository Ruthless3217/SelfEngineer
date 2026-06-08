import { Router } from 'express';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import flowEngine from '../services/flowEngine.js';
import agentOrchestrator from '../services/agentOrchestrator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const AGENTS_PATH = join(__dirname, '..', 'data', 'agents.json');

const router = Router();

// GET /api/agent/list - Get all agents
router.get('/list', (req, res) => {
  try {
    const raw = readFileSync(AGENTS_PATH, 'utf-8');
    res.json(JSON.parse(raw));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/agent/current - Get active agent details based on current student learning step
router.get('/current', (req, res) => {
  try {
    const state = flowEngine.getCurrentState('student-1');
    res.json(state.agentResponse.agent);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/agent/action - Get response context from a specific agent
router.post('/action', (req, res) => {
  try {
    const { agentId, topicId, step, context } = req.body;
    if (!agentId || !topicId) {
      return res.status(400).json({ error: 'Missing agentId or topicId in body' });
    }
    const response = agentOrchestrator.getAgentResponse(agentId, topicId, Number(step || 1), context);
    res.json(response);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
