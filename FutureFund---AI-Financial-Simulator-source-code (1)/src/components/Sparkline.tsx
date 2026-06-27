import { useMemo } from 'react';

interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  positive?: boolean;
}

export default function Sparkline({
  data,
  width = 60,
  height = 24,
  color,
  positive,
}: SparklineProps) {
  const pathData = useMemo(() => {
    if (!data || data.length < 2) return null;

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;

    const points = data.map((val, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 2) - 1;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    });

    return points.join(' ');
  }, [data, width, height]);

  const strokeColor = color ?? (positive !== undefined ? (positive ? '#00ff88' : '#ff3355') : '#8888aa');

  if (!pathData || data.length < 2) {
    return (
      <svg width={width} height={height} className="shrink-0">
        <line
          x1="0"
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke="#2a2a4a"
          strokeWidth={1}
          strokeDasharray="3,3"
        />
      </svg>
    );
  }

  return (
    <svg width={width} height={height} className="shrink-0 overflow-visible">
      <path d={pathData} fill="none" stroke={strokeColor} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}