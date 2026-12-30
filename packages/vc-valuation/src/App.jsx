import React, { useState } from 'react'
import VCValuationTool from './components/VCValuationTool'
import SeedRoundView from './components/SeedRoundView'
import RatesView from './components/RatesView'

const tabs = [
  { key: 'company', label: 'Company Valuation' },
  { key: 'seed', label: 'Seed Round' },
  { key: 'rates', label: 'Rates & Multiples' }
]

function App() {
  const [tab, setTab] = useState(() => {
    const key = window.location.hash.slice(1)
    return tabs.some(t => t.key === key) ? key : 'company'
  })
  const [settings, setSettings] = useState({
    baseDiscountRate: 12, survivalRate: 35, yearsToEstablished: 4, terminalMultiple: 10
  })
  const update = (key, value) => setSettings(prev => ({ ...prev, [key]: value }))

  const selectTab = (key) => {
    setTab(key)
    window.history.replaceState(null, '', key === 'company' ? window.location.pathname : `#${key}`)
  }

  const openRates = (section) => {
    selectTab('rates')
    requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView())
  }

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '20px 20px 0', justifyContent: 'center', background: '#f8fafc' }}>
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={tab === key}
            onClick={() => selectTab(key)}
            style={{
              padding: '10px 18px', borderRadius: 6, cursor: 'pointer', fontSize: 14, fontWeight: 600,
              fontFamily: "'Source Sans 3', sans-serif",
              border: `1px solid ${tab === key ? '#2563eb' : '#cbd5e1'}`,
              background: tab === key ? '#2563eb' : '#ffffff',
              color: tab === key ? '#ffffff' : '#475569'
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {/* All stay mounted so switching tabs keeps the inputs */}
      <div hidden={tab !== 'company'}>
        <VCValuationTool settings={settings} update={update} onOpenSeedRound={() => selectTab('seed')} onOpenRates={openRates} />
      </div>
      <div hidden={tab !== 'seed'}><SeedRoundView /></div>
      <div hidden={tab !== 'rates'}><RatesView settings={settings} update={update} /></div>
    </>
  )
}

export default App
