import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Flame,
  Unlock,
  ClipboardCheck,
  Zap,
  Trophy,
  CalendarClock,
  Lightbulb,
  ArrowRight,
  BookOpen,
  Activity,
  Sparkles,
  Play,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import api from '../api/client';
import ProgressRing from '../components/ProgressRing';
import StepIndicator from '../components/StepIndicator';
import './Dashboard.css';

export default function Dashboard() {
  const { student, graph, mastery, flowState, loading } = useApp();
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState([]);
  const [revisions, setRevisions] = useState([]);
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    api.analytics.getRecommendations()
      .then((data) => setRecommendations(Array.isArray(data) ? data : data?.recommendations || []))
      .catch(() => setRecommendations([]));

    api.analytics.getRevision()
      .then((data) => setRevisions(Array.isArray(data) ? data : data?.schedule || []))
      .catch(() => setRevisions([]));

    api.analytics.getProgress()
      .then((data) => setProgress(data))
      .catch(() => setProgress(null));
  }, []);

  if (loading) {
    return (
      <div className="page-container dashboard">
        <div className="dashboard-welcome">
          <div className="welcome-left">
            <div className="skeleton" style={{ width: 300, height: 36, marginBottom: 8 }} />
            <div className="skeleton" style={{ width: 200, height: 18 }} />
          </div>
        </div>
        <div className="stats-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card stat-card">
              <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 10, marginBottom: 14 }} />
              <div className="skeleton" style={{ width: 60, height: 28, marginBottom: 6 }} />
              <div className="skeleton" style={{ width: 100, height: 14 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const name = student?.name || 'Engineer';
  const streak = student?.streak || 0;
  const level = student?.level || 1;
  const xp = student?.xp || 0;
  const topicsUnlocked = progress?.topicsUnlocked || graph.filter((t) => t.unlocked !== false).length || 0;
  const assessmentsDone = progress?.assessmentsDone || 0;
  const overallMastery = progress?.overallMastery || 0;

  const currentTopic = flowState?.currentTopic || flowState?.topic || null;
  const currentStep = flowState?.currentStep ?? flowState?.step ?? 0;
  const flowActive = !!currentTopic;

  const stepNames = ['Assess', 'Teach', 'Practice', 'Lab', 'Project', 'Debug', 'Review', 'Evaluate', 'Unlock'];

  return (
    <div className="page-container dashboard">
      {/* Welcome */}
      <div className="dashboard-welcome">
        <div className="welcome-left">
          <h1>
            Welcome back, <span>{name}</span>
          </h1>
          <p>Continue your engineering journey. You're doing great!</p>
        </div>
        {streak > 0 && (
          <div className="streak-badge">
            <Flame size={20} />
            {streak} day streak
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="stats-grid stagger-children">
        <div className="glass-card stat-card blue animate-fade-in-up">
          <div className="stat-icon blue"><Unlock size={20} /></div>
          <div className="stat-value">{topicsUnlocked}</div>
          <div className="stat-label">Topics Unlocked</div>
        </div>
        <div className="glass-card stat-card emerald animate-fade-in-up">
          <div className="stat-icon emerald"><ClipboardCheck size={20} /></div>
          <div className="stat-value">{assessmentsDone}</div>
          <div className="stat-label">Assessments Done</div>
        </div>
        <div className="glass-card stat-card amber animate-fade-in-up">
          <div className="stat-icon amber"><Zap size={20} /></div>
          <div className="stat-value">{xp.toLocaleString()}</div>
          <div className="stat-label">Total XP</div>
        </div>
        <div className="glass-card stat-card purple animate-fade-in-up">
          <div className="stat-icon purple"><Trophy size={20} /></div>
          <div className="stat-value">{level}</div>
          <div className="stat-label">Current Level</div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        <div className="dashboard-left">
          {/* Current Topic */}
          <div className="glass-card current-topic-card animate-fade-in-up">
            {flowActive ? (
              <>
                <div className="topic-header">
                  <div className="topic-info">
                    <h3>{currentTopic?.title || currentTopic?.name || 'Current Topic'}</h3>
                    <p>Learning Flow Active</p>
                  </div>
                  <div className="topic-step-label">
                    <Play size={14} />
                    Step {currentStep + 1}: {stepNames[currentStep] || 'In Progress'}
                  </div>
                </div>
                <StepIndicator currentStep={currentStep} />
                <div style={{ marginTop: '16px', display: 'flex', gap: '12px' }}>
                  <button className="btn btn-primary" onClick={() => navigate('/learn')}>
                    Continue Learning <ArrowRight size={16} />
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <BookOpen size={28} color="var(--blue)" />
                </div>
                <h3>Ready to Learn?</h3>
                <p>Start a new learning flow to begin mastering engineering topics.</p>
                <button className="btn btn-primary" onClick={() => navigate('/learn')}>
                  <Sparkles size={16} /> Start Learning
                </button>
              </div>
            )}
          </div>

          {/* Recommendations */}
          <div className="recommendations-section animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            <h3><Lightbulb size={20} color="var(--amber)" /> Recommendations</h3>
            <div className="recommendation-cards">
              {recommendations.length > 0 ? (
                recommendations.slice(0, 4).map((rec, idx) => (
                  <div key={idx} className="glass-card recommendation-item" onClick={() => navigate('/learn')}>
                    <div
                      className="rec-icon"
                      style={{
                        background: ['rgba(59,130,246,0.12)', 'rgba(16,185,129,0.12)', 'rgba(139,92,246,0.12)', 'rgba(245,158,11,0.12)'][idx % 4],
                      }}
                    >
                      <BookOpen
                        size={16}
                        color={['var(--blue)', 'var(--emerald)', 'var(--purple)', 'var(--amber)'][idx % 4]}
                      />
                    </div>
                    <div className="rec-content">
                      <h4>{rec.title || rec.topic || rec.name || `Recommendation ${idx + 1}`}</h4>
                      <p>{rec.reason || rec.description || 'Continue your learning journey'}</p>
                    </div>
                    <ArrowRight size={16} color="var(--text-muted)" />
                  </div>
                ))
              ) : (
                [
                  { title: 'Explore the Knowledge Graph', desc: 'Discover all available topics' },
                  { title: 'Take an Assessment', desc: 'Test your current knowledge' },
                  { title: 'Start a Project', desc: 'Apply what you\'ve learned' },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="glass-card recommendation-item"
                    onClick={() => navigate(idx === 0 ? '/graph' : idx === 1 ? '/assess' : '/projects')}
                  >
                    <div
                      className="rec-icon"
                      style={{
                        background: ['rgba(59,130,246,0.12)', 'rgba(16,185,129,0.12)', 'rgba(139,92,246,0.12)'][idx],
                      }}
                    >
                      <BookOpen
                        size={16}
                        color={['var(--blue)', 'var(--emerald)', 'var(--purple)'][idx]}
                      />
                    </div>
                    <div className="rec-content">
                      <h4>{item.title}</h4>
                      <p>{item.desc}</p>
                    </div>
                    <ArrowRight size={16} color="var(--text-muted)" />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="dashboard-right">
          {/* Mastery Overview */}
          <div className="glass-card mastery-overview animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            <h3>Overall Mastery</h3>
            <ProgressRing progress={overallMastery} size={140} color="var(--blue)" />
          </div>

          {/* Revisions */}
          <div className="glass-card revisions-card animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            <h3><CalendarClock size={18} color="var(--purple)" /> Upcoming Revisions</h3>
            <div className="revision-list">
              {revisions.length > 0 ? (
                revisions.slice(0, 4).map((rev, idx) => (
                  <div key={idx} className="revision-item">
                    <div
                      className="revision-dot"
                      style={{
                        background: ['var(--blue)', 'var(--amber)', 'var(--emerald)', 'var(--rose)'][idx % 4],
                      }}
                    />
                    <div className="revision-info">
                      <h4>{rev.title || rev.topic || rev.name || `Topic ${idx + 1}`}</h4>
                      <span>{rev.dueDate || rev.due || 'Upcoming'}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ fontSize: 'var(--font-sm)', color: 'var(--text-tertiary)', textAlign: 'center', padding: '12px' }}>
                  No upcoming revisions
                </p>
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="glass-card activity-card animate-fade-in-up" style={{ animationDelay: '300ms' }}>
            <h3><Activity size={18} color="var(--emerald)" /> Recent Activity</h3>
            <div className="timeline">
              {[
                { text: 'Learning session started', time: 'Just now' },
                { text: 'Dashboard loaded', time: 'Today' },
                { text: 'System initialized', time: 'Today' },
              ].map((item, idx) => (
                <div key={idx} className="timeline-item">
                  <h4>{item.text}</h4>
                  <p>{item.time}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
