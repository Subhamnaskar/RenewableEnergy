import { useEffect, useRef } from 'react'

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Ref for a picture with moving parts: they stand still for people who ask for less motion. */
export function useStillIfAsked() {
  const svg = useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (reducedMotion()) svg.current?.pauseAnimations()
  }, [])
  return svg
}

/** Dots travelling along a path, evenly spaced. */
export function Dots({ path, n, dur, r = 4, fill, stroke }: { path: string; n: number; dur: number; r?: number; fill: string; stroke?: string }) {
  return (
    <g key={path}>
      {Array.from({ length: n }, (_, k) => {
        const time = { dur: `${dur}s`, begin: `${(-k * dur) / n}s`, repeatCount: 'indefinite' }
        return (
          <circle key={k} r={r} fill={fill} stroke={stroke} strokeWidth={1.5}>
            <animateMotion path={path} {...time} />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.9;1" {...time} />
          </circle>
        )
      })}
    </g>
  )
}

/** White puffs rising from x,y. */
export function Steam({ x, y, size = 6, rise = 34 }: { x: number; y: number; size?: number; rise?: number }) {
  return (
    <g fill="#fff">
      {[0, 1, 2, 3].map((k) => {
        const time = { dur: '2.8s', begin: `${-k * 0.7}s`, repeatCount: 'indefinite' }
        return (
          <circle key={k} cx={x} cy={y} r={size}>
            <animate attributeName="cy" values={`${y};${y - rise}`} {...time} />
            <animate attributeName="cx" values={`${x};${x + rise / 3}`} {...time} />
            <animate attributeName="r" values={`${size * 0.5};${size * 1.5}`} {...time} />
            <animate attributeName="opacity" values="0;0.9;0" {...time} />
          </circle>
        )
      })}
    </g>
  )
}
