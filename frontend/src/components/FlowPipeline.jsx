import {
  Network,
  Brain,
  Map,
  Bot,
  FlaskConical,
  ClipboardCheck,
  TrendingUp,
  Unlock,
} from 'lucide-react';

const STAGES = [
  { id: 'graph', label: 'Knowledge Graph', icon: Network, color: '#3B82F6' },
  { id: 'mastery', label: 'Mastery Engine', icon: Brain, color: '#8B5CF6' },
  { id: 'planner', label: 'Learning Planner', icon: Map, color: '#06B6D4' },
  { id: 'agent', label: 'Agent Orchestrator', icon: Bot, color: '#F59E0B' },
  { id: 'labs', label: 'Labs + Projects', icon: FlaskConical, color: '#10B981' },
  { id: 'assessment', label: 'Assessment', icon: ClipboardCheck, color: '#F43F5E' },
  { id: 'update', label: 'Mastery Update', icon: TrendingUp, color: '#8B5CF6' },
  { id: 'unlock', label: 'Unlock Topics', icon: Unlock, color: '#3B82F6' },
];

export default function FlowPipeline({ currentStage = 0, className = '' }) {
  return (
    <div className={className} style={{ width: '100%', overflowX: 'auto', padding: '16px 0' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          minWidth: '800px',
          padding: '0 8px',
        }}
      >
        {STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const isActive = idx === currentStage;
          const isCompleted = idx < currentStage;
          const isPending = idx > currentStage;

          return (
            <div
              key={stage.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                flex: 1,
              }}
            >
              {/* Stage node */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                <div
                  style={{
                    width: isActive ? 52 : 44,
                    height: isActive ? 52 : 44,
                    borderRadius: '14px',
                    background: isCompleted
                      ? `linear-gradient(135deg, ${stage.color}, ${stage.color}dd)`
                      : isActive
                      ? `linear-gradient(135deg, ${stage.color}30, ${stage.color}15)`
                      : 'var(--surface)',
                    border: isActive
                      ? `2px solid ${stage.color}`
                      : isCompleted
                      ? 'none'
                      : '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s ease',
                    boxShadow: isActive
                      ? `0 0 20px ${stage.color}40, 0 0 40px ${stage.color}15`
                      : isCompleted
                      ? `0 4px 12px ${stage.color}30`
                      : 'none',
                    animation: isActive ? 'glow 2s infinite' : 'none',
                  }}
                >
                  <Icon
                    size={isActive ? 22 : 18}
                    color={isCompleted ? 'white' : isActive ? stage.color : 'var(--text-muted)'}
                  />
                </div>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? stage.color : isCompleted ? 'var(--text-secondary)' : 'var(--text-muted)',
                    textAlign: 'center',
                    maxWidth: '80px',
                    lineHeight: 1.2,
                    transition: 'color 0.3s',
                  }}
                >
                  {stage.label}
                </span>
              </div>

              {/* Connector line */}
              {idx < STAGES.length - 1 && (
                <div
                  style={{
                    flex: 1,
                    height: '2px',
                    margin: '0 4px',
                    marginBottom: '26px',
                    background: isCompleted
                      ? `linear-gradient(90deg, ${stage.color}, ${STAGES[idx + 1].color})`
                      : 'var(--border)',
                    borderRadius: '2px',
                    position: 'relative',
                    overflow: 'hidden',
                    transition: 'background 0.5s',
                  }}
                >
                  {isActive && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: `linear-gradient(90deg, transparent, ${stage.color}, transparent)`,
                        animation: 'shimmer 2s infinite',
                        backgroundSize: '200% 100%',
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
