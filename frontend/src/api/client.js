const BASE_URL = 'http://localhost:3001/api';

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
    this.name = 'ApiError';
  }
}

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new ApiError(
        data?.message || `Request failed with status ${response.status}`,
        response.status,
        data
      );
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(error.message || 'Network error', 0, null);
  }
}

function get(endpoint) {
  return request(endpoint, { method: 'GET' });
}

function post(endpoint, body) {
  return request(endpoint, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

function put(endpoint, body) {
  return request(endpoint, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

const api = {
  // Knowledge Graph
  graph: {
    getAll: () => get('/graph'),
    getById: (id) => get(`/graph/${id}`),
    getAvailable: () => get('/graph/available'),
    getByCategory: (category) => get(`/graph/category/${category}`),
  },

  // Mastery
  mastery: {
    getAll: () => get('/mastery'),
    getByTopic: (topicId) => get(`/mastery/${topicId}`),
    update: (topicId, dimension, score) => post('/mastery/update', { topicId, dimension, score }),
    getLevel: (topicId) => get(`/mastery/level/${topicId}`),
  },

  // Assessment
  assessment: {
    generateQuiz: (topicId, count = 5, types = ['mcq']) => post('/assessment/quiz', { topicId, count, types }),
    evaluate: (topicId, answers) => post('/assessment/evaluate', { topicId, answers }),
    getHistory: (topicId) => get(`/assessment/history/${topicId}`),
    getDebugging: () => post('/assessment/debugging', {}),
    getOral: () => post('/assessment/oral', {}),
  },

  // Agents
  agent: {
    getCurrent: () => get('/agent/current'),
    action: (agentId, action, context) => post('/agent/action', { agentId, action, context }),
    getAll: () => get('/agent/list'),
  },

  // Projects
  projects: {
    getAll: () => get('/projects'),
    getById: (id) => get(`/projects/${id}`),
    completeMilestone: (projectId, milestoneId) => post('/projects/milestone', { projectId, milestoneId }),
    evaluate: (projectId) => post('/projects/evaluate', { projectId }),
    getByLevel: (level) => get(`/projects/level/${level}`),
  },

  // Analytics
  analytics: {
    getStrengths: () => get('/analytics/strengths'),
    getWeaknesses: () => get('/analytics/weaknesses'),
    getGaps: () => get('/analytics/gaps'),
    getRevision: () => get('/analytics/revision'),
    getProgress: () => get('/analytics/progress'),
    getRecommendations: () => get('/analytics/recommendations'),
  },

  // Planner
  planner: {
    getPlan: () => get('/planner/plan'),
    getNext: () => get('/planner/next'),
    adjust: (adjustments) => post('/planner/adjust', adjustments),
    getEstimate: () => get('/planner/estimate'),
  },

  // Flow
  flow: {
    start: (topicId) => post('/flow/start', { topicId }),
    advance: () => post('/flow/advance', {}),
    getState: () => get('/flow/state'),
    complete: (stepData) => post('/flow/complete', { stepData }),
    getStatus: () => get('/flow/status'),
  },

  // Student
  student: {
    get: () => get('/student'),
    update: (data) => put('/student', data),
    reset: () => post('/student/reset', {}),
  },
};

export default api;
export { ApiError };
