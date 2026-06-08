import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [student, setStudent] = useState(null);
  const [graph, setGraph] = useState([]);
  const [mastery, setMastery] = useState({});
  const [flowState, setFlowState] = useState(null);
  const [currentAgent, setCurrentAgent] = useState(null);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshStudent = useCallback(async () => {
    try {
      const data = await api.student.get();
      setStudent(data);
      return data;
    } catch (err) {
      console.error('Failed to fetch student:', err);
      setStudent({
        name: 'Engineer',
        level: 1,
        xp: 0,
        xpToNext: 100,
        streak: 0,
        totalTopics: 0,
        completedTopics: 0,
        activeProjects: 0,
      });
    }
  }, []);

  const refreshGraph = useCallback(async () => {
    try {
      const data = await api.graph.getAll();
      const items = Array.isArray(data) ? data : data?.topics || data?.nodes || [];
      setGraph(items);
      return items;
    } catch (err) {
      console.error('Failed to fetch graph:', err);
      setGraph([]);
    }
  }, []);

  const refreshMastery = useCallback(async () => {
    try {
      const data = await api.mastery.getAll();
      if (data && typeof data === 'object') {
        setMastery(Array.isArray(data) ? data.reduce((acc, m) => {
          acc[m.topicId] = m;
          return acc;
        }, {}) : data);
      }
      return data;
    } catch (err) {
      console.error('Failed to fetch mastery:', err);
      setMastery({});
    }
  }, []);

  const refreshFlowState = useCallback(async () => {
    try {
      const data = await api.flow.getState();
      setFlowState(data);
      return data;
    } catch (err) {
      console.error('Failed to fetch flow state:', err);
      setFlowState(null);
    }
  }, []);

  const refreshCurrentAgent = useCallback(async () => {
    try {
      const data = await api.agent.getCurrent();
      setCurrentAgent(data);
      return data;
    } catch (err) {
      console.error('Failed to fetch current agent:', err);
      setCurrentAgent(null);
    }
  }, []);

  const refreshAgents = useCallback(async () => {
    try {
      const data = await api.agent.getAll();
      const items = Array.isArray(data) ? data : data?.agents || [];
      setAgents(items);
      return items;
    } catch (err) {
      console.error('Failed to fetch agents:', err);
      setAgents([]);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.allSettled([
        refreshStudent(),
        refreshGraph(),
        refreshMastery(),
        refreshFlowState(),
        refreshCurrentAgent(),
        refreshAgents(),
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [refreshStudent, refreshGraph, refreshMastery, refreshFlowState, refreshCurrentAgent, refreshAgents]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const value = {
    student,
    graph,
    mastery,
    flowState,
    currentAgent,
    agents,
    loading,
    error,
    refreshStudent,
    refreshGraph,
    refreshMastery,
    refreshFlowState,
    refreshCurrentAgent,
    refreshAgents,
    refreshAll,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export default AppContext;
