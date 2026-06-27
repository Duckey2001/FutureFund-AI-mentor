interface HealthGaugeProps {
  score: number; // 0–100
  size?: number;
}

/**
 * Semi-circular SVG gauge with neon gradient segments.
 * Green (60-100) → Amber (30-59) → Red (0-29).
 */
export function HealthGauge({ score, size = 180 }: HealthGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  const arcLength = Math.PI; // 180° semi-circle
  const totalLength = Math.PI * radius;
  const filledLength = (clamped / 100) * totalLength;

  // Color based on score
  const color =
    clamped >= 70 ? '#00ff88'
      : clamped >= 40 ? '#ffd700'
        : '#ff3355';

  const glowColor =
    clamped >= 70 ? 'rgba(0,255,136,0.4)'
      : clamped >= 40 ? 'rgba(255,215,0,0.4)'
        : 'rgba(255,51,85,0.4)';

  // Label
  const label =
    clamped >= 80 ? 'Excellent'
      : clamped >= 60 ? 'Good'
        : clamped >= 40 ? 'Fair'
          : clamped >= 20 ? 'Needs Work'
            : 'Critical';

  return (
    <div className="relative inline-flex flex-col items-center">
      <svg
        width={size}
        height={size * 0.6 + 20}
        viewBox={`0 0 ${size} ${size * 0.6 + 20}`}
        className="drop-shadow-[0_0_12px_rgba(0,240,255,0.15)]"
      >
        <defs>
          <linearGradient id="gauge-glow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="50%" stopColor={color} stopOpacity="0.1" />
            <stop offset="100%" stopColor={color} stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {/* Background arc */}
        <path
          d={describeArc(center, center, radius, 180, 0)}
          fill="none"
          stroke="#1c1c3a"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Segment labels at 0%, 25%, 50%, 75%, 100% */}
        <text x={center - radius - 4} y={center + 5} fill="#555" fontSize="9" fontFamily="JetBrains Mono" textAnchor="end">0</text>
        <text x={center - radius / 2} y={center + 28} fill="#555" fontSize="9" fontFamily="JetBrains Mono" textAnchor="middle">25</text>
        <text x={center} y={center + 34} fill="#555" fontSize="9" fontFamily="JetBrains Mono" textAnchor="middle">50</text>
        <text x={center + radius / 2} y={center + 28} fill="#555" fontSize="9" fontFamily="JetBrains Mono" textAnchor="middle">75</text>
        <text x={center + radius + 4} y={center + 5} fill="#555" fontSize="9" fontFamily="JetBrains Mono" textAnchor="start">100</text>

        {/* Glow behind the filled arc */}
        <path
          d={describeArc(center, center, radius, 180, 180 - (clamped / 100) * 180)}
          fill="none"
          stroke={glowColor}
          strokeWidth={strokeWidth + 6}
          strokeLinecap="round"
          opacity="0.5"
        />

        {/* Filled arc */}
        <path
          d={describeArc(center, center, radius, 180, 180 - (clamped / 100) * 180)}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Score text */}
        <text
          x={center}
          y={center - 4}
          fill={color}
          fontSize="36"
          fontFamily="Orbitron"
          fontWeight="700"
          textAnchor="middle"
          className="drop-shadow-[0_0_8px_rgba(0,240,255,0.5)]"
        >
          {clamped}
        </text>

        {/* Label text */}
        <text
          x={center}
          y={center + 18}
          fill="#8888aa"
          fontSize="11"
          fontFamily="JetBrains Mono"
          fontWeight="400"
          textAnchor="middle"
        >
          {label}
        </text>
      </svg>
    </div>
  );
}

/**
 * SVG arc path helper.
 * Draws an arc from startAngle to endAngle (degrees).
 * Angles: 0 = right, 90 = bottom, 180 = left.
 * We use sweep from right (0°) to left (180°), bottom half of circle.
 */
function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}
