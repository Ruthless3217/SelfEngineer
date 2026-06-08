import { Router } from 'express';
import knowledgeGraphService from '../services/knowledgeGraphService.js';
import studentStore from '../store/studentStore.js';

const router = Router();

// GET /api/graph - Get full knowledge graph
router.get('/', (req, res) => {
  try {
    const graph = knowledgeGraphService.getGraph();
    res.json(graph);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/graph/available - Get unlocked available topics for the current student
router.get('/available', (req, res) => {
  try {
    const student = studentStore.getStudent();
    const available = knowledgeGraphService.getAvailableTopics(student.unlockedTopics);
    res.json(available);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/graph/category/:category - Filter topics by category
router.get('/category/:category', (req, res) => {
  try {
    const topics = knowledgeGraphService.getTopicsByCategory(req.params.category);
    res.json(topics);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/graph/:id - Get specific topic node
router.get('/:id', (req, res) => {
  try {
    const node = knowledgeGraphService.getNode(req.params.id);
    if (!node) return res.status(404).json({ error: 'Topic not found' });
    res.json(node);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
