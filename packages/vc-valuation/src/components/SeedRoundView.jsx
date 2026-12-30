import React, { useState } from 'react'
import { seedRound } from '../seedRound'

const fields = [
  { group: 'The five-year ambition' },
  { key: 'revenue', label: 'Exit-year revenue (£k)', step: 100, hint: 'Year 5 revenue from your financial model' },
  { key: 'multiple', label: 'Exit multiple (× revenue)', step: 0.5, hint: 'What similar established companies are worth, relative to revenue' },
  { key: 'years', label: 'Years to exit', step: 1 },
  { group: 'The risk of getting there' },
  { key: 'probability', label: 'Probability of success (%)', step: 1, max: 100, hint: 'From the milestones still ahead in the Risk Visualizer' },
  { key: 'rate', label: 'Market rate (% a year)', step: 1, hint: 'Time and illiquidity only. Do not add venture risk here: the probability already covers it' },
  { group: 'The round' },
  { key: 'amount', label: 'Amount raised (£k)', step: 50 },
  { key: 'dilution', label: 'Dilution from later rounds (%)', step: 5, max: 99, hint: 'How much later investors will reduce everyone’s share before exit' }
]

const money = (k) => {
  const a = Math.abs(k)
  return a >= 1000 ? `£${(k / 1000).toFixed(a >= 100000 ? 0 : 2)}m` : `£${k.toFixed(0)}k`
}
const pct = (v) => `${(v * 100).toFixed(1)}%`

const SeedRoundView = () => {
  const [inputs, setInputs] = useState({
    revenue: '10000', multiple: '3', years: '5', probability: '25', rate: '12', amount: '750', dilution: '40'
  })

  const values = Object.fromEntries(Object.entries(inputs).map(([k, v]) => [k, Number(v)]))
  const valid = Object.entries(inputs).every(([k, v]) => v !== '' && Number.isFinite(values[k]) && values[k] >= 0) &&
    ['revenue', 'multiple', 'probability', 'amount'].every(k => values[k] > 0) &&
    values.probability <= 100 && values.dilution < 100
  const r = seedRound(values)
  const steps = [-10, -5, 0, 5, 10].map(d => values.probability + d).filter(p => p > 0 && p <= 100)

  return (
    <div className="seed">
      <style>{`
        .seed { background: #f8fafc; color: #1e293b; font-family: 'Source Sans 3', sans-serif; padding: 32px 20px 48px; min-height: 100vh; }
        .seed-inner { max-width: 1040px; margin: 0 auto; }
        .seed h1 { font-family: 'Crimson Pro', Georgia, serif; font-size: 32px; margin: 0 0 6px; }
        .seed h2 { font-size: 16px; margin: 20px 0 10px; }
        .seed p { line-height: 1.6; margin: 0 0 12px; color: #475569; }
        .seed-grid { display: grid; grid-template-columns: 340px 1fr; gap: 24px; margin-top: 20px; align-items: start; }
        .seed-panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 4px 20px 20px; }
        .seed-field { display: block; margin-bottom: 14px; font-size: 14px; }
        .seed-field input { display: block; width: 100%; box-sizing: border-box; margin-top: 4px; padding: 8px 10px; font-size: 15px; border: 1px solid #cbd5e1; border-radius: 6px; }
        .seed-field small { display: block; margin-top: 3px; color: #64748b; font-size: 12.5px; line-height: 1.4; }
        .seed-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 16px; }
        .seed-card { background: #f1f5f9; border-radius: 8px; padding: 14px; }
        .seed-card strong { display: block; font-size: 24px; color: #2563eb; }
        .seed-card span { font-size: 13px; color: #475569; }
        .seed table { width: 100%; border-collapse: collapse; font-size: 14px; }
        .seed th, .seed td { text-align: right; padding: 7px 8px; border-bottom: 1px solid #e2e8f0; }
        .seed th:first-child, .seed td:first-child { text-align: left; }
        .seed-current { background: #eff6ff; font-weight: 600; }
        .seed-note { background: #fffbeb; border: 1px solid #fcd34d; border-radius: 8px; padding: 12px 14px; margin-top: 16px; font-size: 14px; line-height: 1.5; }
        @media (max-width: 800px) { .seed-grid { grid-template-columns: 1fr; } }
        @media (max-width: 480px) { .seed-cards { grid-template-columns: 1fr; } }
      `}</style>
      <div className="seed-inner">
        <h1>Price a Seed Round</h1>
        <p>Work back from where the venture could be to the share an investor needs today. Use this when there is little or no revenue yet.</p>

        <div className="seed-grid">
          <div className="seed-panel">
            {fields.map(f => f.group ? <h2 key={f.group}>{f.group}</h2> : (
              <label key={f.key} className="seed-field">
                {f.label}
                <input
                  type="number" min={0} max={f.max} step={f.step} value={inputs[f.key]}
                  onChange={e => setInputs(p => ({ ...p, [f.key]: e.target.value }))}
                />
                {f.hint && <small>{f.hint}</small>}
              </label>
            ))}
          </div>

          <div className="seed-panel" aria-live="polite">
            {!valid ? (
              <div className="seed-note">Fill in every box. Revenue, multiple, probability and amount must be above zero. Probability can be up to 100%, and dilution must be below 100%.</div>
            ) : !r.feasible ? (
              <div className="seed-note">
                <strong>No price works.</strong> Even owning the whole company would not give the investor the return they need.
                Raise less, retire more risk first, or revisit the ambition.
              </div>
            ) : (
              <>
                <div className="seed-cards">
                  <div className="seed-card"><strong>{pct(r.share)}</strong><span>Share the investor needs</span></div>
                  <div className="seed-card"><strong>{money(r.preMoney)}</strong><span>Pre-money valuation</span></div>
                  <div className="seed-card"><strong>{money(r.postMoney)}</strong><span>Post-money valuation</span></div>
                </div>
                {r.share > 0.4 && (
                  <div className="seed-note">
                    The investor would need {pct(r.share)} at seed. That leaves the founders little room for later rounds.
                  </div>
                )}

                <h2>How it works</h2>
                <table><tbody>
                  <tr><td>Exit value if the venture succeeds</td><td>{money(r.exitValue)}</td></tr>
                  <tr><td>What the investment must be worth by then, on average</td><td>{money(r.target)}</td></tr>
                  <tr><td>Multiple of their money if it succeeds</td><td>{r.successMultiple.toFixed(1)}×</td></tr>
                </tbody></table>

                <h2>Who owns what</h2>
                <table>
                  <thead><tr><th></th><th>After this round</th><th>At exit</th></tr></thead>
                  <tbody>
                    <tr><td>Seed investor</td><td>{pct(r.share)}</td><td>{pct(r.investorAtExit)}</td></tr>
                    <tr><td>Founders and existing holders</td><td>{pct(r.holdersAfter)}</td><td>{pct(r.holdersAtExit)}</td></tr>
                    <tr><td>Later investors</td><td>–</td><td>{pct(values.dilution / 100)}</td></tr>
                  </tbody>
                </table>

                <h2>What retiring risk is worth</h2>
                <table>
                  <thead><tr><th>Probability of success</th><th>Investor share</th><th>Pre-money</th></tr></thead>
                  <tbody>
                    {steps.map(p => {
                      const s = seedRound({ ...values, probability: p })
                      return (
                        <tr key={p} className={p === values.probability ? 'seed-current' : undefined}>
                          <td>{p}%</td>
                          <td>{s.feasible ? pct(s.share) : 'No price works'}</td>
                          <td>{s.feasible ? money(s.preMoney) : '–'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SeedRoundView
