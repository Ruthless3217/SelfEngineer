import studentStore from '../store/studentStore.js';
import agentOrchestrator from './agentOrchestrator.js';
import knowledgeGraphService from './knowledgeGraphService.js';
import assessmentEngine from './assessmentEngine.js';
import masteryEngine from './masteryEngine.js';
import projectGenerator from './projectGenerator.js';

// Get current state of the learning loop
export function getCurrentState(studentId = 'student-1') {
  const student = studentStore.getStudent(studentId);
  const topicId = student.currentTopic;
  const step = student.currentStep || 1;

  if (!topicId) {
    return {
      topicId: null,
      step: 0,
      agentResponse: {
        agent: { name: 'Curriculum Orchestrator', role: 'Curriculum architect', icon: 'Settings', color: '#6B7280' },
        content: 'You do not have an active topic. Go to the Knowledge Graph or Dashboard to select a topic and begin the learning loop.',
        actions: [{ type: 'SELECT_TOPIC', label: 'View Knowledge Graph' }]
      },
      student
    };
  }

  // Get active agent details and guidance for current step
  const agentDetails = agentOrchestrator.selectAgent(step, topicId);
  const agentResponse = agentOrchestrator.getAgentResponse(agentDetails.id, topicId, step);

  return {
    topicId,
    step,
    agentResponse,
    student
  };
}

// Start learning a topic (initializes step 1)
export function startFlow(studentId = 'student-1', topicId) {
  const student = studentStore.getStudent(studentId);
  
  if (!student.unlockedTopics.includes(topicId)) {
    throw new Error('Topic is locked. Complete prerequisites first.');
  }

  studentStore.updateStudent(studentId, {
    currentTopic: topicId,
    currentStep: 1
  });

  studentStore.addLearningHistory(studentId, {
    type: 'START_TOPIC',
    topicId,
    message: `Started learning loop for: ${knowledgeGraphService.getNode(topicId)?.title || topicId}`
  });

  return getCurrentState(studentId);
}

// Complete the current step with user inputs/answers/submissions
export function completeStep(studentId = 'student-1', stepData = {}) {
  const state = getCurrentState(studentId);
  const { topicId, step } = state;

  if (!topicId) {
    throw new Error('No active topic in learning loop.');
  }

  const student = studentStore.getStudent(studentId);

  // Core flow logic based on step completion
  switch (step) {
    case 1: // Baseline Assessment
      if (stepData.answers) {
        assessmentEngine.evaluateQuiz(studentId, topicId, stepData.answers);
      } else {
        // Mock default baseline scores if skipped or empty
        masteryEngine.updateScore(studentId, topicId, 'theory', 40);
        masteryEngine.updateScore(studentId, topicId, 'communication', 40);
      }
      break;

    case 3: // Practice Exercises
      masteryEngine.updateScore(studentId, topicId, 'practical', 45);
      studentStore.addXP(studentId, 25);
      break;

    case 4: // Lab
      masteryEngine.updateScore(studentId, topicId, 'practical', 65);
      studentStore.addXP(studentId, 50);
      break;

    case 5: // Capstone Project
      if (stepData.projectId) {
        projectGenerator.evaluateProject(studentId, stepData.projectId);
      } else {
        // Mock project evaluation
        masteryEngine.updateScore(studentId, topicId, 'practical', 80);
        masteryEngine.updateScore(studentId, topicId, 'architecture', 75);
        studentStore.addXP(studentId, 100);
      }
      break;

    case 6: // Debugging Incident
      if (stepData.diagnosis) {
        masteryEngine.updateScore(studentId, topicId, 'debugging', 85);
        studentStore.addXP(studentId, 50);
        studentStore.addLearningHistory(studentId, {
          type: 'INCIDENT_RESOLVED',
          topicId,
          message: `Resolved simulated outage on ${knowledgeGraphService.getNode(topicId)?.title}`
        });
      } else {
        masteryEngine.updateScore(studentId, topicId, 'debugging', 70);
      }
      break;

    case 7: // Spaced Repetition Review
      masteryEngine.updateScore(studentId, topicId, 'communication', 75);
      // Reset forgetting curve tracker (triggers lastReviewed to now)
      const currentScores = student.masteryScores[topicId] || {};
      masteryEngine.updateScore(studentId, topicId, 'theory', currentScores.theory || 50);
      studentStore.addXP(studentId, 20);
      break;

    case 8: // Final Evaluation Exam
      if (stepData.answers) {
        const examResult = assessmentEngine.evaluateQuiz(studentId, topicId, stepData.answers);
        if (examResult.overallScore < 80) {
          // If student fails the final evaluation, drop current step back to review (7)
          studentStore.updateStudent(studentId, { currentStep: 7 });
          return {
            ...getCurrentState(studentId),
            failedExam: true,
            examScore: examResult.overallScore,
            message: 'Mastery assessment score fell below 80. Recommended review before retry.'
          };
        }
      } else {
        // Fallback standard grading
        masteryEngine.updateScore(studentId, topicId, 'theory', 85);
        masteryEngine.updateScore(studentId, topicId, 'practical', 85);
        masteryEngine.updateScore(studentId, topicId, 'debugging', 85);
        masteryEngine.updateScore(studentId, topicId, 'architecture', 85);
        masteryEngine.updateScore(studentId, topicId, 'communication', 85);
      }
      break;

    default:
      // No special logic for other steps
      break;
  }

  // Auto-advance to next step
  return advanceStep(studentId);
}

// Advance to the next step in the loop
export function advanceStep(studentId = 'student-1') {
  const student = studentStore.getStudent(studentId);
  const { currentTopic, currentStep } = student;

  if (!currentTopic) {
    return getCurrentState(studentId);
  }

  let nextStep = (currentStep || 1) + 1;
  
  if (nextStep > 9) {
    // Learning loop complete! Clean active topic tracker
    studentStore.completeTopic(studentId, currentTopic);
    studentStore.updateStudent(studentId, {
      currentTopic: null,
      currentStep: 0
    });
    
    // Add history log
    studentStore.addLearningHistory(studentId, {
      type: 'TOPIC_LOOP_COMPLETE',
      topicId: currentTopic,
      message: `Completed full 9-step learning loop for: ${knowledgeGraphService.getNode(currentTopic)?.title}`
    });
  } else {
    // Just move to next step
    studentStore.updateStudent(studentId, {
      currentStep: nextStep
    });
  }

  return getCurrentState(studentId);
}

export default {
  getCurrentState,
  startFlow,
  completeStep,
  advanceStep
};
