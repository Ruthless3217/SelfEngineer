import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_PATH = join(__dirname, 'studentData.json');

// Default student template
const DEFAULT_STUDENT = {
  id: 'student-1',
  name: 'Student',
  currentTopic: null,
  currentStep: 1,
  masteryScores: {},
  unlockedTopics: ['cs-fundamentals'],
  completedTopics: [],
  completedAssessments: [],
  activeProjects: [],
  completedProjects: [],
  learningHistory: [],
  revisionSchedule: [],
  streakDays: 0,
  lastActive: null,
  totalXP: 0
};

// In-memory cache of all student data
let store = null;

function loadStore() {
  if (store) return store;
  try {
    if (existsSync(DATA_PATH)) {
      const raw = readFileSync(DATA_PATH, 'utf-8');
      store = JSON.parse(raw);
    } else {
      store = { students: { 'student-1': { ...DEFAULT_STUDENT } } };
      persist();
    }
  } catch (err) {
    console.error('Error loading student data, resetting:', err.message);
    store = { students: { 'student-1': { ...DEFAULT_STUDENT } } };
    persist();
  }
  return store;
}

function persist() {
  try {
    writeFileSync(DATA_PATH, JSON.stringify(store, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error persisting student data:', err.message);
  }
}

// Get a student by ID (defaults to student-1)
export function getStudent(studentId = 'student-1') {
  const data = loadStore();
  if (!data.students[studentId]) {
    data.students[studentId] = { ...DEFAULT_STUDENT, id: studentId };
    persist();
  }
  return structuredClone(data.students[studentId]);
}

// Update a student record (partial merge)
export function updateStudent(studentId = 'student-1', updates) {
  const data = loadStore();
  if (!data.students[studentId]) {
    data.students[studentId] = { ...DEFAULT_STUDENT, id: studentId };
  }
  Object.assign(data.students[studentId], updates);
  data.students[studentId].lastActive = new Date().toISOString();
  persist();
  return structuredClone(data.students[studentId]);
}

// Reset a student to default state
export function resetStudent(studentId = 'student-1') {
  const data = loadStore();
  data.students[studentId] = { ...DEFAULT_STUDENT, id: studentId };
  persist();
  return structuredClone(data.students[studentId]);
}

// Update mastery scores for a specific topic
export function updateMasteryScore(studentId = 'student-1', topicId, dimension, score) {
  const data = loadStore();
  const student = data.students[studentId];
  if (!student) return null;

  if (!student.masteryScores[topicId]) {
    student.masteryScores[topicId] = {
      theory: 0,
      practical: 0,
      debugging: 0,
      architecture: 0,
      communication: 0,
      overall: 0,
      confidence: 0,
      lastReviewed: null,
      reviewCount: 0
    };
  }

  student.masteryScores[topicId][dimension] = Math.max(0, Math.min(100, score));
  student.masteryScores[topicId].lastReviewed = new Date().toISOString();
  student.masteryScores[topicId].reviewCount += 1;

  // Recalculate overall: weighted average
  const s = student.masteryScores[topicId];
  s.overall = Math.round(
    s.theory * 0.25 +
    s.practical * 0.25 +
    s.debugging * 0.20 +
    s.architecture * 0.15 +
    s.communication * 0.15
  );

  persist();
  return structuredClone(student.masteryScores[topicId]);
}

// Add an entry to learning history
export function addLearningHistory(studentId = 'student-1', entry) {
  const data = loadStore();
  const student = data.students[studentId];
  if (!student) return null;

  student.learningHistory.push({
    ...entry,
    timestamp: new Date().toISOString()
  });
  persist();
  return entry;
}

// Add completed assessment record
export function addCompletedAssessment(studentId = 'student-1', assessment) {
  const data = loadStore();
  const student = data.students[studentId];
  if (!student) return null;

  student.completedAssessments.push({
    ...assessment,
    completedAt: new Date().toISOString()
  });
  persist();
  return assessment;
}

// Unlock a topic
export function unlockTopic(studentId = 'student-1', topicId) {
  const data = loadStore();
  const student = data.students[studentId];
  if (!student) return false;

  if (!student.unlockedTopics.includes(topicId)) {
    student.unlockedTopics.push(topicId);
    persist();
  }
  return true;
}

// Complete a topic
export function completeTopic(studentId = 'student-1', topicId) {
  const data = loadStore();
  const student = data.students[studentId];
  if (!student) return false;

  if (!student.completedTopics.includes(topicId)) {
    student.completedTopics.push(topicId);
  }
  persist();
  return true;
}

// Add XP
export function addXP(studentId = 'student-1', xp) {
  const data = loadStore();
  const student = data.students[studentId];
  if (!student) return 0;

  student.totalXP += xp;
  persist();
  return student.totalXP;
}

// Update revision schedule
export function updateRevisionSchedule(studentId = 'student-1', schedule) {
  const data = loadStore();
  const student = data.students[studentId];
  if (!student) return null;

  student.revisionSchedule = schedule;
  persist();
  return schedule;
}

// Track active project
export function addActiveProject(studentId = 'student-1', projectId) {
  const data = loadStore();
  const student = data.students[studentId];
  if (!student) return false;

  if (!student.activeProjects.includes(projectId)) {
    student.activeProjects.push(projectId);
    persist();
  }
  return true;
}

// Complete a project
export function completeProject(studentId = 'student-1', projectId) {
  const data = loadStore();
  const student = data.students[studentId];
  if (!student) return false;

  student.activeProjects = student.activeProjects.filter(p => p !== projectId);
  if (!student.completedProjects.includes(projectId)) {
    student.completedProjects.push(projectId);
  }
  persist();
  return true;
}

export default {
  getStudent,
  updateStudent,
  resetStudent,
  updateMasteryScore,
  addLearningHistory,
  addCompletedAssessment,
  unlockTopic,
  completeTopic,
  addXP,
  updateRevisionSchedule,
  addActiveProject,
  completeProject
};
