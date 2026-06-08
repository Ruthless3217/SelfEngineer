import studentStore from '../store/studentStore.js';
import knowledgeGraphService from './knowledgeGraphService.js';

// Get mastery details for a student
export function getScores(studentId = 'student-1') {
  const student = studentStore.getStudent(studentId);
  return student.masteryScores || {};
}

// Update score for a specific topic and dimension
export function updateScore(studentId = 'student-1', topicId, dimension, score) {
  const result = studentStore.updateMasteryScore(studentId, topicId, dimension, score);
  
  // Check if we should unlock child topics
  const student = studentStore.getStudent(studentId);
  const dependents = knowledgeGraphService.getDependents(topicId);
  
  for (const dep of dependents) {
    if (canUnlock(studentId, dep.id)) {
      studentStore.unlockTopic(studentId, dep.id);
      studentStore.addLearningHistory(studentId, {
        type: 'UNLOCK',
        topicId: dep.id,
        message: `Unlocked topic: ${dep.title}`
      });
    }
  }

  // Check if the overall score is >= 80, if so, mark it completed
  const updatedScores = studentStore.getStudent(studentId).masteryScores[topicId];
  if (updatedScores && updatedScores.overall >= 80 && !student.completedTopics.includes(topicId)) {
    studentStore.completeTopic(studentId, topicId);
    studentStore.addXP(studentId, 100);
    studentStore.addLearningHistory(studentId, {
      type: 'COMPLETION',
      topicId: topicId,
      message: `Mastered topic: ${knowledgeGraphService.getNode(topicId)?.title || topicId}!`
    });
  }

  return result;
}

// Calculate Ebbinghaus Forgetting Curve retention percentage
export function calculateForgettingCurve(lastReviewedStr, reviewCount = 1) {
  if (!lastReviewedStr) return 1.0; // 100% retention if never reviewed or new
  
  const lastReviewed = new Date(lastReviewedStr);
  const now = new Date();
  
  // Difference in days
  const diffTime = Math.max(0, now - lastReviewed);
  const t = diffTime / (1000 * 60 * 60 * 24); // in days
  
  // Stability factor: grows with number of reviews
  // 1st review stability = 1 day, 2nd = 3 days, 3rd = 7 days, etc.
  let stability = 1.0;
  if (reviewCount === 1) stability = 1.5;
  else if (reviewCount === 2) stability = 3.0;
  else if (reviewCount === 3) stability = 7.0;
  else if (reviewCount === 4) stability = 14.0;
  else stability = 30.0;

  // Retention = e^(-t/stability)
  const retention = Math.exp(-t / stability);
  return Math.max(0.1, retention); // Cap retention decay at 10% minimum
}

// Get decayed score for a topic
export function getDecayedScore(studentId = 'student-1', topicId) {
  const scores = getScores(studentId);
  const topicMastery = scores[topicId];
  
  if (!topicMastery) {
    return {
      theory: 0,
      practical: 0,
      debugging: 0,
      architecture: 0,
      communication: 0,
      overall: 0,
      retention: 1.0
    };
  }

  const retention = calculateForgettingCurve(topicMastery.lastReviewed, topicMastery.reviewCount);
  
  return {
    theory: Math.round(topicMastery.theory * retention),
    practical: Math.round(topicMastery.practical * retention),
    debugging: Math.round(topicMastery.debugging * retention),
    architecture: Math.round(topicMastery.architecture * retention),
    communication: Math.round(topicMastery.communication * retention),
    overall: Math.round(topicMastery.overall * retention),
    retention: Math.round(retention * 100) / 100
  };
}

// Map score to name level
export function getLevel(score) {
  if (score < 31) return 'Novice';
  if (score < 51) return 'Beginner';
  if (score < 71) return 'Intermediate';
  if (score < 86) return 'Advanced';
  return 'Professional';
}

// Check if student can unlock a topic
export function canUnlock(studentId = 'student-1', topicId) {
  const student = studentStore.getStudent(studentId);
  const node = knowledgeGraphService.getNode(topicId);
  if (!node) return false;

  // Check prerequisites
  const prereqs = node.prerequisites || [];
  return prereqs.every(prereqId => {
    const scores = student.masteryScores[prereqId];
    return scores && scores.overall >= 80;
  });
}

export default {
  getScores,
  updateScore,
  calculateForgettingCurve,
  getDecayedScore,
  getLevel,
  canUnlock
};
