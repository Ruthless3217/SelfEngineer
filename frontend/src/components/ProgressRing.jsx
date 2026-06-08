import { useEffect, useRef, useState } from 'react';

export default function ProgressRing({
  progress = 0,
  size = 120,
  strokeWidth = 8,
  color = 'var(--blue)',
  bgColor = 'var(--border)',
  label = '',
  showPercent = true,
  animated = true,
  className = '',
}) {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedProgress / 100) * circumference;
  const center = size / 2;
  const animRef = useRef(null);

  useEffect(() => {
    if (!animated) {
      setAnimatedProgress(progress);
      return;
    }

    const start = animatedProgress;
    const end = Math.min(Math.max(progress, 0), 100);
    const duration = 1000;
    const startTime = performance.now();

    function animate(now) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setAnimatedProgress(start + (end - start) * eased);
      if (t < 1) {
        animRef.current = requestAnimationFrame(animate);
      }
    }

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [progress, animated]);

  return (
    <div className={`progress-ring ${className}`} style={{ width: size, height: size, position: 'relative' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Background circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={bgColor}
          strokeWidth={strokeWidth}
          opacity={0.3}
        />
        {/* Progress circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: animated ? 'none' : 'stroke-dashoffset 0.8s ease',
            filter: `drop-shadow(0 0 6px ${color})`,
          }}
        />
        {/* Glow effect */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth + 4}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          opacity={0.15}
          style={{ transition: animated ? 'none' : 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {showPercent && (
          <span
            style={{
              fontSize: size * 0.22,
              fontWeight: 700,
              color: 'var(--text-primary)',
              lineHeight: 1,
            }}
          >
            {Math.round(animatedProgress)}%
          </span>
        )}
        {label && (
          <span
            style={{
              fontSize: size * 0.1,
              color: 'var(--text-tertiary)',
              marginTop: 4,
              fontWeight: 500,
            }}
          >
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
