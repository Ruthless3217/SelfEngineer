import { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import api from '../api/client';
import { User, Shield, Target, BookOpen, RotateCcw, Check, Sparkles, Code, Brain, Flame, Award } from 'lucide-react';
import './Profile.css';

export default function Profile() {
  const { student, refreshStudent, refreshAll } = useApp();
  const [name, setName] = useState(student?.name || 'Engineer');
  const [editing, setEditing] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [track, setTrack] = useState(student?.learningTrack || 'both'); // AI / SE / Both

  const handleSaveName = async () => {
    setSaving(true);
    try {
      await api.student.update({ name, learningTrack: track });
      await refreshStudent();
      setEditing(false);
    } catch (err) {
      console.error('Failed to update profile name:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleResetProgress = async () => {
    try {
      await api.student.reset();
      await refreshAll();
      setResetConfirm(false);
      alert('Your Academy training progress has been completely reset.');
    } catch (err) {
      console.error('Failed to reset progress:', err);
    }
  };

  if (!student) {
    return <div className="profile-loading">Loading student credentials...</div>;
  }

  // Define achievements/badges based on progress
  const badges = [
    {
      id: 'first-step',
      title: 'Academy Initiate',
      desc: 'Enrolled in SelfEngineer Academy',
      earned: student.unlockedTopics.length > 0,
      icon: Sparkles,
      color: 'gold'
    },
    {
      id: 'coder',
      title: 'Practical Programmer',
      desc: 'Earned 50+ practical score on a topic',
      earned: Object.values(student.masteryScores || {}).some(s => s.practical >= 50),
      icon: Code,
      color: 'blue'
    },
    {
      id: 'master',
      title: 'Topic Master',
      desc: 'Earned 80+ overall score on any topic',
      earned: student.completedTopics.length > 0,
      icon: Award,
      color: 'emerald'
    },
    {
      id: 'ai-architect',
      title: 'AI Pathfounder',
      desc: 'Completed RAG or AI Agents topic',
      earned: student.completedTopics.includes('rag') || student.completedTopics.includes('ai-agents'),
      icon: Brain,
      color: 'purple'
    },
    {
      id: 'streaker',
      title: 'Dedication Flame',
      desc: 'Logged a study streak of 3+ days',
      earned: student.streakDays >= 3,
      icon: Flame,
      color: 'orange'
    }
  ];

  return (
    <div className="profile-container fade-in">
      <header className="profile-header">
        <h1>Academy Credentials</h1>
        <p className="text-secondary">Manage your student record, active path focus, and check unlocked achievements</p>
      </header>

      <div className="profile-layout-grid">
        {/* Left Card: Info & Edit */}
        <section className="glass-card profile-card-main">
          <div className="avatar-glow-ring">
            <div className="avatar-inner">
              <User size={64} className="text-blue" />
            </div>
          </div>

          <div className="name-block">
            {editing ? (
              <div className="name-edit-field">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="name-input"
                  disabled={saving}
                  placeholder="Enter name"
                />
                <button onClick={handleSaveName} className="save-btn" disabled={saving}>
                  <Check size={16} />
                </button>
              </div>
            ) : (
              <h2 className="profile-name">
                {student.name}
                <span className="edit-link" onClick={() => setEditing(true)}>Edit name</span>
              </h2>
            )}
            <p className="rank-title-badge">{student.totalXP > 500 ? 'Systems Architect' : 'Aspiring Engineer'}</p>
          </div>

          <div className="profile-mini-stats">
            <div className="mini-stat-col">
              <span className="mini-stat-num">{student.totalXP}</span>
              <span className="mini-stat-label">XP</span>
            </div>
            <div className="mini-stat-col">
              <span className="mini-stat-num">{student.completedTopics.length}</span>
              <span className="mini-stat-label">Mastered</span>
            </div>
            <div className="mini-stat-col">
              <span className="mini-stat-num">{student.completedProjects.length}</span>
              <span className="mini-stat-label">Capstones</span>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="profile-level-progression">
            <div className="level-prog-top">
              <span>Level {student.level || 1}</span>
              <span className="text-tertiary">{student.totalXP} / 1000 XP</span>
            </div>
            <div className="prog-bar-bg">
              <div
                className="prog-bar-fill"
                style={{ width: `${Math.min(100, (student.totalXP % 1000) / 10)}%` }}
              ></div>
            </div>
          </div>
        </section>

        {/* Right Panel: Track settings & Achievements */}
        <div className="profile-settings-panel">
          {/* Path Focus */}
          <section className="glass-card settings-section">
            <div className="section-title-wrapper">
              <Target className="icon-purple" />
              <h3>Path Focus</h3>
            </div>
            <p className="text-secondary section-desc">Configure the curriculum algorithms to prioritize Software or AI Engineering nodes</p>
            <div className="track-selector-grid">
              <button
                className={`track-btn ${track === 'software' ? 'active' : ''}`}
                onClick={() => { setTrack('software'); api.student.update({ learningTrack: 'software' }).then(refreshStudent); }}
              >
                <Code size={20} />
                <div className="track-meta">
                  <span className="track-title">Software Engineering</span>
                  <span className="track-desc text-tertiary">Focuses on Networking, Databases, Docker, and Distributed Systems</span>
                </div>
              </button>

              <button
                className={`track-btn ${track === 'ai' ? 'active' : ''}`}
                onClick={() => { setTrack('ai'); api.student.update({ learningTrack: 'ai' }).then(refreshStudent); }}
              >
                <Brain size={20} />
                <div className="track-meta">
                  <span className="track-title">AI Engineering</span>
                  <span className="track-desc text-tertiary">Focuses on Transformers, Embeddings, Vector DBs, RAG, and Agents</span>
                </div>
              </button>
            </div>
          </section>

          {/* Achievements */}
          <section className="glass-card achievements-section">
            <div className="section-title-wrapper">
              <Shield className="icon-blue" />
              <h3>Milestone Badges</h3>
            </div>
            <div className="badges-list-row">
              {badges.map(badge => {
                const BadgeIcon = badge.icon;
                return (
                  <div key={badge.id} className={`badge-card ${badge.earned ? 'earned' : 'locked'}`}>
                    <div className={`badge-icon-holder ${badge.color}`}>
                      <BadgeIcon size={24} />
                    </div>
                    <div className="badge-meta">
                      <span className="badge-title">{badge.title}</span>
                      <span className="badge-desc text-tertiary">{badge.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Reset zone */}
          <section className="glass-card reset-danger-zone">
            <div className="section-title-wrapper text-danger">
              <RotateCcw />
              <h3>Danger Zone</h3>
            </div>
            <p className="text-secondary section-desc">Warning: This will delete all mastery history, confidence ratings, and unlocks permanently.</p>
            
            {resetConfirm ? (
              <div className="reset-confirm-box">
                <span className="text-danger font-bold">Are you absolutely sure? This cannot be undone.</span>
                <div className="confirm-btn-row">
                  <button onClick={handleResetProgress} className="reset-btn-final">Yes, Reset Everything</button>
                  <button onClick={() => setResetConfirm(false)} className="cancel-btn">Cancel</button>
                </div>
              </div>
            ) : (
              <button onClick={() => setResetConfirm(true)} className="reset-trigger-btn">
                <RotateCcw size={16} />
                <span>Reset All Academy Progress</span>
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
