/** Simple teaching model of a sunny day for a 3 kW rooftop system. */

export const SYSTEM_KW = 3

/** Sun direction for an hour of the day: rises in the east (+x), high in the south (+z) at noon. */
export function sunPosition(hour: number): [number, number, number] {
  const a = ((hour - 6) / 12) * Math.PI
  return [Math.cos(a) * 30, Math.sin(a) * 26, 14]
}

/** 0 at night, 1 with the sun overhead. */
export function sunHeight(hour: number) {
  return Math.max(0, Math.sin(((hour - 6) / 12) * Math.PI))
}

export function solarOutput(hour: number, cloudy: boolean) {
  return SYSTEM_KW * sunHeight(hour) ** 1.3 * (cloudy ? 0.3 : 1) * 0.85
}

/** Typical home use: low at night, a morning bump, and a big evening peak. */
export function homeDemand(hour: number) {
  const morning = Math.exp(-((hour - 8) ** 2) / 2) * 0.7
  const evening = Math.exp(-((hour - 20) ** 2) / 3) * 1.4
  return 0.35 + morning + evening
}

export function formatHour(hour: number) {
  const h = Math.floor(hour)
  const m = Math.round((hour - h) * 60)
  const suffix = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}
