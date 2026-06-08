import { Bot, Sparkles } from 'lucide-react';

const AGENT_STYLES = {
  assessor: { color: '#3B82F6', gradient: 'linear-gradient(135deg, #3B82F6, #2563EB)' },
  teacher: { color: '#8B5CF6', gradient: 'linear-gradient(135deg, #8B5CF6, #7C3AED)' },
  coach: { color: '#06B6D4', gradient: 'linear-gradient(135deg, #06B6D4, #0891B2)' },
  mentor: { color: '#10B981', gradient: 'linear-gradient(135deg, #10B981, #059669)' },
  evaluator: { color: '#F59E0B', gradient: 'linear-gradient(135deg, #F59E0B, #D97706)' },
  debugger: { color: '#F43F5E', gradient: 'linear-gradient(135deg, #F43F5E, #E11D48)' },
  architect: { color: '#8B5CF6', gradient: 'linear-gradient(135deg, #8B5CF6, #6D28D9)' },
  reviewer: { color: '#3B82F6', gradient: 'linear-gradient(135deg, #3B82F6, #1D4ED8)' },
  default: { color: '#a0a0b8', gradient: 'linear-gradient(135deg, #6b6b80, #50506a)' },
};

function getAgentStyle(agentId) {
  const key = (agentId || '').toLowerCase();
  for (const [k, v] of Object.entries(AGENT_STYLES)) {
    if (key.includes(k)) return v;
  }
  return AGENT_STYLES.default;
}

export default function AgentCard({ agent, className = '' }) {
  if (!agent) return null;

  const {
    id = 'agent',
    name = 'AI Agent',
    role = 'Assistant',
    action = 'Standing by...',
    status = 'idle',
  } = agent;

  const style = getAgentStyle(id || name);

  return (
    <div
      className={`solid-card ${className}`}
      style={{
        padding: '20px',
        position: 'relative',
        overflow: 'hidden',
        animation: status === 'active' ? 'borderGlow 3s infinite' : 'none',
      }}
    >
      {/* Top glow bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: style.gradient,
          boxShadow: `0 0 10px ${style.color}40`,
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        {/* Avatar */}
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: '14px',
            background: style.gradient,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            position: 'relative',
            boxShadow: `0 4px 15px ${style.color}30`,
          }}
        >
          <Bot size={22} color="white" />
          {status === 'active' && (
            <div
              style={{
                position: 'absolute',
                top: -2,
                right: -2,
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: '#10B981',
                border: '2px solid var(--card)',
                animation: 'pulse 1.5s infinite',
              }}
            />
          )}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
            <h4 style={{ fontSize: 'var(--font-md)', fontWeight: 700, color: 'var(--text-primary)' }}>
              {name}
            </h4>
            <Sparkles size={14} color={style.color} />
          </div>
          <p style={{ fontSize: 'var(--font-sm)', color: style.color, fontWeight: 500, marginBottom: '4px' }}>
            {role}
          </p>
          <p style={{ fontSize: 'var(--font-xs)', color: 'var(--text-tertiary)', lineHeight: 1.4 }}>
            {action}
          </p>
        </div>
      </div>
    </div>
  );
}
