import { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  Bug,
  Mic,
  FolderKanban,
  Play,
  Eye,
  EyeOff,
  History,
  RefreshCw,
  Sparkles,
  Target,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import api from '../api/client';
import QuizModal from '../components/QuizModal';
import MasteryRadar from '../components/MasteryRadar';
import './Assessments.css';

const TABS = [
  { id: 'quiz', label: 'Quizzes', icon: ClipboardCheck },
  { id: 'debugging', label: 'Debugging', icon: Bug },
  { id: 'oral', label: 'Oral', icon: Mic },
  { id: 'project', label: 'Project Eval', icon: FolderKanban },
];

export default function Assessments() {
  const { graph, mastery } = useApp();
  const [activeTab, setActiveTab] = useState('quiz');
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [quizData, setQuizData] = useState(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizCount, setQuizCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [debugChallenge, setDebugChallenge] = useState(null);
  const [debugAnswer, setDebugAnswer] = useState('');
  const [oralQuestions, setOralQuestions] = useState([]);
  const [revealedAnswers, setRevealedAnswers] = useState({});
  const [history, setHistory] = useState([]);
  const [lastResults, setLastResults] = useState(null);

  const topics = Array.isArray(graph) ? graph : [];

  useEffect(() => {
    if (selectedTopicId) {
      api.assessment.getHistory(selectedTopicId)
        .then((data) => setHistory(Array.isArray(data) ? data : data?.history || []))
        .catch(() => setHistory([]));
    }
  }, [selectedTopicId]);

  const handleGenerateQuiz = async () => {
    if (!selectedTopicId) return;
    setLoading(true);
    try {
      const data = await api.assessment.generateQuiz(selectedTopicId, quizCount, ['mcq']);
      setQuizData({
        questions: data?.questions || data || [],
        topicTitle: topics.find((t) => t.id === selectedTopicId)?.title || 'Quiz',
      });
      setShowQuiz(true);
    } catch (err) {
      console.error('Failed to generate quiz:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitQuiz = async (answers) => {
    try {
      const result = await api.assessment.evaluate(selectedTopicId, answers);
      setLastResults(result);
      return result;
    } catch (err) {
      console.error('Failed to evaluate:', err);
      return { score: 0, correct: 0 };
    }
  };

  const handleGetDebug = async () => {
    setLoading(true);
    try {
      const data = await api.assessment.getDebugging();
      setDebugChallenge(data);
    } catch (err) {
      console.error('Failed to get debug challenge:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGetOral = async () => {
    setLoading(true);
    try {
      const data = await api.assessment.getOral();
      const questions = Array.isArray(data) ? data : data?.questions || [];
      setOralQuestions(questions);
      setRevealedAnswers({});
    } catch (err) {
      console.error('Failed to get oral questions:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleAnswer = (idx) => {
    setRevealedAnswers((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const selectedMastery = selectedTopicId ? mastery[selectedTopicId] : null;

  return (
    <div className="page-container assessments-page">
      <div className="page-header">
        <h1>Assessments</h1>
        <p>Test your knowledge across multiple assessment types</p>
      </div>

      {/* Tabs */}
      <div className="assess-tabs">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`assess-tab ${activeTab === id ? 'active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      {/* Topic Selector */}
      <div className="assess-topic-select">
        <label>Select Topic:</label>
        <select
          value={selectedTopicId}
          onChange={(e) => setSelectedTopicId(e.target.value)}
        >
          <option value="">Choose a topic...</option>
          {topics
            .filter((t) => t.unlocked !== false)
            .map((t) => (
              <option key={t.id} value={t.id}>{t.title || t.name || t.id}</option>
            ))}
        </select>

        {selectedMastery && (
          <span className="badge badge-blue" style={{ marginLeft: '8px' }}>
            Mastery: {selectedMastery.overall || selectedMastery.score || 0}%
          </span>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'quiz' && (
        <div className="glass-card quiz-setup animate-fade-in-up">
          <Sparkles size={32} color="var(--blue)" style={{ marginBottom: '12px' }} />
          <h3>Knowledge Quiz</h3>
          <p>Test your understanding with multiple-choice questions</p>

          <div className="quiz-options">
            <div className="quiz-option">
              <label>Questions</label>
              <select value={quizCount} onChange={(e) => setQuizCount(Number(e.target.value))}>
                <option value={3}>3</option>
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={15}>15</option>
              </select>
            </div>
          </div>

          <button
            className="btn btn-primary btn-lg"
            onClick={handleGenerateQuiz}
            disabled={!selectedTopicId || loading}
            style={{ opacity: !selectedTopicId ? 0.5 : 1 }}
          >
            {loading ? <RefreshCw size={16} className="animate-spin" /> : <Play size={16} />}
            {loading ? 'Generating...' : 'Start Quiz'}
          </button>

          {!selectedTopicId && (
            <p style={{ marginTop: '12px', fontSize: 'var(--font-sm)', color: 'var(--text-muted)' }}>
              Please select a topic above first
            </p>
          )}

          {/* Last Results Radar */}
          {lastResults && lastResults.dimensions && (
            <div style={{ marginTop: '32px' }}>
              <h4 style={{ fontSize: 'var(--font-md)', fontWeight: 600, marginBottom: '16px', color: 'var(--text-secondary)' }}>
                Last Assessment Results
              </h4>
              <MasteryRadar scores={lastResults.dimensions} size={240} />
            </div>
          )}
        </div>
      )}

      {activeTab === 'debugging' && (
        <div className="glass-card debug-section animate-fade-in-up">
          {debugChallenge ? (
            <>
              <div className="debug-code-header">
                <Bug size={16} color="var(--rose)" />
                <span>Find and fix the bug</span>
              </div>
              <div className="debug-code-block">
                <pre>
                  <code>{debugChallenge.code || debugChallenge.buggyCode || '// Loading code...'}</code>
                </pre>
              </div>

              {debugChallenge.description && (
                <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-md)', fontSize: 'var(--font-md)', lineHeight: 1.7 }}>
                  {debugChallenge.description}
                </p>
              )}

              <div className="debug-input">
                <textarea
                  placeholder="Describe the bug and your fix..."
                  value={debugAnswer}
                  onChange={(e) => setDebugAnswer(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                <button className="btn btn-primary" disabled={!debugAnswer.trim()}>
                  Submit Diagnosis
                </button>
                <button className="btn btn-secondary" onClick={handleGetDebug}>
                  <RefreshCw size={14} /> New Challenge
                </button>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Bug size={40} color="var(--rose)" style={{ marginBottom: '16px' }} />
              <h3 style={{ fontSize: 'var(--font-xl)', fontWeight: 700, marginBottom: '8px' }}>Debugging Challenge</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                Find bugs in code and sharpen your debugging skills
              </p>
              <button className="btn btn-primary" onClick={handleGetDebug} disabled={loading}>
                {loading ? 'Loading...' : 'Get Challenge'}
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'oral' && (
        <div className="glass-card oral-section animate-fade-in-up">
          {oralQuestions.length > 0 ? (
            <>
              {oralQuestions.map((q, idx) => (
                <div key={idx} className="oral-question">
                  <h3>{q.question || q.text || `Question ${idx + 1}`}</h3>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => toggleAnswer(idx)}
                    style={{ marginTop: '8px' }}
                  >
                    {revealedAnswers[idx] ? <EyeOff size={14} /> : <Eye size={14} />}
                    {revealedAnswers[idx] ? 'Hide Answer' : 'Reveal Answer'}
                  </button>
                  {revealedAnswers[idx] && (
                    <div className="oral-answer">
                      <h4>Expected Answer</h4>
                      <p>{q.answer || q.expectedAnswer || 'Answer not available'}</p>
                    </div>
                  )}
                </div>
              ))}
              <button className="btn btn-secondary" onClick={handleGetOral} style={{ marginTop: '12px' }}>
                <RefreshCw size={14} /> Get New Questions
              </button>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Mic size={40} color="var(--purple)" style={{ marginBottom: '16px' }} />
              <h3 style={{ fontSize: 'var(--font-xl)', fontWeight: 700, marginBottom: '8px' }}>Oral Assessment</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                Practice answering questions verbally to build communication skills
              </p>
              <button className="btn btn-primary" onClick={handleGetOral} disabled={loading}>
                {loading ? 'Loading...' : 'Get Questions'}
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'project' && (
        <div className="glass-card animate-fade-in-up" style={{ padding: '24px' }}>
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <FolderKanban size={40} color="var(--amber)" style={{ marginBottom: '16px' }} />
            <h3 style={{ fontSize: 'var(--font-xl)', fontWeight: 700, marginBottom: '8px' }}>Project Evaluation</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Submit your project for comprehensive evaluation against defined criteria
            </p>
            <button className="btn btn-primary" onClick={() => window.location.href = '/projects'}>
              <Target size={16} /> Go to Projects
            </button>
          </div>
        </div>
      )}

      {/* Assessment History */}
      {selectedTopicId && history.length > 0 && (
        <div className="history-section animate-fade-in-up">
          <h3><History size={18} color="var(--text-secondary)" /> Assessment History</h3>
          <div className="history-list">
            {history.map((item, idx) => {
              const score = item.score || 0;
              const isGood = score >= 70;
              return (
                <div key={idx} className="glass-card history-item">
                  <div className="history-item-left">
                    <div
                      className="history-score"
                      style={{
                        background: isGood ? 'rgba(16,185,129,0.12)' : 'rgba(244,63,94,0.12)',
                        color: isGood ? 'var(--emerald)' : 'var(--rose)',
                      }}
                    >
                      {score}%
                    </div>
                    <div className="history-info">
                      <h4>{item.type || 'Assessment'}</h4>
                      <p>{item.date || item.timestamp || 'Recent'}</p>
                    </div>
                  </div>
                  <span
                    className={`badge ${isGood ? 'badge-emerald' : 'badge-rose'}`}
                  >
                    {isGood ? 'Passed' : 'Review'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quiz Modal */}
      {showQuiz && quizData && (
        <QuizModal
          quiz={quizData}
          onClose={() => setShowQuiz(false)}
          onSubmit={handleSubmitQuiz}
        />
      )}
    </div>
  );
}
