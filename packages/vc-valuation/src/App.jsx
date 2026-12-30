import React, { useState } from 'react'
import VCValuationTool from './components/VCValuationTool'
import SeedRoundView from './components/SeedRoundView'

const tabs = [
  { key: 'company', label: 'Company Valuation' },
  { key: 'seed', label: 'Seed Round' }
]

function App() {
  const [tab, setTab] = useState(window.location.hash === '#seed' ? 'seed' : 'company')

  const selectTab = (key) => {
    setTab(key)
    window.history.replaceState(null, '', key === 'seed' ? '#seed' : window.location.pathname)
  }

  return (
    <>
      <div style={{ display: 'flex', gap: 8, padding: '20px 20px 0', justifyContent: 'center', background: '#f8fafc' }}>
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
      {/* Both stay mounted so switching tabs keeps the inputs */}
      <div hidden={tab !== 'company'}><VCValuationTool onOpenSeedRound={() => selectTab('seed')} /></div>
      <div hidden={tab !== 'seed'}><SeedRoundView /></div>
    </>
  )
}

export default App
