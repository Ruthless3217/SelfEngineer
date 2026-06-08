import { Lock, CheckCircle, Star, ChevronRight } from 'lucide-react';

const CATEGORY_COLORS = {
  fundamentals: { bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.25)', text: '#60A5FA', label: 'Fundamentals' },
  'data-structures': { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.25)', text: '#34D399', label: 'Data Structures' },
  algorithms: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.25)', text: '#FBBF24', label: 'Algorithms' },
  systems: { bg: 'rgba(139,92,246,0.12)', border: 'rgba(139,92,246,0.25)', text: '#A78BFA', label: 'Systems' },
  architecture: { bg: 'rgba(244,63,94,0.12)', border: 'rgba(244,63,94,0.25)', text: '#FB7185', label: 'Architecture' },
  networking: { bg: 'rgba(6,182,212,0.12)', border: 'rgba(6,182,212,0.25)', text: '#22D3EE', label: 'Networking' },
  databases: { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.25)', text: '#34D399', label: 'Databases' },
  security: { bg: 'rgba(244,63,94,0.12)', border: 'rgba(244,63,94,0.25)', text: '#FB7185', label: 'Security' },
  default: { bg: 'rgba(160,160,184,0.12)', border: 'rgba(160,160,184,0.25)', text: '#a0a0b8', label: 'Topic' },
};

function getCategoryStyle(category) {
  return CATEGORY_COLORS[category] || CATEGORY_COLORS.default;
}

export default function TopicCard({ topic, mastery, onClick, compact = false }) {
  if (!topic) return null;

  const {
    id,
    title = 'Unknown Topic',
    category = 'default',
    difficulty = 1,
    prerequisites = [],
    unlocked = true,
    completed = false,
  } = topic;

  const masteryScore = mastery?.overall || mastery?.score || 0;
  const masteryPercent = Math.min(Math.max(masteryScore, 0), 100);
  const categoryStyle = getCategoryStyle(category);
  const isLocked = !unlocked;

  return (
    <div
      className="solid-card"
      onClick={() => !isLocked && onClick?.(topic)}
      style={{
        padding: compact ? '14px 16px' : '20px',
        cursor: isLocked ? 'not-allowed' : onClick ? 'pointer' : 'default',
        opacity: isLocked ? 0.5 : 1,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Completion glow */}
      {completed && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: 'var(--gradient-emerald)',
            boxShadow: '0 0 10px var(--emerald-glow)',
          }}
        />
      )}

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Category badge */}
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
              fontSize: '11px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              background: categoryStyle.bg,
              color: categoryStyle.text,
              border: `1px solid ${categoryStyle.border}`,
              marginBottom: '8px',
            }}
          >
            {categoryStyle.label}
          </span>

          {/* Title */}
          <h3
            style={{
              fontSize: compact ? 'var(--font-md)' : 'var(--font-base)',
              fontWeight: 600,
              color: isLocked ? 'var(--text-tertiary)' : 'var(--text-primary)',
              marginBottom: '6px',
              lineHeight: 1.3,
            }}
          >
            {title}
          </h3>

          {/* Difficulty stars */}
          {!compact && (
            <div style={{ display: 'flex', gap: '2px', marginBottom: '10px' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={12}
                  fill={star <= difficulty ? '#F59E0B' : 'transparent'}
                  color={star <= difficulty ? '#F59E0B' : 'var(--text-muted)'}
                />
              ))}
            </div>
          )}

          {/* Mastery progress */}
          {!isLocked && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontWeight: 500 }}>Mastery</span>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>{masteryPercent}%</span>
              </div>
              <div className="progress-bar" style={{ height: '4px' }}>
                <div
                  className="progress-bar-fill"
                  style={{
                    width: `${masteryPercent}%`,
                    background: completed ? 'var(--gradient-emerald)' : 'var(--gradient-blue)',
                  }}
                />
              </div>
            </div>
          )}

          {/* Prerequisites */}
          {!compact && prerequisites.length > 0 && (
            <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
              {prerequisites.slice(0, 3).map((prereq, i) => (
                <span
                  key={i}
                  style={{
                    fontSize: '10px',
                    padding: '2px 6px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--surface)',
                    color: 'var(--text-tertiary)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {typeof prereq === 'string' ? prereq : prereq.title || prereq.id}
                </span>
              ))}
              {prerequisites.length > 3 && (
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>+{prerequisites.length - 3} more</span>
              )}
            </div>
          )}
        </div>

        {/* Status icon */}
        <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
          {isLocked ? (
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 'var(--radius-md)',
                background: 'var(--surface)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Lock size={16} color="var(--text-muted)" />
            </div>
          ) : completed ? (
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 'var(--radius-md)',
                background: 'rgba(16,185,129,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle size={18} color="var(--emerald)" />
            </div>
          ) : onClick ? (
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 'var(--radius-md)',
                background: 'var(--surface)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background 0.2s',
              }}
            >
              <ChevronRight size={16} color="var(--text-secondary)" />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
