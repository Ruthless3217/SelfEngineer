import express from 'express';
import cors from 'cors';
import graphRouter from './routes/knowledgeGraph.js';
import masteryRouter from './routes/mastery.js';
import assessmentRouter from './routes/assessment.js';
import agentRouter from './routes/agent.js';
import projectsRouter from './routes/projects.js';
import analyticsRouter from './routes/analytics.js';
import plannerRouter from './routes/planner.js';
import flowRouter from './routes/flow.js';
import studentRouter from './routes/student.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/graph', graphRouter);
app.use('/api/mastery', masteryRouter);
app.use('/api/assessment', assessmentRouter);
app.use('/api/agent', agentRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/planner', plannerRouter);
app.use('/api/flow', flowRouter);
app.use('/api/student', studentRouter);

// Basic health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Start listening
app.listen(PORT, () => {
  console.log(`[SelfEngineer Backend] Server running on http://localhost:${PORT}`);
});
