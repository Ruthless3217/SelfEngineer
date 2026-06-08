import { useEffect, useState } from 'react';
import { useApp } from '../contexts/AppContext';
import api from '../api/client';
import MasteryRadar from '../components/MasteryRadar';
import ProgressRing from '../components/ProgressRing';
import { Award, Brain, Calendar, ChevronRight, AlertTriangle, CheckCircle, RefreshCw, BarChart2 } from 'lucide-react';
import './Analytics.css';

export default function Analytics() {
  const { student } = useApp();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    progress: null,
    strengths: [],
    weaknesses: [],
    gaps: [],
    revision: [],
  });

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      const [progress, strengths, weaknesses, gaps, revision] = await Promise.all([
        api.analytics.getProgress(),
        api.analytics.getStrengths(),
        api.analytics.getWeaknesses(),
        api.analytics.getGaps(),
        api.analytics.getRevision(),
      ]);

      setData({
        progress,
        strengths,
        weaknesses,
        gaps,
        revision,
      });
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalyticsData();
  }, [student]);

  if (loading) {
    return (
      <div className="analytics-loading">
        <RefreshCw className="spinner" />
        <p>Analyzing learning dimensions and predicting forgetting curves...</p>
      </div>
    );
  }

  const { stats = {}, dimensions = {} } = data.progress || {};

  return (
    <div className="analytics-container fade-in">
      <header className="analytics-header">
        <div>
          <h1>Learning Analytics</h1>
          <p className="text-secondary">Predictive insights, spaced repetition tracking, and skill progression</p>
        </div>
        <button onClick={fetchAnalyticsData} className="refresh-btn">
          <RefreshCw size={16} />
          <span>Refresh Audit</span>
        </button>
      </header>

      {/* Overview Stats */}
      <section className="analytics-grid-4">
        <div className="glass-card stat-card">
          <div className="stat-header">
            <Award className="icon-blue" />
            <span className="text-secondary">Academy Rank</span>
          </div>
          <div className="stat-value">{stats.level || 'Novice'}</div>
          <div className="stat-meta">Based on {stats.averageMastery || 0}% avg mastery</div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-header">
            <Brain className="icon-purple" />
            <span className="text-secondary">Total XP</span>
          </div>
          <div className="stat-value">{stats.totalXP || 0}</div>
          <div className="stat-meta">+{stats.streakDays || 0} day streak multiplier</div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-header">
            <CheckCircle className="icon-emerald" />
            <span className="text-secondary">Topics Mastered</span>
          </div>
          <div className="stat-value">{stats.completedTopicsCount || 0}</div>
          <div className="stat-meta">Out of {stats.totalTopicsCount || 0} curriculum nodes</div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-header">
            <Calendar className="icon-amber" />
            <span className="text-secondary">Review Status</span>
          </div>
          <div className="stat-value">
            {data.revision.filter(r => r.isOverdue).length > 0 ? (
              <span className="text-danger">{data.revision.filter(r => r.isOverdue).length} Pending</span>
            ) : (
              <span className="text-success">Clear</span>
            )}
          </div>
          <div className="stat-meta">Next scheduled in {data.revision[0]?.daysRemaining || 0} days</div>
        </div>
      </section>

      {/* Main Charts Section */}
      <section className="analytics-main-grid">
        {/* Dimensions Radar */}
        <div className="glass-card chart-card">
          <h2>Mastery Dimensions</h2>
          <p className="card-desc">Your average capability index across the 5 core engineering domains</p>
          <div className="radar-wrapper">
            <MasteryRadar scores={dimensions} size={300} />
          </div>
          <div className="radar-stats-list">
            <div className="radar-stat-item">
              <span className="bullet theory"></span>
              <span className="text-secondary">Theory:</span>
              <span className="stat-num">{dimensions.theory || 0}%</span>
            </div>
            <div className="radar-stat-item">
              <span className="bullet practical"></span>
              <span className="text-secondary">Practical:</span>
              <span className="stat-num">{dimensions.practical || 0}%</span>
            </div>
            <div className="radar-stat-item">
              <span className="bullet debugging"></span>
              <span className="text-secondary">Debugging:</span>
              <span className="stat-num">{dimensions.debugging || 0}%</span>
            </div>
            <div className="radar-stat-item">
              <span className="bullet architecture"></span>
              <span className="text-secondary">Architecture:</span>
              <span className="stat-num">{dimensions.architecture || 0}%</span>
            </div>
            <div className="radar-stat-item">
              <span className="bullet communication"></span>
              <span className="text-secondary">Communication:</span>
              <span className="stat-num">{dimensions.communication || 0}%</span>
            </div>
          </div>
        </div>

        {/* Progress Grid */}
        <div className="glass-card progress-card">
          <h2>Curriculum Progress</h2>
          <p className="card-desc">Overall progression status across the Academy's nodes</p>
          <div className="progress-ring-wrapper">
            <ProgressRing
              percentage={stats.percentComplete || 0}
              size={180}
              strokeWidth={14}
              color="var(--emerald)"
            />
          </div>
          <div className="progress-details-list">
            <div className="prog-detail-row">
              <span className="text-secondary">Total Curriculum:</span>
              <span>{stats.totalTopicsCount || 0} Nodes</span>
            </div>
            <div className="prog-detail-row">
              <span className="text-secondary">Completed & Mastered:</span>
              <span className="text-success">{stats.completedTopicsCount || 0} Nodes</span>
            </div>
            <div className="prog-detail-row">
              <span className="text-secondary">Active Capstone Projects:</span>
              <span>{stats.activeProjectsCount || 0} Active</span>
            </div>
            <div className="prog-detail-row">
              <span className="text-secondary">Finished Capstone Projects:</span>
              <span className="text-blue">{stats.completedProjectsCount || 0} Done</span>
            </div>
          </div>
        </div>
      </section>

      {/* Strengths and Weaknesses */}
      <section className="analytics-half-grid">
        <div className="glass-card">
          <h2>Top Strengths</h2>
          <p className="card-desc">Your highest scoring topics in the knowledge graph</p>
          <div className="rank-list">
            {data.strengths.length > 0 ? (
              data.strengths.map((item, index) => (
                <div key={item.topicId} className="rank-item">
                  <span className="rank-num text-success">#{index + 1}</span>
                  <div className="rank-details">
                    <div className="rank-title">{item.title}</div>
                    <div className="progress-bar-container">
                      <div className="progress-bar bg-success" style={{ width: `${item.overall}%` }}></div>
                    </div>
                  </div>
                  <span className="rank-score text-success">{item.overall}%</span>
                </div>
              ))
            ) : (
              <p className="no-data">No assessment data available yet. Start a learning path to populate strengths.</p>
            )}
          </div>
        </div>

        <div className="glass-card">
          <h2>Areas for Focus</h2>
          <p className="card-desc">Topics showing the lowest mastery scores</p>
          <div className="rank-list">
            {data.weaknesses.length > 0 ? (
              data.weaknesses.map((item, index) => (
                <div key={item.topicId} className="rank-item">
                  <span className="rank-num text-warning">#{index + 1}</span>
                  <div className="rank-details">
                    <div className="rank-title">{item.title}</div>
                    <div className="progress-bar-container">
                      <div className="progress-bar bg-warning" style={{ width: `${item.overall}%` }}></div>
                    </div>
                  </div>
                  <span className="rank-score text-warning">{item.overall}%</span>
                </div>
              ))
            ) : (
              <p className="no-data">No assessment data available yet. Start a learning path to identify weaknesses.</p>
            )}
          </div>
        </div>
      </section>

      {/* Knowledge Gaps & Spaced Repetition */}
      <section className="analytics-main-grid second-grid">
        {/* Knowledge Gaps */}
        <div className="glass-card">
          <h2>Forgetting Curves (Memory Decay)</h2>
          <p className="card-desc">Predicted knowledge gaps based on the Ebbinghaus Forgetting model</p>
          <div className="gaps-list">
            {data.gaps.length > 0 ? (
              data.gaps.map(gap => (
                <div key={gap.topicId} className="gap-item-card">
                  <div className="gap-icon-wrapper">
                    <AlertTriangle className={gap.urgency === 'critical' ? 'text-danger' : 'text-warning'} />
                  </div>
                  <div className="gap-body">
                    <div className="gap-top">
                      <span className="gap-title">{gap.title}</span>
                      <span className={`badge ${gap.urgency === 'critical' ? 'badge-danger' : 'badge-warning'}`}>
                        {gap.urgency.toUpperCase()}
                      </span>
                    </div>
                    <div className="gap-curve-meta">
                      <span>Retention: <strong className="text-warning">{Math.round(gap.retention * 100)}%</strong></span>
                      <span>Decayed score: <strong className="text-secondary">{gap.decayedOverall}</strong> (was {gap.originalOverall})</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="gaps-success-card">
                <CheckCircle className="text-success" size={24} />
                <div>
                  <div className="success-title">Retention index is healthy</div>
                  <p className="success-desc">No significant knowledge decay predicted. Keep up the regular review cycles!</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Revision Schedule */}
        <div className="glass-card">
          <h2>Spaced Repetition Schedule</h2>
          <p className="card-desc">Scheduled reviews based on your repetition intervals (1, 3, 7, 14, 30 days)</p>
          <div className="revision-schedule-list">
            {data.revision.length > 0 ? (
              data.revision.map(item => (
                <div key={item.topicId} className={`schedule-item-row ${item.isOverdue ? 'overdue' : ''}`}>
                  <div className="schedule-meta">
                    <span className="schedule-title">{item.title}</span>
                    <span className="schedule-count">Review #{item.reviewCount}</span>
                  </div>
                  <div className="schedule-action-zone">
                    <span className={`schedule-due-tag ${item.isOverdue ? 'danger' : 'normal'}`}>
                      {item.isOverdue ? 'OVERDUE' : `in ${item.daysRemaining} days`}
                    </span>
                    <ChevronRight size={16} className="text-tertiary" />
                  </div>
                </div>
              ))
            ) : (
              <p className="no-data">No revision items scheduled. Finish a learning loop first.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
