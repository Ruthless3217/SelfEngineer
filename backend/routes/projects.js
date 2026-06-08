import { Router } from 'express';
import projectGenerator from '../services/projectGenerator.js';

const router = Router();

// GET /api/projects - Get all capstone projects
router.get('/', (req, res) => {
  try {
    const list = projectGenerator.getProjects();
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/projects/level/:level - Get projects by level difficulty
router.get('/level/:level', (req, res) => {
  try {
    const projects = projectGenerator.getProjectsByLevel(req.params.level);
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/projects/:id - Get specific project by ID
router.get('/:id', (req, res) => {
  try {
    const all = projectGenerator.getProjects();
    const p = all.find(proj => proj.id === req.params.id);
    if (!p) return res.status(404).json({ error: 'Project not found' });
    res.json(p);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/projects/milestone - Complete a project milestone
router.post('/milestone', (req, res) => {
  try {
    const { projectId, milestoneId } = req.body;
    if (!projectId || !milestoneId) {
      return res.status(400).json({ error: 'Missing projectId or milestoneId' });
    }
    const result = projectGenerator.trackMilestone('student-1', projectId, milestoneId);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/projects/evaluate - Submit and evaluate a project
router.post('/evaluate', (req, res) => {
  try {
    const { projectId } = req.body;
    if (!projectId) return res.status(400).json({ error: 'Missing projectId' });
    const evaluation = projectGenerator.evaluateProject('student-1', projectId);
    res.json(evaluation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
