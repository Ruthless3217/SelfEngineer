import { useEffect, useState, useRef } from 'react';

const DIMENSIONS = [
  { key: 'theory', label: 'Theory', color: '#3B82F6' },
  { key: 'practical', label: 'Practical', color: '#10B981' },
  { key: 'debugging', label: 'Debugging', color: '#F59E0B' },
  { key: 'architecture', label: 'Architecture', color: '#8B5CF6' },
  { key: 'communication', label: 'Communication', color: '#F43F5E' },
];

function polarToCartesian(cx, cy, r, angleInDegrees) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(angleInRadians),
    y: cy + r * Math.sin(angleInRadians),
  };
}

export default function MasteryRadar({ scores = {}, size = 280, className = '' }) {
  const [animatedScores, setAnimatedScores] = useState(DIMENSIONS.map(() => 0));
  const animRef = useRef(null);

  const center = size / 2;
  const maxRadius = size * 0.38;
  const levels = 5;
  const angleStep = 360 / DIMENSIONS.length;

  useEffect(() => {
    const targets = DIMENSIONS.map(
      (d) => Math.min(Math.max((scores[d.key] || 0) / 100, 0), 1)
    );
    const starts = animatedScores.map(() => 0);
    const duration = 1200;
    const startTime = performance.now();

    function animate(now) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setAnimatedScores(starts.map((s, i) => s + (targets[i] - s) * eased));
      if (t < 1) {
        animRef.current = requestAnimationFrame(animate);
      }
    }

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [scores]);

  // Grid circles
  const gridCircles = [];
  for (let i = 1; i <= levels; i++) {
    const r = (maxRadius * i) / levels;
    const points = DIMENSIONS.map((_, idx) => {
      const point = polarToCartesian(center, center, r, idx * angleStep);
      return `${point.x},${point.y}`;
    }).join(' ');
    gridCircles.push(
      <polygon
        key={`grid-${i}`}
        points={points}
        fill="none"
        stroke="var(--border)"
        strokeWidth={1}
        opacity={0.4}
      />
    );
  }

  // Axis lines
  const axisLines = DIMENSIONS.map((_, idx) => {
    const point = polarToCartesian(center, center, maxRadius, idx * angleStep);
    return (
      <line
        key={`axis-${idx}`}
        x1={center}
        y1={center}
        x2={point.x}
        y2={point.y}
        stroke="var(--border)"
        strokeWidth={1}
        opacity={0.3}
      />
    );
  });

  // Data polygon
  const dataPoints = DIMENSIONS.map((_, idx) => {
    const r = maxRadius * animatedScores[idx];
    return polarToCartesian(center, center, r, idx * angleStep);
  });
  const dataPolygonPoints = dataPoints.map((p) => `${p.x},${p.y}`).join(' ');

  // Labels
  const labels = DIMENSIONS.map((dim, idx) => {
    const point = polarToCartesian(center, center, maxRadius + 24, idx * angleStep);
    const score = Math.round(animatedScores[idx] * 100);
    return (
      <g key={`label-${idx}`}>
        <text
          x={point.x}
          y={point.y - 6}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={dim.color}
          fontSize={11}
          fontWeight={600}
          fontFamily="var(--font-family)"
        >
          {dim.label}
        </text>
        <text
          x={point.x}
          y={point.y + 10}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="var(--text-tertiary)"
          fontSize={10}
          fontWeight={500}
          fontFamily="var(--font-family)"
        >
          {score}%
        </text>
      </g>
    );
  });

  // Data points (dots)
  const dots = dataPoints.map((point, idx) => (
    <circle
      key={`dot-${idx}`}
      cx={point.x}
      cy={point.y}
      r={4}
      fill={DIMENSIONS[idx].color}
      stroke="var(--bg-primary)"
      strokeWidth={2}
      style={{ filter: `drop-shadow(0 0 4px ${DIMENSIONS[idx].color})` }}
    />
  ));

  return (
    <div className={className} style={{ display: 'flex', justifyContent: 'center' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="radarGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--blue)" stopOpacity="0.3" />
            <stop offset="50%" stopColor="var(--purple)" stopOpacity="0.2" />
            <stop offset="100%" stopColor="var(--emerald)" stopOpacity="0.15" />
          </linearGradient>
          <filter id="radarGlow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {gridCircles}
        {axisLines}

        {/* Data polygon fill */}
        <polygon
          points={dataPolygonPoints}
          fill="url(#radarGradient)"
          stroke="none"
        />

        {/* Data polygon border */}
        <polygon
          points={dataPolygonPoints}
          fill="none"
          stroke="var(--blue)"
          strokeWidth={2}
          opacity={0.8}
          filter="url(#radarGlow)"
        />

        {dots}
        {labels}
      </svg>
    </div>
  );
}
