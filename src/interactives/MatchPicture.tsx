import type { ReactNode } from 'react'
import { Dots, Steam, useStillIfAsked } from './motion'

export type PictureName = 'dam' | 'drop' | 'pumped' | 'biogas' | 'geothermal' | 'wave' | 'gulf' | 'lakes' | 'valley' | 'stream' | 'cows' | 'spring'

/** Width and height of each picture; the moving parts below use the same units. */
const SIZE: Record<PictureName, [number, number]> = {
  dam: [201, 97], drop: [201, 97], pumped: [201, 91], biogas: [201, 89], geothermal: [201, 85], wave: [201, 81],
  gulf: [180, 96], lakes: [180, 93], valley: [180, 90], stream: [180, 88], cows: [180, 84], spring: [180, 80],
}

const loop = (dur: number, late = 0) => ({ dur: `${dur}s`, begin: `${-late}s`, repeatCount: 'indefinite' })

/** Streaks of water moving along a path. */
function Flow({ d, width, dur, opacity = 0.8 }: { d: string; width: number; dur: number; opacity?: number }) {
  return (
    <path d={d} fill="none" stroke="#fff" strokeWidth={width} strokeLinecap="round" strokeDasharray="7 9" opacity={opacity}>
      <animate attributeName="stroke-dashoffset" values="16;0" {...loop(dur)} />
    </path>
  )
}

/** The picture rolls and swells a little, like the sea. */
const Swell = ({ w, h }: { w: number; h: number }) => (
  <>
    <animateTransform attributeName="transform" type="translate" values={`${-w * 0.05} ${-h * 0.03};${-w * 0.02} ${-h * 0.09};${-w * 0.05} ${-h * 0.03}`} {...loop(3.4)} />
    <animateTransform attributeName="transform" type="scale" additive="sum" values="1.1;1.13;1.1" {...loop(3.4)} />
  </>
)

const Spray = ({ x, y }: { x: number; y: number }) => (
  <g fill="#fff">
    {[0, 1, 2, 3, 4].map((k) => (
      <circle key={k} r={1.3 + (k % 2) * 0.6} opacity="0">
        <animate attributeName="cx" values={`${x + k * 5};${x + k * 8 - 14}`} {...loop(1.7, k * 0.35)} />
        <animate attributeName="cy" values={`${y};${y - 9 - k};${y + 12}`} {...loop(1.7, k * 0.35)} />
        <animate attributeName="opacity" values="0;1;0" {...loop(1.7, k * 0.35)} />
      </circle>
    ))}
  </g>
)

const MOVING: Partial<Record<PictureName, ReactNode>> = {
  dam: (
    <>
      {[74, 79, 84, 101, 106, 111, 127, 132, 137].map((x, k) => <Flow key={x} d={`M${x} 56 V83`} width={1.6} dur={0.45 + (k % 3) * 0.08} />)}
      <g fill="#fff">
        {[72, 90, 106, 122, 138].map((x, k) => (
          <ellipse key={x} cx={x} cy="86" ry="3" rx="8"><animate attributeName="rx" values="6;12;6" {...loop(1.1, k * 0.25)} /><animate attributeName="opacity" values="0.2;0.75;0.2" {...loop(1.1, k * 0.25)} /></ellipse>
        ))}
      </g>
    </>
  ),
  pumped: (
    <>
      {/* water goes up when there is spare electricity, and comes down again to make it */}
      <ellipse cx="102" cy="38" rx="36" ry="3.4" fill="#c9f6ff"><animate attributeName="opacity" values="0;0.75;0" {...loop(4)} /></ellipse>
      {[0, 1, 2].map((k) => (
        <circle key={k} cx="102" r="2.6" fill="#e8fbff" stroke="#0369a1" strokeWidth="0.8"><animate attributeName="cy" values="78;42;78" {...loop(4, k * 0.35)} /></circle>
      ))}
    </>
  ),
  biogas: (
    <>
      {[0, 1, 2, 3].map((k) => (
        <circle key={k} r="2.6" fill="#b9ffcf" stroke="#15803d" strokeWidth="0.7" opacity="0">
          <animate attributeName="cx" values={`${105};${100 + k * 5};${97 + k * 6}`} {...loop(2.8, k * 0.7)} />
          <animate attributeName="cy" values="14;6;-3" {...loop(2.8, k * 0.7)} />
          <animate attributeName="opacity" values="0;1;0.4" {...loop(2.8, k * 0.7)} />
        </circle>
      ))}
    </>
  ),
  geothermal: <g style={{ filter: 'blur(2px)' }}><Steam x={87} y={27} size={5} rise={24} /><Steam x={99} y={27} size={5} rise={24} /></g>,
  wave: <Spray x={122} y={26} />,
  gulf: <Spray x={108} y={24} />,
  lakes: (
    <>
      {/* the second lake, high on the mountain, and water running down to the first */}
      <defs><linearGradient id="match-hill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5fae4e" /><stop offset="0.45" stopColor="#2c7a45" /><stop offset="1" stopColor="#17573a" /></linearGradient></defs>
      <path d="M80 61.5 C90 59 94 50 102 46 C110 44 122 44 129 46 C135 49 137 56 146 61.5 C130 64 100 60 80 61.5 Z" fill="url(#match-hill)" />
      <path d="M112 59 Q114 54 117 51 M122 60 Q123 55 126 51" fill="none" stroke="#7cc460" strokeWidth="1" opacity="0.6" />
      <path d="M100 47 C104 43.5 126 43.5 130 47 C126 50.5 104 50.5 100 47 Z" fill="#46c0f5" stroke="#8fd16a" strokeWidth="1" />
      <ellipse cx="115" cy="47" rx="6" ry="1" fill="none" stroke="#fff" strokeWidth="0.8"><animate attributeName="rx" values="2;11" {...loop(2.4)} /><animate attributeName="opacity" values="1;0" {...loop(2.4)} /></ellipse>
      <path d="M103 48 C98 51 102 55 97 63" fill="none" stroke="#7ddcff" strokeWidth="3.4" strokeLinecap="round" />
      <Flow d="M103 48 C98 51 102 55 97 63" width={1.4} dur={0.6} opacity={1} />
      <ellipse cx="97" cy="64" ry="1.6" rx="5" fill="#fff"><animate attributeName="rx" values="3;8;3" {...loop(1.2)} /><animate attributeName="opacity" values="0.8;0.3;0.8" {...loop(1.2)} /></ellipse>
    </>
  ),
  valley: <><Flow d="M108 58 Q98 64 88 70 T59 87" width={1.2} dur={0.9} /><Flow d="M106 63 Q100 70 95 77 T80 90" width={1.2} dur={0.8} /></>,
  stream: (
    <>
      <path d="M73 53 C80 57 70 61 74 67 C79 74 66 80 52 90 H82 C90 81 92 74 84 67 C77 61 85 57 73 53 Z" fill="#35b8f5" stroke="#a9e6ff" strokeWidth="0.5" />
      <Flow d="M76 57 C78 61 73 63 77 68 C84 75 72 82 61 90" width={1.1} dur={0.5} opacity={1} />
      <Flow d="M78 62 C78 65 84 68 86 74 C86 79 80 84 73 90" width={1.1} dur={0.42} opacity={1} />
    </>
  ),
  cows: <Dots path="M172 20 Q150 6 128 22 T84 16 T30 24" n={2} dur={9} r={1.7} fill="#fde047" stroke="#f97316" />,
  spring: <g opacity="0.6" style={{ filter: 'blur(3px)' }}><Steam x={66} y={46} size={7} rise={36} /><Steam x={82} y={48} size={7} rise={36} /></g>,
}

/** A small moving picture for the matching game. */
export default function MatchPicture({ name }: { name: PictureName }) {
  const svg = useStillIfAsked()
  const [w, h] = SIZE[name]
  if (name === 'drop')
    return (
      <svg ref={svg} viewBox={`0 0 ${w} ${h}`} className="match-pic is-drop" aria-hidden="true">
        <ellipse cx="100" cy="88" rx="10" ry="3" fill="none" stroke="#7ddcff" strokeWidth="1.5"><animate attributeName="rx" values="6;44" {...loop(2.2)} /><animate attributeName="ry" values="1;7" {...loop(2.2)} /><animate attributeName="opacity" values="1;0" {...loop(2.2)} /></ellipse>
        <g><animateTransform attributeName="transform" type="translate" values="0 -3;0 3;0 -3" {...loop(2.2)} /><image href="/ui/match-drop.webp" x="69" y="5" width="62" height="81" /></g>
      </svg>
    )
  return (
    <svg ref={svg} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" className="match-pic" aria-hidden="true">
      <g>
        {(name === 'wave' || name === 'gulf') && <Swell w={w} h={h} />}
        <image href={`/ui/match-${name}.webp`} width={w} height={h} />
        {MOVING[name]}
      </g>
    </svg>
  )
}
