import { useEffect, useId, useRef, type ReactNode } from 'react'

export type PlaceId = 'jaisalmer' | 'leh' | 'kutch' | 'chennai' | 'kochi' | 'kolkata' | 'shillong'

/** Photos from Wikimedia Commons, cropped. Their licences need this credit to stay with them. */
export const PHOTO_CREDITS = [
  { place: 'Kochi', by: 'Tamanpreet Kaur', licence: 'CC BY-SA 4.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', url: 'https://commons.wikimedia.org/wiki/File:Cheenavala_Fort_Kochi.jpg' },
  { place: 'Leh', by: 'Bernard Gagnon', licence: 'CC BY-SA 4.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', url: 'https://commons.wikimedia.org/wiki/File:Ladakh_Range_01.jpg' },
  { place: 'Jaisalmer', by: 'Vijay.dhankahr28', licence: 'CC BY-SA 4.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', url: 'https://commons.wikimedia.org/wiki/File:Jaisalmer_Sam_Sand_Dunes.jpg' },
  { place: 'Kutch', by: 'Ranjith Kumar Inbasekaran', licence: 'CC BY-SA 4.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', url: 'https://commons.wikimedia.org/wiki/File:The_great_rann_of_kutch_with_lot_of_tourists.jpg' },
  { place: 'Chennai', by: 'Vimalananth V', licence: 'CC BY-SA 4.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', url: 'https://commons.wikimedia.org/wiki/File:Chennai_Thiruvanmayur_beach.jpg' },
  { place: 'Kolkata', by: 'Jorge Royan', licence: 'CC BY-SA 3.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', url: 'https://commons.wikimedia.org/wiki/File:India_-_Kolkata_rainy_street_-_3819.jpg' },
  { place: 'Shillong', by: 'Eurich B Nongsteng', licence: 'CC0', licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', url: 'https://commons.wikimedia.org/wiki/File:The-Umiam-Lake.jpg' },
]

const W = 1030
const H = 522

function Rain({ n = 34, color = '#a9d4ff' }: { n?: number; color?: string }) {
  return (
    <g stroke={color} strokeLinecap="round">
      {Array.from({ length: n }, (_, k) => {
        const x = (k * 137) % 1130
        const d = 0.7 + (k % 5) * 0.12
        return (
          <path key={k} d={`M${x} -60 l-12 44`} strokeWidth={2 + (k % 3)} opacity={0.35 + (k % 4) * 0.12}>
            <animateTransform attributeName="transform" type="translate" values="0 0;-160 600" dur={`${d}s`} begin={`${-((k * 0.37) % d)}s`} repeatCount="indefinite" />
          </path>
        )
      })}
    </g>
  )
}

const Lightning = () => (
  <rect width={W} height={H} fill="#dcecff" opacity="0">
    <animate attributeName="opacity" values="0;0;0.4;0.05;0.3;0;0" keyTimes="0;0.8;0.81;0.83;0.85;0.88;1" dur="6s" repeatCount="indefinite" />
  </rect>
)

/** Animated picture behind a place in the "Where does solar work best?" game. */
export default function PlaceArt({ id }: { id: PlaceId }) {
  const svg = useRef<SVGSVGElement>(null)
  const uid = useId()
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) svg.current?.pauseAnimations()
  }, [])

  /** Soft sunlight over a photo. */
  const glow = (x: number, y: number) => (
    <circle cx={x} cy={y} r="190" fill={`url(#${uid}glow)`}>
      <animate attributeName="opacity" values="0.4;1;0.4" dur="4s" repeatCount="indefinite" />
    </circle>
  )
  const picture = <image href={`/ui/place-${id}.webp`} width={W} height={H} />
  /** The photos zoom in and out very slowly, about the middle of the top edge. */
  const photo = (
    <g transform={`translate(${W / 2} 0)`}>
      <g>
        <g transform={`translate(${-W / 2} 0)`}>{picture}</g>
        <animateTransform attributeName="transform" type="scale" values="1;1.07;1" dur="18s" repeatCount="indefinite" />
      </g>
    </g>
  )
  const SCENES: Record<PlaceId, ReactNode> = {
    kochi: <>{photo}<Lightning /><Rain /></>,
    leh: (
      <>
        {photo}
        {glow(150, 45)}
        {[[330, 62], [372, 88], [505, 52], [470, 92], [600, 98], [930, 60]].map(([x, y], k) => (
          <path key={x} transform={`translate(${x} ${y})`} d="M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3 Z" fill="#fff">
            <animate attributeName="opacity" values="0;1;0" dur="2.4s" begin={`${-k * 0.5}s`} repeatCount="indefinite" />
          </path>
        ))}
      </>
    ),
    jaisalmer: (
      <>
        {photo}
        {glow(486, 45)}
        {[300, 335, 365].map((y, k) => (
          <path key={y} d={`M0 ${y} q60 -14 120 0 t120 0`} stroke="#ffe0a3" strokeWidth="4" fill="none" strokeLinecap="round">
            <animateTransform attributeName="transform" type="translate" values="-260 0;1040 0" dur={`${5 + k}s`} begin={`${-k * 1.7}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0.55;0" dur={`${5 + k}s`} begin={`${-k * 1.7}s`} repeatCount="indefinite" />
          </path>
        ))}
      </>
    ),
    kutch: (
      <>
        {photo}
        {glow(150, 60)}
        {[[110, 335], [240, 318], [350, 380], [680, 325], [800, 350], [930, 330]].map(([x, y], k) => (
          <circle key={x} cx={x} cy={y} r="6" fill="#fff"><animate attributeName="opacity" values="0.1;1;0.1" dur="2s" begin={`${-k * 0.35}s`} repeatCount="indefinite" /></circle>
        ))}
      </>
    ),
    chennai: (
      <>
        {photo}
        {glow(150, 40)}
        {[[180, 150], [330, 185], [470, 140], [610, 200], [760, 160], [900, 190], [540, 230]].map(([x, y], k) => (
          <path key={x} d={`M${x} ${y} h46`} stroke="#fff" strokeWidth="4" strokeLinecap="round"><animate attributeName="opacity" values="0;0.8;0" dur="2.4s" begin={`${-k * 0.45}s`} repeatCount="indefinite" /></path>
        ))}
      </>
    ),
    kolkata: <>{photo}<Lightning /><Rain n={30} /></>,
    shillong: (
      <>
        {photo}
        {[[260, 150, 330, 46, 16], [760, 190, 380, 52, 21], [480, 250, 420, 40, 26]].map(([x, y, rx, ry, d]) => (
          <ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${uid}mist)`}>
            <animateTransform attributeName="transform" type="translate" values="-130 0;130 0;-130 0" dur={`${d}s`} repeatCount="indefinite" />
          </ellipse>
        ))}
        <Rain n={12} color="#ffffff" />
      </>
    ),
  }

  return (
    <svg ref={svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMin slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <radialGradient id={`${uid}glow`}><stop offset="0" stopColor="#fffbe0" stopOpacity="0.95" /><stop offset="0.3" stopColor="#ffeaa0" stopOpacity="0.5" /><stop offset="1" stopColor="#ffd873" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${uid}mist`}><stop offset="0" stopColor="#fff" stopOpacity="0.75" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${uid}shade`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.5" stopColor="#03153a" stopOpacity="0" /><stop offset="0.68" stopColor="#03153a" stopOpacity="0.82" /><stop offset="1" stopColor="#03153a" stopOpacity="0.95" /></linearGradient>
      </defs>
      {SCENES[id]}
      <rect width={W} height={H} fill={`url(#${uid}shade)`} />
    </svg>
  )
}
