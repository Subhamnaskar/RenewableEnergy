/** Rounded teaching numbers for Indian rooftop solar. Always check current local prices. */

export const UNITS_PER_KW_MONTH = 120

/**
 * PM Surya Ghar residential subsidy (as announced in 2024):
 * ₹30,000/kW for the first 2 kW, ₹18,000 for the 3rd kW, capped at ₹78,000.
 */
export function suryaGharSubsidy(kw: number) {
  const first = Math.min(kw, 2) * 30000
  const third = Math.min(Math.max(kw - 2, 0), 1) * 18000
  return Math.min(78000, Math.round(first + third))
}

export function inr(n: number) {
  return '₹' + Math.round(n).toLocaleString('en-IN')
}

export interface PaybackInput {
  kw: number
  costPerKw: number
  subsidy: number
  tariff: number
  escalation: number // tariff rise per year, e.g. 0.03
  omPerYear: number
  degradation: number // output loss per year, e.g. 0.005
  years: number
}

export function paybackTable(p: PaybackInput) {
  const capex = p.kw * p.costPerKw
  const net = capex - p.subsidy
  let cumulative = -net
  let paybackYear: number | null = null
  const rows = [{ year: 0, saving: 0, cumulative: Math.round(cumulative) }]
  for (let y = 1; y <= p.years; y++) {
    const units = p.kw * UNITS_PER_KW_MONTH * 12 * (1 - p.degradation) ** (y - 1)
    const saving = units * p.tariff * (1 + p.escalation) ** (y - 1) - p.omPerYear
    const before = cumulative
    cumulative += saving
    if (paybackYear === null && cumulative >= 0) paybackYear = y - 1 + -before / saving
    rows.push({ year: y, saving: Math.round(saving), cumulative: Math.round(cumulative) })
  }
  const firstYearSaving = rows[1]?.saving ?? 0
  return {
    capex,
    net,
    rows,
    firstYearSaving,
    simplePayback: firstYearSaving > 0 ? net / firstYearSaving : Infinity,
    paybackYear,
    lifetimeGain: cumulative,
    roi: net > 0 ? cumulative / net : 0,
  }
}

/** Levelised cost of energy, with costs and energy discounted to present value. */
export function lcoe(o: { capex: number; opexPerYear: number; fuelPerYear: number; mwhPerYear: number; years: number; rate: number }) {
  let costs = o.capex
  let energy = 0
  for (let t = 1; t <= o.years; t++) {
    const d = (1 + o.rate) ** t
    costs += (o.opexPerYear + o.fuelPerYear) / d
    energy += o.mwhPerYear / d
  }
  return energy > 0 ? costs / energy : 0
}
