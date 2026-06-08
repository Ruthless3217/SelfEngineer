import studentStore from '../store/studentStore.js';
import masteryEngine from './masteryEngine.js';
import knowledgeGraphService from './knowledgeGraphService.js';

// Get overall progress stats
export function getProgressStats(studentId = 'student-1') {
  const student = studentStore.getStudent(studentId);
  const graph = knowledgeGraphService.getGraph();
  const totalTopics = graph.nodes.length;
  const completedCount = student.completedTopics.length;
  
  // Overall score averages
  const scores = Object.values(student.masteryScores);
  let averageMastery = 0;
  if (scores.length > 0) {
    averageMastery = Math.round(scores.reduce((sum, s) => sum + s.overall, 0) / scores.length);
  }

  const level = masteryEngine.getLevel(averageMastery);

  return {
    completedTopicsCount: completedCount,
    totalTopicsCount: totalTopics,
    percentComplete: Math.round((completedCount / totalTopics) * 100),
    totalXP: student.totalXP,
    streakDays: student.streakDays || 0,
    averageMastery,
    level,
    activeProjectsCount: student.activeProjects.length,
    completedProjectsCount: student.completedProjects.length
  };
}

// Get student strengths (Top topics and average dimensions)
export function getStrengths(studentId = 'student-1') {
  const student = studentStore.getStudent(studentId);
  const scores = student.masteryScores || {};
  
  const sorted = Object.entries(scores)
    .map(([topicId, values]) => ({
      topicId,
      title: knowledgeGraphService.getNode(topicId)?.title || topicId,
      overall: values.overall
    }))
    .sort((a, b) => b.overall - a.overall);

  return sorted.slice(0, 5); // Return top 5 mastered topics
}

// Get student weaknesses (Lowest scoring topics)
export function getWeaknesses(studentId = 'student-1') {
  const student = studentStore.getStudent(studentId);
  const scores = student.masteryScores || {};
  
  const sorted = Object.entries(scores)
    .map(([topicId, values]) => ({
      topicId,
      title: knowledgeGraphService.getNode(topicId)?.title || topicId,
      overall: values.overall
    }))
    .sort((a, b) => a.overall - b.overall);

  return sorted.slice(0, 5); // Return bottom 5 topics
}

// Predict knowledge gaps based on forgetting curves
export function predictGaps(studentId = 'student-1') {
  const student = studentStore.getStudent(studentId);
  const scores = student.masteryScores || {};
  const gaps = [];

  Object.entries(scores).forEach(([topicId, values]) => {
    const decayed = masteryEngine.getDecayedScore(studentId, topicId);
    const loss = values.overall - decayed.overall;
    
    if (loss >= 10 || decayed.retention < 0.75) {
      gaps.push({
        topicId,
        title: knowledgeGraphService.getNode(topicId)?.title || topicId,
        originalOverall: values.overall,
        decayedOverall: decayed.overall,
        retention: decayed.retention,
        lossPoints: loss,
        urgency: loss >= 20 ? 'critical' : 'moderate'
      });
    }
  });

  return gaps.sort((a, b) => a.retention - b.retention);
}

// Generate revision schedules based on Ebbinghaus Intervals (1, 3, 7, 14, 30 days)
export function generateRevisionSchedule(studentId = 'student-1') {
  const student = studentStore.getStudent(studentId);
  const scores = student.masteryScores || {};
  const schedule = [];

  const now = new Date();

  Object.entries(scores).forEach(([topicId, values]) => {
    if (!values.lastReviewed) return;
    
    const lastRev = new Date(values.lastReviewed);
    const count = values.reviewCount || 1;
    
    // Spaced repetition intervals: 1, 3, 7, 14, 30, 90 days
    const intervals = [1, 3, 7, 14, 30, 90];
    const daysToAdd = intervals[Math.min(count - 1, intervals.length - 1)];
    
    const dueDate = new Date(lastRev);
    dueDate.setDate(dueDate.getDate() + daysToAdd);
    
    const isOverdue = dueDate <= now;
    const diffTime = dueDate - now;
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    schedule.push({
      topicId,
      title: knowledgeGraphService.getNode(topicId)?.title || topicId,
      lastReviewed: values.lastReviewed,
      reviewCount: count,
      dueDate: dueDate.toISOString(),
      isOverdue,
      daysRemaining: isOverdue ? 0 : daysRemaining,
      urgency: isOverdue ? 'overdue' : (daysRemaining <= 1 ? 'imminent' : 'scheduled')
    });
  });

  return schedule.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
}

// Get 5 dimensions breakdown averages
export function getDimensionBreakdown(studentId = 'student-1') {
  const student = studentStore.getStudent(studentId);
  const scores = Object.values(student.masteryScores || {});
  
  if (scores.length === 0) {
    return { theory: 10, practical: 10, debugging: 10, architecture: 10, communication: 10 };
  }

  const totals = scores.reduce(
    (acc, curr) => {
      acc.theory += curr.theory || 0;
      acc.practical += curr.practical || 0;
      acc.debugging += curr.debugging || 0;
      acc.architecture += curr.architecture || 0;
      acc.communication += curr.communication || 0;
      return acc;
    },
    { theory: 0, practical: 0, debugging: 0, architecture: 0, communication: 0 }
  );

  const len = scores.length;
  return {
    theory: Math.round(totals.theory / len),
    practical: Math.round(totals.practical / len),
    debugging: Math.round(totals.debugging / len),
    architecture: Math.round(totals.architecture / len),
    communication: Math.round(totals.communication / len)
  };
}

// Get personalized recommendations
export function getRecommendations(studentId = 'student-1') {
  const student = studentStore.getStudent(studentId);
  const recs = [];

  // 1. Check if there are overdue revisions
  const revisions = generateRevisionSchedule(studentId);
  const overdue = revisions.filter(r => r.isOverdue);
  if (overdue.length > 0) {
    recs.push({
      type: 'REVISION',
      topicId: overdue[0].topicId,
      title: `Review: ${overdue[0].title}`,
      description: `This concept is decaying due to the forgetting curve. Re-assess your knowledge.`,
      urgency: 'high'
    });
  }

  // 2. Recommend starting / continuing current topic
  if (student.currentTopic) {
    const topicNode = knowledgeGraphService.getNode(student.currentTopic);
    recs.push({
      type: 'CONTINUE',
      topicId: student.currentTopic,
      title: `Continue: ${topicNode?.title || student.currentTopic}`,
      description: `You are currently on Step ${student.currentStep} of the 9-step learning loop.`,
      urgency: 'high'
    });
  }

  // 3. Recommend unlocking / starting new available topics
  const available = knowledgeGraphService.getAvailableTopics(student.unlockedTopics);
  if (available.length > 0 && recs.length < 3) {
    recs.push({
      type: 'START_NEW',
      topicId: available[0].id,
      title: `Start: ${available[0].title}`,
      description: `All prerequisites are met. Expand your knowledge graph!`,
      urgency: 'normal'
    });
  }

  // Fallback if empty
  if (recs.length === 0) {
    recs.push({
      type: 'EXPLORE',
      topicId: 'cs-fundamentals',
      title: 'Review Core CS Fundamentals',
      description: 'Strengthen your engineering baseline to prepare for advanced systems.',
      urgency: 'low'
    });
  }

  return recs;
}

export default {
  getProgressStats,
  getStrengths,
  getWeaknesses,
  predictGaps,
  generateRevisionSchedule,
  getDimensionBreakdown,
  getRecommendations
};
