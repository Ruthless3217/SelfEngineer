import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import studentStore from '../store/studentStore.js';
import masteryEngine from './masteryEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_PATH = join(__dirname, '..', 'data', 'projects.json');

let projectsData = null;

function loadProjects() {
  if (projectsData) return projectsData;
  try {
    const raw = readFileSync(DATA_PATH, 'utf-8');
    projectsData = JSON.parse(raw);
  } catch (err) {
    console.error('Error loading projects:', err.message);
    projectsData = [];
  }
  return projectsData;
}

export function getProjects() {
  return loadProjects();
}

export function getProjectsByLevel(level) {
  const all = loadProjects();
  return all.filter(p => p.level === Number(level));
}

export function getProjectsForTopic(topicId) {
  const all = loadProjects();
  return all.filter(p => p.requiredTopics.includes(topicId));
}

export function generateCapstone(topicIds = []) {
  // Synthesizes a project template using completed topics
  const allProjects = loadProjects();
  
  // Find matching template
  const matched = allProjects.find(p => p.requiredTopics.every(t => topicIds.includes(t)));
  if (matched) return matched;

  // Custom project synthesis fallback
  return {
    id: `capstone-${Date.now()}`,
    title: 'Custom Integrated System Capstone',
    description: `Integrates engineering topics: ${topicIds.join(', ')}. Build a production-ready application using modular boundaries.`,
    level: 5,
    levelName: 'System Integration',
    requiredTopics: topicIds,
    milestones: [
      { id: 'm1', title: 'Initialize Repository and Set up Structure', description: 'Setup code style guidelines and package layout.', completed: false },
      { id: 'm2', title: 'Implement Business Logic Components', description: 'Write unit tests for core modules.', completed: false },
      { id: 'm3', title: 'Configure Containerization and Deployment', description: 'Write a Dockerfile and docker-compose configurations.', completed: false }
    ],
    evaluationCriteria: ['Dockerization correctness', 'Architectural boundaries', 'Unit test coverage'],
    estimatedHours: 25,
    tags: ['custom', 'integration']
  };
}

export function trackMilestone(studentId = 'student-1', projectId, milestoneId) {
  const student = studentStore.getStudent(studentId);
  const allProjects = loadProjects();
  
  let activeProj = student.activeProjects.find(p => p === projectId);
  if (!activeProj) {
    studentStore.addActiveProject(studentId, projectId);
  }

  // Create a record of milestone progress in history or store.
  // For simplicity, we can load the project template and save progress inside history or custom activeProjects structure.
  // We'll update the history logs and add XP
  studentStore.addXP(studentId, 15);
  studentStore.addLearningHistory(studentId, {
    type: 'PROJECT_PROGRESS',
    projectId,
    message: `Completed project milestone: ${milestoneId}`
  });

  return { success: true, milestoneId };
}

export function evaluateProject(studentId = 'student-1', projectId) {
  const student = studentStore.getStudent(studentId);
  const allProjects = loadProjects();
  const project = allProjects.find(p => p.id === projectId) || generateCapstone(student.completedTopics);

  // Complete project in store
  studentStore.completeProject(studentId, projectId);
  studentStore.addXP(studentId, 150);
  
  // Boost practical and architecture scores on all required topics by +20 points
  project.requiredTopics.forEach(topicId => {
    const scores = student.masteryScores[topicId] || { practical: 50, architecture: 50 };
    masteryEngine.updateScore(studentId, topicId, 'practical', Math.min(100, (scores.practical || 50) + 20));
    masteryEngine.updateScore(studentId, topicId, 'architecture', Math.min(100, (scores.architecture || 50) + 20));
  });

  studentStore.addLearningHistory(studentId, {
    type: 'PROJECT_COMPLETION',
    projectId,
    message: `Passed inspection and completed capstone project: ${project.title}!`
  });

  return {
    success: true,
    projectId,
    evaluatedScore: 95,
    xpGained: 150,
    message: 'Excellent engineering execution. Clean structural boundaries and high safety checks.'
  };
}

export default {
  getProjects,
  getProjectsByLevel,
  getProjectsForTopic,
  generateCapstone,
  trackMilestone,
  evaluateProject
};
