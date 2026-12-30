import React, { useState } from 'react'
import {
  annualFailure, riskAdjustedRate, multipleWithFinalYear, multipleAfterFinalYear, impliedGrowth
} from '../valuation'

const pct = (v, d = 1) => `${(v * 100).toFixed(d)}%`
const times = (v) => `${v.toFixed(1)}x`

// Green (low) through amber to red (high)
const shade = (v, min, max) => {
  const t = max > min ? (v - min) / (max - min) : 0.5
  const stops = [[42, 157, 92], [200, 132, 42], [212, 74, 90]]
  const [a, b] = t < 0.5 ? [stops[0], stops[1]] : [stops[1], stops[2]]
  const k = t < 0.5 ? t * 2 : t * 2 - 1
  return `rgba(${a.map((c, i) => Math.round(c + (b[i] - c) * k)).join(',')},0.18)`
}

const Slider = ({ label, value, display, min, max, step, onChange }) => (
  <label className="rates-slider">
    <span>{label}</span><strong>{display}</strong>
    <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} />
  </label>
)

const Grid = ({ caption, corner, rows, cols, cell, format, currentRow, currentCol, colLabel }) => {
  const values = rows.map(r => cols.map(c => cell(r, c)))
  const known = values.flat().filter(v => v !== null)
  const min = Math.min(...known), max = Math.max(...known)
  return (
    <div className="rates-scroll">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr><th scope="col">{corner}</th>{cols.map(c => <th key={c} scope="col">{colLabel(c)}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r}>
              <th scope="row">{r}%</th>
              {cols.map((c, j) => {
                const v = values[i][j]
                const current = r === currentRow && c === currentCol
                return (
                  <td key={c} className={current ? 'rates-current' : undefined}
                    aria-label={current && v !== null ? `${format(v)}, your settings` : undefined}
                    style={{ background: v === null ? '#f1f5f9' : shade(v, min, max) }}>
                    {v === null ? '–' : format(v)}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const growthCols = Array.from({ length: 13 }, (_, i) => i / 2)

const RatesView = ({ settings, update }) => {
  const { baseDiscountRate, survivalRate, yearsToEstablished, terminalMultiple } = settings
  const [growth, setGrowth] = useState(3)
  const [margin, setMargin] = useState(20)
  const [show, setShow] = useState('ebit')

  const r = baseDiscountRate / 100, g = growth / 100, m = margin / 100
  const later = multipleAfterFinalYear(r, g)
  const neededGrowth = impliedGrowth(r, terminalMultiple / m)
  const f = annualFailure(survivalRate / 100, yearsToEstablished)
  const rAdj = riskAdjustedRate(r, f)

  const rows = Array.from({ length: 9 }, (_, i) => baseDiscountRate - 4 + i)
  const failureCols = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(k => f + k * 0.03).filter(v => v >= 0 && v < 0.95)

  return (
    <div className="rates">
      <style>{`
        .rates { background: #f8fafc; color: #1e293b; font-family: 'Source Sans 3', sans-serif; padding: 32px 20px 48px; min-height: 100vh; }
        .rates-inner { max-width: 1040px; margin: 0 auto; }
        .rates h1 { font-family: 'Crimson Pro', Georgia, serif; font-size: 32px; margin: 0 0 6px; }
        .rates h2 { font-size: 20px; margin: 0 0 6px; }
        .rates p { line-height: 1.6; margin: 0 0 12px; color: #475569; }
        .rates section { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 20px; margin-top: 20px; scroll-margin-top: 90px; }
        .rates-formula { background: #f1f5f9; border-radius: 6px; padding: 10px 14px; margin-bottom: 14px; font-size: 15px; }
        .rates-sliders { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px 24px; margin-bottom: 14px; }
        .rates-slider { display: grid; grid-template-columns: 1fr auto; font-size: 14px; color: #475569; }
        .rates-slider strong { color: #2563eb; }
        .rates-slider input { grid-column: 1 / -1; width: 100%; margin: 8px 0; }
        .rates-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 14px; }
        .rates-card { background: #f1f5f9; border-radius: 8px; padding: 14px; font-size: 13px; color: #475569; }
        .rates-card strong { display: block; font-size: 24px; color: #2563eb; }
        .rates-note { background: #fffbeb; border: 1px solid #fcd34d; border-radius: 8px; padding: 12px 14px; margin-bottom: 14px; font-size: 14px; line-height: 1.5; }
        .rates-toggle { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
        .rates-toggle button { padding: 7px 12px; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff; color: #475569; font: inherit; font-size: 13px; cursor: pointer; }
        .rates-toggle button[aria-pressed=true] { border-color: #2563eb; color: #2563eb; font-weight: 600; }
        .rates-scroll { overflow-x: auto; }
        .rates table { width: 100%; min-width: 640px; border-collapse: collapse; font-size: 13px; font-variant-numeric: tabular-nums; }
        .rates caption { text-align: left; color: #475569; padding-bottom: 8px; }
        .rates th, .rates td { padding: 7px 6px; text-align: center; border: 1px solid #fff; }
        .rates th { color: #475569; font-weight: 600; }
        .rates .rates-current { outline: 2px solid #1e293b; outline-offset: -2px; font-weight: 700; }
        @media (max-width: 700px) { .rates-sliders, .rates-cards { grid-template-columns: 1fr; } }
      `}</style>
      <div className="rates-inner">
        <h1>Rates &amp; Multiples</h1>
        <p>Where two numbers in the company valuation come from. The base rate, survival rate and years here are the same settings as on the Company Valuation tab, so changing one changes both.</p>

        <section id="multiple">
          <h2>Terminal multiple</h2>
          <p>Profit (EBIT) in Year 5 grows at <em>g</em> for ever and is discounted at <em>r</em>, the rate for an established company. Adding it all up gives a multiple of Year 5 profit.</p>
          <div className="rates-formula">Multiple including Year 5 = (1 + r) / (r − g)</div>
          <div className="rates-sliders">
            <Slider label="Base discount rate (r)" value={baseDiscountRate} display={`${baseDiscountRate}%`} min={8} max={30} step={1} onChange={v => update('baseDiscountRate', v)} />
            <Slider label="Long-run growth (g)" value={growth} display={`${growth}%`} min={0} max={6} step={0.5} onChange={setGrowth} />
            <Slider label="EBIT margin once established" value={margin} display={`${margin}%`} min={5} max={50} step={1} onChange={setMargin} />
          </div>
          <div className="rates-cards">
            <div className="rates-card"><strong>{times(multipleWithFinalYear(r, g))}</strong>EBIT, including Year 5</div>
            <div className="rates-card"><strong>{times(later)}</strong>EBIT, Years 6 onwards</div>
            <div className="rates-card"><strong>{times(later * m)}</strong>revenue, Years 6 onwards</div>
          </div>
          <p>The company valuation already counts Year 5 cash separately and uses a multiple of revenue. So the figure to compare with your terminal multiple is the last one: Years 6 onwards, times the EBIT margin.</p>
          <div className="rates-note">
            <strong>Your terminal multiple is {terminalMultiple}x revenue.</strong> At a {margin}% margin that is {times(terminalMultiple / m)} EBIT,
            which needs profit to grow {pct(neededGrowth)} a year for ever{neededGrowth > 0.04 ? ', faster than most economies grow' : ''}.
            {later * m < terminalMultiple && ' A buyer paying that expects higher margins, or several more years of fast growth after Year 5.'}
          </div>
          <div className="rates-toggle">
            <button type="button" aria-pressed={show === 'ebit'} onClick={() => setShow('ebit')}>EBIT, including Year 5</button>
            <button type="button" aria-pressed={show === 'revenue'} onClick={() => setShow('revenue')}>Revenue, Years 6 onwards</button>
          </div>
          <Grid
            caption={`${show === 'ebit' ? 'Multiple of Year 5 EBIT, including Year 5' : `Multiple of Year 5 revenue for Years 6 onwards, at a ${margin}% margin`}. Your settings are outlined.`}
            corner="r \ g" rows={rows} cols={growthCols} colLabel={c => `${c}%`}
            cell={(a, b) => a <= b ? null : show === 'ebit' ? multipleWithFinalYear(a / 100, b / 100) : multipleAfterFinalYear(a / 100, b / 100) * m}
            format={times} currentRow={baseDiscountRate} currentCol={growth}
          />
          <p style={{ marginTop: 12 }}>This treats EBIT as cash. Tax and reinvestment would lower the multiple.</p>
        </section>

        <section id="risk">
          <h2>Risk-adjusted rate</h2>
          <p>If a venture has a chance <em>f</em> of failing each year, every future amount is worth less, because it may never arrive. The risk-adjusted rate builds that in. Use it until the venture is established, then return to the base rate.</p>
          <div className="rates-formula">Risk-adjusted rate = (r + f) / (1 − f)</div>
          <div className="rates-sliders">
            <Slider label="Base discount rate (r)" value={baseDiscountRate} display={`${baseDiscountRate}%`} min={8} max={30} step={1} onChange={v => update('baseDiscountRate', v)} />
            <Slider label="Survival rate" value={survivalRate} display={`${survivalRate}%`} min={5} max={90} step={5} onChange={v => update('survivalRate', v)} />
            <Slider label="Years to established" value={yearsToEstablished} display={yearsToEstablished} min={2} max={8} step={1} onChange={v => update('yearsToEstablished', v)} />
          </div>
          <div className="rates-cards">
            <div className="rates-card"><strong>{pct(f)}</strong>Chance of failing each year (f)</div>
            <div className="rates-card"><strong>{pct(rAdj)}</strong>Rate for Years 1–{yearsToEstablished}</div>
            <div className="rates-card"><strong>{baseDiscountRate}%</strong>Rate from Year {yearsToEstablished + 1}</div>
          </div>
          <Grid
            caption="Risk-adjusted rate. Your settings are outlined."
            corner="r \ f" rows={rows} cols={failureCols} colLabel={c => pct(c)}
            cell={(a, b) => riskAdjustedRate(a / 100, b)}
            format={v => pct(v)} currentRow={baseDiscountRate} currentCol={f}
          />
        </section>
      </div>
    </div>
  )
}

export default RatesView
