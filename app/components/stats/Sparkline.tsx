interface SparklineProps {
  values: number[];
  color: string;
  className?: string;
}

export function Sparkline({ values, color, className }: SparklineProps) {
  const points = values.length > 1 ? values : [0, ...values];
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const span = max - min || 1;
  const width = 104;
  const height = 38;
  const step = width / Math.max(1, points.length - 1);
  const coordinates = points.map((value, index) => {
    const x = index * step;
    const y = height - ((value - min) / span) * (height - 6) - 3;
    return [x, y] as const;
  });
  const path = coordinates
    .map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  const last = coordinates[coordinates.length - 1];

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      fill="none"
    >
      <path
        d={path}
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset="1"
        className="stats-sparkline"
      />
      {last ? (
        <circle cx={last[0]} cy={last[1]} r="2.6" fill={color} />
      ) : null}
    </svg>
  );
}
