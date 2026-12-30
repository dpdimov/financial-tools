// All rates are decimals (0.12 = 12%).

export const annualFailure = (survival, years) => 1 - Math.pow(survival, 1 / years)

export const riskAdjustedRate = (base, failure) => (base + failure) / (1 - failure)

// The risk-adjusted rate applies until the venture is established, then the base
// rate. When that takes longer than the projection, the remaining risk is taken
// off the terminal value, which therefore always carries the full survival rate.
export function discountedValue({ cashFlows, terminalValue, base, failure = 0, years = 0 }) {
  const factor = (t, riskYears) => Math.pow(1 - failure, riskYears) / Math.pow(1 + base, t)
  const horizon = cashFlows.length
  const flows = cashFlows.reduce((sum, cf, i) => sum + cf * factor(i + 1, Math.min(i + 1, years)), 0)
  return flows + terminalValue * factor(horizon, years)
}

// Multiple of final-year EBIT, growing at g for ever and discounted at r.
export const multipleWithFinalYear = (r, g) => (1 + r) / (r - g) // counts the final year itself
export const multipleAfterFinalYear = (r, g) => (1 + g) / (r - g) // later years only: exactly 1 lower

// Long-run growth that would justify a multiple of EBIT for later years only.
export const impliedGrowth = (r, multiple) => (multiple * r - 1) / (multiple + 1)
