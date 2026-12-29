/** Each turbine: hub centre, seconds per turn, and where its cut-out blades and hub sit in the picture. */
const TURBINES = [
  { id: 'a', cx: 883, cy: 138, turn: 9 },
  { id: 'b', cx: 1224, cy: 160.5, turn: 11 },
]

/** The energy island picture with turning wind turbines, for the sign-in page. */
export default function EnergyIsland() {
  return (
    <svg viewBox="0 0 1672 941" className="block w-full rounded-2xl" role="img" aria-label="A model island with a solar-powered home, two turning wind turbines, a transformer, power lines and a pond">
      <image href="/ui/island.webp" width="1672" height="941" />
      {TURBINES.map(({ id, cx, cy, turn }) => (
        <g key={id}>
          <g className="rotor" style={{ transformOrigin: `${cx}px ${cy}px`, animationDuration: `${turn}s` }}>
            <image href={`/ui/island-rotor-${id}.webp`} x={Math.floor(cx) - 190} y={Math.floor(cy) - 190} width="380" height="380" />
          </g>
          <image href={`/ui/island-hub-${id}.webp`} x={Math.floor(cx) - 24} y={Math.floor(cy) - 24} width="48" height="48" />
        </g>
      ))}
      {/* The pole stands in front of the right turbine. */}
      <image href="/ui/island-pole.webp" x="1050" y="250" width="164" height="100" />
    </svg>
  )
}
