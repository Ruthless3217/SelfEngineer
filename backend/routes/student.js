import { Router } from 'express';
import studentStore from '../store/studentStore.js';

const router = Router();

// GET /api/student - Get student metadata
router.get('/', (req, res) => {
  try {
    const student = studentStore.getStudent();
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/student - Update student metadata
router.put('/', (req, res) => {
  try {
    const updated = studentStore.updateStudent('student-1', req.body);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/student/reset - Reset all learning progress
router.post('/reset', (req, res) => {
  try {
    const reset = studentStore.resetStudent('student-1');
    res.json(reset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
