/** Server-rendered SVG charts (no client JavaScript needed). */

interface Point {
  label: string
  value: number
}

export function BarChart({
  points,
  height = 190,
  color = 'var(--brand-primary)',
}: {
  points: Point[]
  height?: number
  color?: string
}) {
  if (points.length === 0) {
    return <div className="h-48 flex items-center justify-center text-sm text-foreground/40">—</div>
  }
  const max = Math.max(...points.map((p) => p.value), 1)
  const barWidth = 100 / points.length
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="w-full" style={{ height }} role="img">
      {points.map((p, i) => {
        const h = (p.value / max) * 34
        return (
          <g key={p.label}>
            <rect
              x={i * barWidth + barWidth * 0.18}
              y={36 - h}
              width={barWidth * 0.64}
              height={Math.max(h, 0.4)}
              rx="0.6"
              fill={color}
              opacity="0.9"
            >
              <title>{`${p.label}: ${p.value}`}</title>
            </rect>
          </g>
        )
      })}
    </svg>
  )
}

export function LineChart({
  points,
  height = 190,
  color = 'var(--brand-secondary)',
}: {
  points: Point[]
  height?: number
  color?: string
}) {
  if (points.length === 0) {
    return <div className="h-48 flex items-center justify-center text-sm text-foreground/40">—</div>
  }
  const max = Math.max(...points.map((p) => p.value), 1)
  const stepX = points.length > 1 ? 100 / (points.length - 1) : 0
  const coords = points.map((p, i) => `${(i * stepX).toFixed(2)},${(36 - (p.value / max) * 32).toFixed(2)}`)
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="w-full" style={{ height }} role="img">
      <polyline points={coords.join(' ')} fill="none" stroke={color} strokeWidth="0.7" />
      {points.map((p, i) => (
        <circle key={p.label} cx={i * stepX} cy={36 - (p.value / max) * 32} r="0.7" fill={color}>
          <title>{`${p.label}: ${p.value}`}</title>
        </circle>
      ))}
    </svg>
  )
}
