// Works back from the exit to the share a seed investor needs.
// Venture risk enters once, as a probability; the rate covers time and illiquidity only.
export function seedRound({ revenue, multiple, probability, years, rate, amount, dilution }) {
  const exitValue = revenue * multiple
  const expectedExit = exitValue * (probability / 100)
  const kept = 1 - dilution / 100
  const target = amount * Math.pow(1 + rate / 100, years)
  const share = target / (expectedExit * kept)
  const feasible = Number.isFinite(share) && share > 0 && share < 1
  const postMoney = amount / share
  return {
    exitValue,
    target,
    share,
    feasible,
    postMoney,
    preMoney: postMoney - amount,
    holdersAfter: 1 - share,
    investorAtExit: share * kept,
    holdersAtExit: (1 - share) * kept,
    // Money multiple the investor gets if the venture succeeds
    successMultiple: (share * kept * exitValue) / amount
  }
}
