import { useState, useEffect } from 'react';
import {
  FolderKanban,
  Clock,
  CheckCircle,
  Check,
  X,
  ArrowRight,
  Award,
  Play,
  ChevronDown,
  Sparkles,
  Trophy,
} from 'lucide-react';
import api from '../api/client';
import './Projects.css';

const LEVEL_NAMES = [
  '', 'Beginner', 'Novice', 'Apprentice', 'Intermediate',
  'Proficient', 'Advanced', 'Expert', 'Master', 'Grandmaster',
];

const LEVEL_COLORS = [
  '', '#6b6b80', '#3B82F6', '#06B6D4', '#10B981',
  '#F59E0B', '#F43F5E', '#8B5CF6', '#3B82F6', '#F59E0B',
];

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeLevel, setActiveLevel] = useState(0);
  const [expandedId, setExpandedId] = useState(null);
  const [milestoneLoading, setMilestoneLoading] = useState(null);

  useEffect(() => {
    api.projects.getAll()
      .then((data) => {
        const items = Array.isArray(data) ? data : data?.projects || [];
        setProjects(items);
      })
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  const handleLevelFilter = async (level) => {
    setActiveLevel(level);
    if (level === 0) {
      const data = await api.projects.getAll().catch(() => []);
      setProjects(Array.isArray(data) ? data : data?.projects || []);
    } else {
      const data = await api.projects.getByLevel(level).catch(() => []);
      setProjects(Array.isArray(data) ? data : data?.projects || []);
    }
  };

  const handleMilestoneComplete = async (projectId, milestoneId) => {
    setMilestoneLoading(milestoneId);
    try {
      await api.projects.completeMilestone(projectId, milestoneId);
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          const milestones = (p.milestones || []).map((m) =>
            (m.id || m) === milestoneId ? { ...m, completed: true } : m
          );
          return { ...p, milestones };
        })
      );
    } catch (err) {
      console.error('Failed to complete milestone:', err);
    } finally {
      setMilestoneLoading(null);
    }
  };

  const handleEvaluate = async (projectId) => {
    try {
      await api.projects.evaluate(projectId);
    } catch (err) {
      console.error('Failed to evaluate:', err);
    }
  };

  const filteredProjects = projects;
  const activeProjects = filteredProjects.filter((p) => !p.completed && p.started);
  const availableProjects = filteredProjects.filter((p) => !p.completed && !p.started);
  const completedProjects = filteredProjects.filter((p) => p.completed);

  const expandedProject = expandedId ? projects.find((p) => p.id === expandedId) : null;

  if (loading) {
    return (
      <div className="page-container projects-page">
        <div className="page-header">
          <h1>Projects</h1>
          <p>Build real-world projects to demonstrate your engineering skills</p>
        </div>
        <div className="projects-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card" style={{ padding: '20px' }}>
              <div className="skeleton" style={{ width: '60%', height: 20, marginBottom: 12 }} />
              <div className="skeleton" style={{ width: '100%', height: 14, marginBottom: 8 }} />
              <div className="skeleton" style={{ width: '80%', height: 14, marginBottom: 16 }} />
              <div className="skeleton" style={{ width: '100%', height: 4, borderRadius: 100 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container projects-page">
      <div className="page-header">
        <h1>Projects</h1>
        <p>Build real-world projects to demonstrate your engineering skills</p>
      </div>

      {/* Level Tabs */}
      <div className="level-tabs">
        <button
          className={`level-tab ${activeLevel === 0 ? 'active' : ''}`}
          onClick={() => handleLevelFilter(0)}
        >
          All Levels
        </button>
        {LEVEL_NAMES.slice(1).map((name, idx) => (
          <button
            key={idx + 1}
            className={`level-tab ${activeLevel === idx + 1 ? 'active' : ''}`}
            onClick={() => handleLevelFilter(idx + 1)}
          >
            L{idx + 1}: {name}
          </button>
        ))}
      </div>

      {/* Expanded Project Detail */}
      {expandedProject && (
        <div className="glass-card project-expanded">
          <div className="project-expanded-header">
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <h2>{expandedProject.title || expandedProject.name}</h2>
                <span
                  className="badge"
                  style={{
                    background: `${LEVEL_COLORS[expandedProject.level || 1]}20`,
                    color: LEVEL_COLORS[expandedProject.level || 1],
                    border: `1px solid ${LEVEL_COLORS[expandedProject.level || 1]}40`,
                  }}
                >
                  Level {expandedProject.level || 1}
                </span>
              </div>
              <p>{expandedProject.description || 'No description available'}</p>
            </div>
            <button
              className="btn btn-ghost"
              onClick={() => setExpandedId(null)}
            >
              <X size={16} />
            </button>
          </div>

          {/* Required Topics */}
          {(expandedProject.requiredTopics || expandedProject.topics || []).length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ fontSize: 'var(--font-sm)', color: 'var(--text-tertiary)', fontWeight: 600, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Required Topics
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {(expandedProject.requiredTopics || expandedProject.topics || []).map((topic, i) => (
                  <span key={i} className="badge badge-blue">
                    {typeof topic === 'string' ? topic : topic.title || topic.name || topic.id}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Milestones */}
          <div className="milestones-section">
            <h3>Milestones</h3>
            <div className="milestone-list">
              {(expandedProject.milestones || []).map((milestone, idx) => {
                const mId = milestone.id || idx;
                const isCompleted = milestone.completed;
                const isLoading = milestoneLoading === mId;
                return (
                  <div
                    key={mId}
                    className={`milestone-item ${isCompleted ? 'completed' : ''}`}
                    onClick={() => !isCompleted && handleMilestoneComplete(expandedProject.id, mId)}
                  >
                    <div className={`milestone-checkbox ${isCompleted ? 'checked' : ''}`}>
                      {isCompleted && <Check size={12} color="white" />}
                      {isLoading && <span className="animate-spin" style={{ fontSize: '10px' }}>⟳</span>}
                    </div>
                    <div className="milestone-info">
                      <h4>{milestone.title || milestone.name || `Milestone ${idx + 1}`}</h4>
                      <p>{milestone.description || ''}</p>
                    </div>
                  </div>
                );
              })}
              {(expandedProject.milestones || []).length === 0 && (
                <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--font-sm)', padding: '12px' }}>
                  No milestones defined
                </p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
            <button className="btn btn-primary" onClick={() => handleEvaluate(expandedProject.id)}>
              <Award size={16} /> Evaluate Project
            </button>
          </div>
        </div>
      )}

      {/* Active Projects */}
      {activeProjects.length > 0 && (
        <div className="active-projects">
          <h3><Play size={18} color="var(--emerald)" /> Active Projects</h3>
          <div className="active-projects-grid stagger-children">
            {activeProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onExpand={() => setExpandedId(project.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Available Projects */}
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 700, marginBottom: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={18} color="var(--blue)" /> Available Projects
        </h3>
        {availableProjects.length > 0 ? (
          <div className="projects-grid stagger-children">
            {availableProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onExpand={() => setExpandedId(project.id)}
              />
            ))}
          </div>
        ) : (
          <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
            <FolderKanban size={32} color="var(--text-muted)" style={{ marginBottom: '12px' }} />
            <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 700, marginBottom: '8px' }}>No Projects Available</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-sm)' }}>
              {activeLevel > 0 ? `No projects found for Level ${activeLevel}` : 'Projects will appear once the backend is connected'}
            </p>
          </div>
        )}
      </div>

      {/* Completed Projects */}
      {completedProjects.length > 0 && (
        <div className="completed-projects">
          <h3><Trophy size={18} color="var(--amber)" /> Completed Projects</h3>
          <div className="projects-grid">
            {completedProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onExpand={() => setExpandedId(project.id)}
                completed
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project, onExpand, completed = false }) {
  const milestones = project.milestones || [];
  const completedMilestones = milestones.filter((m) => m.completed).length;
  const totalMilestones = milestones.length;
  const progress = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0;
  const level = project.level || 1;
  const levelColor = LEVEL_COLORS[level] || '#6b6b80';

  return (
    <div className="glass-card project-card animate-fade-in-up" onClick={onExpand} style={{ position: 'relative' }}>
      {completed && (
        <div className="project-completed-badge">
          <CheckCircle size={16} color="var(--emerald)" />
        </div>
      )}

      <div className="project-card-header">
        <div
          className="project-card-level"
          style={{
            background: `${levelColor}20`,
            color: levelColor,
            border: `1px solid ${levelColor}40`,
          }}
        >
          L{level} · {LEVEL_NAMES[level] || 'Unknown'}
        </div>
        <h3 className="project-card-title">{project.title || project.name || 'Untitled Project'}</h3>
        <p className="project-card-desc">{project.description || 'No description'}</p>

        <div className="project-card-tags">
          {(project.requiredTopics || project.topics || []).slice(0, 3).map((topic, i) => (
            <span key={i} className="project-tag">
              {typeof topic === 'string' ? topic : topic.title || topic.id}
            </span>
          ))}
        </div>
      </div>

      <div className="project-card-footer">
        <div className="project-hours">
          <Clock size={12} />
          {project.estimatedHours || project.hours || '?'} hours
        </div>
        <div className="project-milestone-progress">
          <div className="project-milestone-bar">
            <div className="project-milestone-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="project-milestone-text">
            {completedMilestones}/{totalMilestones}
          </span>
        </div>
      </div>
    </div>
  );
}
