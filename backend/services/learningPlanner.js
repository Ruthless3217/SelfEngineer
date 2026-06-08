import studentStore from '../store/studentStore.js';
import knowledgeGraphService from './knowledgeGraphService.js';

// Topologically sort graph nodes based on prerequisites (Kahn's or simple DFS)
export function getTopologicalOrder() {
  const graph = knowledgeGraphService.getGraph();
  const nodes = graph.nodes;
  const visited = new Set();
  const order = [];

  function visit(nodeId) {
    if (visited.has(nodeId)) return;
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;

    // Visit prerequisites first
    (node.prerequisites || []).forEach(prereqId => {
      visit(prereqId);
    });

    visited.add(nodeId);
    order.push(nodeId);
  }

  nodes.forEach(n => visit(n.id));
  return order;
}

// Generate the personalized learning plan/roadmap
export function generatePlan(studentId = 'student-1') {
  const student = studentStore.getStudent(studentId);
  const orderedTopicIds = getTopologicalOrder();
  const plan = [];

  orderedTopicIds.forEach(topicId => {
    const node = knowledgeGraphService.getNode(topicId);
    if (!node) return;

    const isCompleted = student.completedTopics.includes(topicId);
    const isUnlocked = student.unlockedTopics.includes(topicId);
    const isActive = student.currentTopic === topicId;

    let status = 'locked';
    if (isCompleted) status = 'completed';
    else if (isActive) status = 'active';
    else if (isUnlocked) status = 'unlocked';

    const mastery = student.masteryScores[topicId]?.overall || 0;

    plan.push({
      id: topicId,
      title: node.title,
      category: node.category,
      difficulty: node.difficulty,
      estimatedHours: node.estimatedHours,
      status,
      mastery,
      prerequisites: node.prerequisites
    });
  });

  return plan;
}

// Recommend the best next topic
export function getNextTopic(studentId = 'student-1') {
  const student = studentStore.getStudent(studentId);
  if (student.currentTopic) {
    return knowledgeGraphService.getNode(student.currentTopic);
  }

  // Get unlocked but not completed topics
  const unlockedNotCompleted = student.unlockedTopics.filter(
    id => !student.completedTopics.includes(id)
  );

  if (unlockedNotCompleted.length > 0) {
    return knowledgeGraphService.getNode(unlockedNotCompleted[0]);
  }

  // Find any available topic
  const available = knowledgeGraphService.getAvailableTopics(student.unlockedTopics);
  if (available.length > 0) {
    return available[0];
  }

  return null;
}

// Estimate hours remaining
export function estimateCompletion(studentId = 'student-1') {
  const student = studentStore.getStudent(studentId);
  const graph = knowledgeGraphService.getGraph();
  
  let hoursRemaining = 0;
  graph.nodes.forEach(node => {
    if (!student.completedTopics.includes(node.id)) {
      hoursRemaining += node.estimatedHours || 10;
    }
  });

  return {
    hoursRemaining,
    daysRemaining: Math.ceil(hoursRemaining / 2) // Assuming 2 hours of study per day
  };
}

export default {
  getTopologicalOrder,
  generatePlan,
  getNextTopic,
  estimateCompletion
};
