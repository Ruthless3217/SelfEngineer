import {
  ClipboardCheck,
  BookOpen,
  Code,
  FlaskConical,
  FolderKanban,
  Bug,
  RefreshCw,
  Award,
  Unlock,
} from 'lucide-react';

const STEPS = [
  { id: 'assess', label: 'Assess', icon: ClipboardCheck, color: '#3B82F6' },
  { id: 'teach', label: 'Teach', icon: BookOpen, color: '#8B5CF6' },
  { id: 'practice', label: 'Practice', icon: Code, color: '#06B6D4' },
  { id: 'lab', label: 'Lab', icon: FlaskConical, color: '#10B981' },
  { id: 'project', label: 'Project', icon: FolderKanban, color: '#F59E0B' },
  { id: 'debug', label: 'Debug', icon: Bug, color: '#F43F5E' },
  { id: 'review', label: 'Review', icon: RefreshCw, color: '#8B5CF6' },
  { id: 'evaluate', label: 'Evaluate', icon: Award, color: '#3B82F6' },
  { id: 'unlock', label: 'Unlock', icon: Unlock, color: '#10B981' },
];

export default function StepIndicator({ currentStep = 0, className = '' }) {
  return (
    <div className={className} style={{ width: '100%', overflowX: 'auto', padding: '12px 0' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          minWidth: '700px',
          justifyContent: 'center',
        }}
      >
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isActive = idx === currentStep;
          const isCompleted = idx < currentStep;
          const isPending = idx > currentStep;

          return (
            <div key={step.id} style={{ display: 'flex', alignItems: 'center' }}>
              {/* Step circle */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <div
                  style={{
                    width: isActive ? 44 : 36,
                    height: isActive ? 44 : 36,
                    borderRadius: '50%',
                    background: isCompleted
                      ? step.color
                      : isActive
                      ? `${step.color}20`
                      : 'var(--surface)',
                    border: isActive
                      ? `2px solid ${step.color}`
                      : isCompleted
                      ? 'none'
                      : '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s ease',
                    boxShadow: isActive
                      ? `0 0 15px ${step.color}50`
                      : 'none',
                    animation: isActive ? 'pulse 2s infinite' : 'none',
                  }}
                >
                  <Icon
                    size={isActive ? 18 : 14}
                    color={isCompleted ? 'white' : isActive ? step.color : 'var(--text-muted)'}
                  />
                </div>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? step.color : isCompleted ? 'var(--text-secondary)' : 'var(--text-muted)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {step.label}
                </span>
              </div>

              {/* Connector */}
              {idx < STEPS.length - 1 && (
                <div
                  style={{
                    width: '32px',
                    height: '2px',
                    background: isCompleted
                      ? `linear-gradient(90deg, ${step.color}, ${STEPS[idx + 1].color})`
                      : 'var(--border)',
                    margin: '0 2px',
                    marginBottom: '22px',
                    borderRadius: '2px',
                    transition: 'background 0.5s',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
