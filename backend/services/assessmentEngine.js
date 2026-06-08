import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import studentStore from '../store/studentStore.js';
import masteryEngine from './masteryEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_PATH = join(__dirname, '..', 'data', 'assessments.json');

let assessmentsData = null;

function loadAssessments() {
  if (assessmentsData) return assessmentsData;
  try {
    const raw = readFileSync(DATA_PATH, 'utf-8');
    assessmentsData = JSON.parse(raw);
  } catch (err) {
    console.error('Error loading assessments:', err.message);
    assessmentsData = {};
  }
  return assessmentsData;
}

// Generate a random set of quiz questions for a topic
export function generateQuiz(topicId, count = 5, types = ['mcq', 'debugging', 'open-ended']) {
  const db = loadAssessments();
  const questions = db[topicId] || [];
  
  if (questions.length === 0) {
    // Generate default fallback questions if none exist
    return [
      {
        id: `${topicId}-q-fallback-1`,
        type: 'mcq',
        question: `What is the primary core concept behind ${topicId.replace(/-/g, ' ')}?`,
        options: [
          'It manages hardware resource allocations',
          'It is a high-level design paradigm for system organization',
          'It refers to modular components executing in isolation',
          'It is a method for improving performance in distributed applications'
        ],
        correctIndex: 1,
        explanation: 'The topic deals with standard concepts in software or AI engineering.',
        difficulty: 1,
        dimension: 'theory'
      }
    ];
  }

  // Filter by types
  const filtered = questions.filter(q => types.includes(q.type));
  const pool = filtered.length > 0 ? filtered : questions;
  
  // Shuffle and slice
  const shuffled = [...pool].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

// Generate debugging scenarios for a topic
export function generateDebuggingAssessment(topicId) {
  const db = loadAssessments();
  const questions = db[topicId] || [];
  const debuggingQuestions = questions.filter(q => q.type === 'debugging');
  
  if (debuggingQuestions.length > 0) {
    return debuggingQuestions[Math.floor(Math.random() * debuggingQuestions.length)];
  }
  
  // Return fallback debugging challenge
  return {
    id: `${topicId}-q-dbg-fallback`,
    type: 'debugging',
    dimension: 'debugging',
    scenario: `A microservice implementing ${topicId.replace(/-/g, ' ')} suddenly crashes under load.`,
    buggyCode: `// Pseudo-code\nfunction processRequest(req) {\n  const result = executeStep(req);\n  // Bug: No null check, can crash if step returns undefined\n  sendResponse(result.data);\n}`,
    expectedDiagnosis: 'The processRequest function lacks safety checks for undefined results, which causes runtime errors under unstable loads.',
    hints: ['Check if result can be null or undefined.', 'Look at how sendResponse accesses result.data.']
  };
}

// Generate oral questions
export function generateOralQuestions(topicId) {
  const db = loadAssessments();
  const questions = db[topicId] || [];
  const oralQuestions = questions.filter(q => q.type === 'oral');
  
  if (oralQuestions.length > 0) {
    return oralQuestions.slice(0, 3);
  }

  return [
    {
      id: `${topicId}-q-oral-fallback-1`,
      type: 'oral',
      dimension: 'communication',
      question: `How would you explain the core tradeoffs of ${topicId.replace(/-/g, ' ')} to a junior engineer?`,
      keyPoints: ['Tradeoffs', 'Pros and Cons', 'Underlying architecture']
    }
  ];
}

// Evaluate answers and update student mastery scores
export function evaluateQuiz(studentId = 'student-1', topicId, answers = []) {
  const db = loadAssessments();
  const questions = db[topicId] || [];
  
  let scoreSum = 0;
  let count = 0;
  
  const dimensionScores = {
    theory: [],
    practical: [],
    debugging: [],
    architecture: [],
    communication: []
  };

  const results = answers.map(ans => {
    const original = questions.find(q => q.id === ans.questionId) || {
      id: ans.questionId,
      type: 'mcq',
      correctIndex: 1,
      dimension: 'theory'
    };
    
    let isCorrect = false;
    let score = 0;
    
    if (original.type === 'mcq') {
      isCorrect = Number(ans.selectedIndex) === Number(original.correctIndex);
      score = isCorrect ? 100 : 0;
    } else {
      // For open-ended, debugging, or oral, we mock AI grading
      // In a production backend, this would use an LLM API.
      // Here, we check for keyword match or length to simulate grading
      const input = (ans.text || '').toLowerCase();
      const expectedKeywords = (original.expectedDiagnosis || original.sampleAnswer || '').toLowerCase().split(' ').slice(0, 5);
      
      let matches = 0;
      expectedKeywords.forEach(kw => {
        if (kw.length > 3 && input.includes(kw)) matches++;
      });
      
      score = input.length > 20 ? 80 + Math.min(20, matches * 5) : 30;
      isCorrect = score >= 75;
    }
    
    const dim = original.dimension || 'theory';
    dimensionScores[dim].push(score);
    
    scoreSum += score;
    count++;
    
    return {
      questionId: ans.questionId,
      type: original.type,
      dimension: dim,
      isCorrect,
      score,
      explanation: original.explanation || 'Answer processed successfully.'
    };
  });

  const overallScore = count > 0 ? Math.round(scoreSum / count) : 80;

  // Apply dimension averages to Mastery Engine
  Object.entries(dimensionScores).forEach(([dim, scores]) => {
    if (scores.length > 0) {
      const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
      // Retrieve old score to merge
      const oldScores = studentStore.getStudent(studentId).masteryScores[topicId] || {};
      const oldVal = oldScores[dim] || 0;
      // Weighted update: 70% new assessment, 30% old record
      const updatedVal = Math.round(oldVal * 0.3 + avg * 0.7);
      masteryEngine.updateScore(studentId, topicId, dim, updatedVal);
    }
  });

  // Log completion in assessment history
  const record = {
    topicId,
    overallScore,
    results,
    timestamp: new Date().toISOString()
  };
  
  studentStore.addCompletedAssessment(studentId, record);
  studentStore.addXP(studentId, overallScore >= 80 ? 50 : 10);
  
  return record;
}

export function getAssessmentHistory(studentId = 'student-1', topicId) {
  const student = studentStore.getStudent(studentId);
  return student.completedAssessments.filter(a => a.topicId === topicId);
}

export default {
  generateQuiz,
  generateDebuggingAssessment,
  generateOralQuestions,
  evaluateQuiz,
  getAssessmentHistory
};
