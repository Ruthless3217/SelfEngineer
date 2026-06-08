import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Play,
  ArrowRight,
  CheckCircle,
  BookOpen,
  Code,
  FlaskConical,
  FolderKanban,
  Bug,
  RefreshCw,
  Award,
  Unlock,
  ClipboardCheck,
  Sparkles,
  ListChecks,
  Bot,
  Target,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import api from '../api/client';
import FlowPipeline from '../components/FlowPipeline';
import StepIndicator from '../components/StepIndicator';
import AgentCard from '../components/AgentCard';
import TopicCard from '../components/TopicCard';
import ProgressRing from '../components/ProgressRing';
import './LearningPath.css';

const STEP_CONFIG = [
  { id: 'assess', label: 'Assessment', icon: ClipboardCheck, color: '#3B82F6', desc: 'Initial knowledge assessment to identify your current understanding.' },
  { id: 'teach', label: 'Teaching', icon: BookOpen, color: '#8B5CF6', desc: 'Structured lesson with concepts, examples, and explanations.' },
  { id: 'practice', label: 'Practice', icon: Code, color: '#06B6D4', desc: 'Hands-on coding exercises to reinforce what you learned.' },
  { id: 'lab', label: 'Lab', icon: FlaskConical, color: '#10B981', desc: 'Guided lab session with real-world scenarios.' },
  { id: 'project', label: 'Project', icon: FolderKanban, color: '#F59E0B', desc: 'Apply your knowledge in a structured project.' },
  { id: 'debug', label: 'Debugging', icon: Bug, color: '#F43F5E', desc: 'Find and fix bugs in provided code samples.' },
  { id: 'review', label: 'Review', icon: RefreshCw, color: '#8B5CF6', desc: 'Review and consolidate everything you\'ve learned.' },
  { id: 'evaluate', label: 'Mastery Evaluation', icon: Award, color: '#3B82F6', desc: 'Final evaluation to measure your mastery level.' },
  { id: 'unlock', label: 'Unlock Next', icon: Unlock, color: '#10B981', desc: 'Unlock new topics based on your progress!' },
];

const FLOW_STAGE_MAP = {
  0: 0, 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 7,
};

export default function LearningPath() {
  const { graph, mastery, flowState, currentAgent, refreshFlowState, refreshCurrentAgent, refreshMastery } = useApp();
  const navigate = useNavigate();

  const [availableTopics, setAvailableTopics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const topics = Array.isArray(graph) ? graph : [];

  useEffect(() => {
    api.graph.getAvailable()
      .then((data) => {
        const items = Array.isArray(data) ? data : data?.topics || [];
        setAvailableTopics(items);
      })
      .catch(() => {
        setAvailableTopics(topics.filter((t) => t.unlocked !== false));
      });
  }, [topics]);

  const currentTopic = flowState?.currentTopic || flowState?.topic || null;
  const currentStep = flowState?.currentStep ?? flowState?.step ?? 0;
  const flowActive = !!currentTopic;
  const stepConfig = STEP_CONFIG[currentStep] || STEP_CONFIG[0];
  const StepIcon = stepConfig.icon;

  const handleStartFlow = async (topic) => {
    setLoading(true);
    try {
      await api.flow.start(topic.id);
      await refreshFlowState();
      await refreshCurrentAgent();
    } catch (err) {
      console.error('Failed to start flow:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdvance = async () => {
    setActionLoading(true);
    try {
      await api.flow.advance();
      await refreshFlowState();
      await refreshCurrentAgent();
      await refreshMastery();
    } catch (err) {
      console.error('Failed to advance:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleComplete = async () => {
    setActionLoading(true);
    try {
      await api.flow.complete({ step: currentStep, timestamp: Date.now() });
      await refreshFlowState();
      await refreshCurrentAgent();
      await refreshMastery();
    } catch (err) {
      console.error('Failed to complete step:', err);
    } finally {
      setActionLoading(false);
    }
  };

  const topicMastery = currentTopic ? (mastery[currentTopic.id || currentTopic] || {}) : {};
  const overallMastery = topicMastery.overall || topicMastery.score || 0;

  return (
    <div className="page-container learning-path">
      {/* Page Header */}
      <div className="page-header">
        <h1>Learning Path</h1>
        <p>Your complete learning flow — from knowledge assessment to topic mastery</p>
      </div>

      {/* Flow Pipeline */}
      <div className="glass-card flow-pipeline-wrapper animate-fade-in-up">
        <FlowPipeline currentStage={flowActive ? (FLOW_STAGE_MAP[currentStep] ?? 0) : -1} />
      </div>

      {flowActive ? (
        /* Active Flow */
        <div className="active-flow">
          <div className="flow-header">
            <div className="flow-header-left">
              <h2>{currentTopic?.title || currentTopic?.name || 'Learning in Progress'}</h2>
              <p>Step {currentStep + 1} of 9 — {stepConfig.label}</p>
            </div>
            <div className="flow-actions">
              <button
                className="btn btn-secondary"
                onClick={handleComplete}
                disabled={actionLoading}
              >
                {actionLoading ? '...' : 'Complete Step'} <CheckCircle size={16} />
              </button>
              <button
                className="btn btn-primary"
                onClick={handleAdvance}
                disabled={actionLoading}
              >
                {actionLoading ? '...' : 'Advance'} <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {/* Step Indicator */}
          <div className="glass-card" style={{ padding: '16px 20px', marginBottom: 'var(--space-lg)' }}>
            <StepIndicator currentStep={currentStep} />
          </div>

          <div className="learning-grid">
            {/* Main Content */}
            <div className="glass-card step-content-area animate-fade-in-up">
              <div className="step-content-header">
                <div
                  className="step-content-icon"
                  style={{
                    background: `${stepConfig.color}20`,
                    border: `1px solid ${stepConfig.color}40`,
                  }}
                >
                  <StepIcon size={20} color={stepConfig.color} />
                </div>
                <div className="step-content-info">
                  <h3>{stepConfig.label}</h3>
                  <p>{stepConfig.desc}</p>
                </div>
              </div>

              <div className="step-body">
                {currentStep === 0 && (
                  <>
                    <h4>Initial Assessment</h4>
                    <p>
                      Before we begin teaching, let's assess your current understanding of this topic.
                      This helps the system personalize your learning experience.
                    </p>
                    <ul>
                      <li><ClipboardCheck size={16} /> Diagnostic quiz to measure baseline knowledge</li>
                      <li><Target size={16} /> Identifies strengths and areas for improvement</li>
                      <li><Sparkles size={16} /> Customizes the learning path just for you</li>
                    </ul>
                  </>
                )}
                {currentStep === 1 && (
                  <>
                    <h4>Structured Teaching</h4>
                    <p>
                      Time to learn! Your AI teacher will present the core concepts with clear explanations,
                      examples, and visual aids tailored to your level.
                    </p>
                    <ul>
                      <li><BookOpen size={16} /> Core concepts and theory explained clearly</li>
                      <li><Code size={16} /> Code examples and demonstrations</li>
                      <li><Sparkles size={16} /> Interactive explanations with the AI teacher</li>
                    </ul>
                  </>
                )}
                {currentStep === 2 && (
                  <>
                    <h4>Hands-on Practice</h4>
                    <p>
                      Reinforce your learning with guided coding exercises. Practice makes perfect!
                    </p>
                    <ul>
                      <li><Code size={16} /> Coding challenges of increasing difficulty</li>
                      <li><CheckCircle size={16} /> Immediate feedback on your solutions</li>
                      <li><Bot size={16} /> AI coach provides hints when you're stuck</li>
                    </ul>
                  </>
                )}
                {currentStep === 3 && (
                  <>
                    <h4>Lab Session</h4>
                    <p>
                      Work through a guided lab that simulates real-world engineering scenarios.
                    </p>
                    <ul>
                      <li><FlaskConical size={16} /> Real-world scenario simulation</li>
                      <li><ListChecks size={16} /> Step-by-step guided exercises</li>
                      <li><Bot size={16} /> AI mentor guides you through challenges</li>
                    </ul>
                  </>
                )}
                {currentStep === 4 && (
                  <>
                    <h4>Project Work</h4>
                    <p>
                      Apply everything you've learned in a structured project. Build something real!
                    </p>
                    <ul>
                      <li><FolderKanban size={16} /> Build a real-world project component</li>
                      <li><CheckCircle size={16} /> Complete milestones to track progress</li>
                      <li><Award size={16} /> Demonstrate practical application skills</li>
                    </ul>
                  </>
                )}
                {currentStep === 5 && (
                  <>
                    <h4>Debugging Challenge</h4>
                    <p>
                      Sharpen your debugging skills! Find and fix bugs in provided code samples.
                    </p>
                    <ul>
                      <li><Bug size={16} /> Analyze buggy code and identify issues</li>
                      <li><Code size={16} /> Apply fixes and verify solutions</li>
                      <li><Sparkles size={16} /> Build critical debugging intuition</li>
                    </ul>
                  </>
                )}
                {currentStep === 6 && (
                  <>
                    <h4>Review & Consolidation</h4>
                    <p>
                      Review everything you've learned. Connect concepts and solidify your understanding.
                    </p>
                    <ul>
                      <li><RefreshCw size={16} /> Comprehensive topic review</li>
                      <li><BookOpen size={16} /> Connect concepts across the topic</li>
                      <li><Target size={16} /> Address any remaining knowledge gaps</li>
                    </ul>
                  </>
                )}
                {currentStep === 7 && (
                  <>
                    <h4>Mastery Evaluation</h4>
                    <p>
                      Final comprehensive evaluation across all 5 mastery dimensions.
                    </p>
                    <ul>
                      <li><Award size={16} /> Theory, Practical, Debugging, Architecture, Communication</li>
                      <li><ClipboardCheck size={16} /> Comprehensive assessment</li>
                      <li><Sparkles size={16} /> Determines your mastery level</li>
                    </ul>
                  </>
                )}
                {currentStep === 8 && (
                  <div className="flow-complete">
                    <div className="flow-complete-icon">
                      <Unlock size={36} color="var(--emerald)" />
                    </div>
                    <h3>Topic Mastered! 🎉</h3>
                    <p>
                      Congratulations! You've completed the full learning flow.
                      New topics are now being unlocked based on your mastery.
                    </p>
                    <button className="btn btn-success" onClick={() => navigate('/graph')}>
                      View Knowledge Graph <ArrowRight size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="learning-sidebar">
              {/* Mastery */}
              <div className="glass-card sidebar-card animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                <h4><Target size={16} color="var(--blue)" /> Topic Mastery</h4>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                  <ProgressRing progress={overallMastery} size={100} color="var(--blue)" />
                </div>
              </div>

              {/* Active Agent */}
              {currentAgent && (
                <div className="animate-fade-in-up" style={{ animationDelay: '200ms' }}>
                  <AgentCard agent={currentAgent} />
                </div>
              )}

              {/* Steps List */}
              <div className="glass-card sidebar-card animate-fade-in-up" style={{ animationDelay: '300ms' }}>
                <h4><ListChecks size={16} color="var(--purple)" /> All Steps</h4>
                <div className="step-details-list">
                  {STEP_CONFIG.map((step, idx) => {
                    const isActive = idx === currentStep;
                    const isCompleted = idx < currentStep;
                    return (
                      <div
                        key={step.id}
                        className={`step-detail-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
                      >
                        <div
                          className="step-detail-dot"
                          style={{
                            background: isCompleted
                              ? step.color
                              : isActive
                              ? step.color
                              : 'var(--border)',
                            boxShadow: isActive ? `0 0 8px ${step.color}50` : 'none',
                          }}
                        />
                        <span style={{ fontWeight: isActive ? 600 : 400 }}>{step.label}</span>
                        {isCompleted && <CheckCircle size={14} color="var(--emerald)" style={{ marginLeft: 'auto' }} />}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Topic Selector */
        <div className="glass-card topic-selector animate-fade-in-up">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-lg)' }}>
            <div>
              <h3>Select a Topic to Begin</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-sm)', marginTop: '4px' }}>
                Choose from available topics to start your learning flow
              </p>
            </div>
            <div className="badge badge-blue">
              {availableTopics.length} Available
            </div>
          </div>

          {availableTopics.length > 0 ? (
            <div className="topic-grid">
              {availableTopics.map((topic) => (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  mastery={mastery[topic.id]}
                  onClick={handleStartFlow}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">
                <BookOpen size={28} color="var(--blue)" />
              </div>
              <h3>No Topics Available</h3>
              <p>Connect to the backend to load available topics for learning.</p>
              <button className="btn btn-primary" onClick={() => navigate('/graph')}>
                <Sparkles size={16} /> Explore Knowledge Graph
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
