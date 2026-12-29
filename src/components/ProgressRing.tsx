export default function ProgressRing({ value, size = 44, color = '#22a55a' }: { value: number; size?: number; color?: string }) {
  const r = (size - 6) / 2
  const c = 2 * Math.PI * r
  return (
    <svg width={size} height={size} className="no-screen shrink-0" role="img" aria-label={`${Math.round(value * 100)}% done`}>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.1)" strokeWidth={5} fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={color}
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.5s', filter: `drop-shadow(0 0 4px ${color})` }}
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fontSize={size * 0.26} fontWeight={800} fill="currentColor">
        {Math.round(value * 100)}%
      </text>
    </svg>
  )
}
