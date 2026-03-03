import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

type SpacingMode = 'relaxed' | 'compact'
type WidthMode = 'default' | 'wide'
type MenuKey =
  | 'employeeEntry'
  | 'employeeList'
  | 'employeeSearch'
  | 'equipmentEntry'
  | 'equipmentList'
  | 'equipmentSearch'
  | 'paymentHistory'
  | 'accessAdmin'
  | 'userAdmin'
type TopbarKey = 'ticker' | 'session' | 'rbac' | 'live'
type PriceChartKey = 'chart24h' | 'chart7d' | 'chart30d' | 'chart90d'
type LayoutConfig = {
  spacing: SpacingMode
  width: WidthMode
  menu: Record<MenuKey, boolean>
  topbar: Record<TopbarKey, boolean>
  priceCharts: Record<PriceChartKey, boolean>
}

const LAYOUT_CONFIG_KEY = 'app2.layout.config'
const LAYOUT_PRESETS_KEY = 'app2.layout.presets'
const DEFAULT_LAYOUT: LayoutConfig = {
  spacing: 'relaxed',
  width: 'default',
  menu: {
    employeeEntry: true,
    employeeList: true,
    employeeSearch: true,
    equipmentEntry: true,
    equipmentList: true,
    equipmentSearch: true,
    paymentHistory: true,
    accessAdmin: true,
    userAdmin: true,
  },
  topbar: {
    ticker: true,
    session: true,
    rbac: true,
    live: true,
  },
  priceCharts: {
    chart24h: true,
    chart7d: true,
    chart30d: false,
    chart90d: false,
  },
}
const SHOW_ALL_MENU: Record<MenuKey, boolean> = {
  employeeEntry: true,
  employeeList: true,
  employeeSearch: true,
  equipmentEntry: true,
  equipmentList: true,
  equipmentSearch: true,
  paymentHistory: true,
  accessAdmin: true,
  userAdmin: true,
}
const SHOW_ALL_TOPBAR: Record<TopbarKey, boolean> = {
  ticker: true,
  session: true,
  rbac: true,
  live: true,
}
const SHOW_ALL_PRICE_CHARTS: Record<PriceChartKey, boolean> = {
  chart24h: true,
  chart7d: true,
  chart30d: true,
  chart90d: true,
}

function cloneDefaultLayout(): LayoutConfig {
  return {
    spacing: DEFAULT_LAYOUT.spacing,
    width: DEFAULT_LAYOUT.width,
    menu: { ...DEFAULT_LAYOUT.menu },
    topbar: { ...DEFAULT_LAYOUT.topbar },
    priceCharts: { ...DEFAULT_LAYOUT.priceCharts },
  }
}

function loadLayoutConfig(): LayoutConfig {
  try {
    const raw = localStorage.getItem(LAYOUT_CONFIG_KEY)
    if (!raw) return cloneDefaultLayout()
    const parsed = JSON.parse(raw) as Partial<LayoutConfig>
    return {
      spacing: parsed.spacing === 'compact' ? 'compact' : 'relaxed',
      width: parsed.width === 'wide' ? 'wide' : 'default',
      menu: { ...DEFAULT_LAYOUT.menu, ...(parsed.menu ?? {}) },
      topbar: { ...DEFAULT_LAYOUT.topbar, ...(parsed.topbar ?? {}) },
      priceCharts: { ...DEFAULT_LAYOUT.priceCharts, ...(parsed.priceCharts ?? {}) },
    }
  } catch {
    return cloneDefaultLayout()
  }
}

function loadLayoutPresets(): Record<string, LayoutConfig> {
  try {
    const raw = localStorage.getItem(LAYOUT_PRESETS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, Partial<LayoutConfig>>
    if (!parsed || typeof parsed !== 'object') return {}
    const normalized: Record<string, LayoutConfig> = {}
    for (const [name, value] of Object.entries(parsed)) {
      normalized[name] = {
        spacing: value.spacing === 'compact' ? 'compact' : 'relaxed',
        width: value.width === 'wide' ? 'wide' : 'default',
        menu: { ...DEFAULT_LAYOUT.menu, ...(value.menu ?? {}) },
        topbar: { ...DEFAULT_LAYOUT.topbar, ...(value.topbar ?? {}) },
        priceCharts: { ...DEFAULT_LAYOUT.priceCharts, ...(value.priceCharts ?? {}) },
      }
    }
    return normalized
  } catch {
    return {}
  }
}

export function Layout() {
  const { auth, logout } = useAuth()
  const [customizeOpen, setCustomizeOpen] = useState(false)
  const [config, setConfig] = useState<LayoutConfig>(() => loadLayoutConfig())
  const [presets, setPresets] = useState<Record<string, LayoutConfig>>(() => loadLayoutPresets())
  const [activePreset, setActivePreset] = useState('')
  const tickerItems = [
    { label: 'EMP', value: 'RBAC ON' },
    { label: 'EQP', value: 'LIVE OPS' },
    { label: 'USR', value: 'SECURE' },
  ]

  useEffect(() => {
    localStorage.setItem(LAYOUT_CONFIG_KEY, JSON.stringify(config))
    window.dispatchEvent(new Event('app2-layout-updated'))
  }, [config])

  useEffect(() => {
    localStorage.setItem(LAYOUT_PRESETS_KEY, JSON.stringify(presets))
  }, [presets])

  useEffect(() => {
    if (!customizeOpen) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setCustomizeOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [customizeOpen])

  function updateSpacing(mode: SpacingMode) {
    setConfig((prev) => ({ ...prev, spacing: mode }))
  }

  function updateWidth(mode: WidthMode) {
    setConfig((prev) => ({ ...prev, width: mode }))
  }

  function toggleMenu(key: MenuKey) {
    setConfig((prev) => ({ ...prev, menu: { ...prev.menu, [key]: !prev.menu[key] } }))
  }

  function toggleTopbar(key: TopbarKey) {
    setConfig((prev) => ({ ...prev, topbar: { ...prev.topbar, [key]: !prev.topbar[key] } }))
  }

  function togglePriceChart(key: PriceChartKey) {
    setConfig((prev) => ({ ...prev, priceCharts: { ...prev.priceCharts, [key]: !prev.priceCharts[key] } }))
  }

  function resetLayout() {
    setConfig(cloneDefaultLayout())
    setActivePreset('')
  }

  function showAll() {
    setConfig((prev) => ({
      ...prev,
      menu: { ...SHOW_ALL_MENU },
      topbar: { ...SHOW_ALL_TOPBAR },
      priceCharts: { ...SHOW_ALL_PRICE_CHARTS },
    }))
  }

  function saveAsPreset() {
    const name = window.prompt('Preset name')
    const trimmed = name?.trim()
    if (!trimmed) return
    setPresets((prev) => ({
      ...prev,
          [trimmed]: {
            spacing: config.spacing,
            width: config.width,
            menu: { ...config.menu },
            topbar: { ...config.topbar },
            priceCharts: { ...config.priceCharts },
          },
        }))
    setActivePreset(trimmed)
  }

  function applyPreset(name: string) {
    const preset = presets[name]
    if (!preset) return
    setConfig({
      spacing: preset.spacing,
      width: preset.width,
      menu: { ...preset.menu },
      topbar: { ...preset.topbar },
      priceCharts: { ...preset.priceCharts },
    })
    setActivePreset(name)
  }

  function toggleClassName(active: boolean) {
    return `layout-pill${active ? ' active' : ''}`
  }

  return (
    <div className={`app-shell layout-${config.width} density-${config.spacing}`}>
      <header className="app-header">
        <div className="header-top">
          <div className="brand">
            <div className="brand-dot" />
            <h2>Field App 0</h2>
          </div>
          <div className="header-actions">
            <span className="chip">Signed in: {auth.username}</span>
            <button onClick={logout}>Logout</button>
          </div>
        </div>
        <nav className="menu-bar">
          <div className="menu-links">
            {config.menu.employeeEntry && <NavLink to="/employees/new">Employee Entry</NavLink>}
            {config.menu.employeeList && <NavLink to="/employees/list">Employee List</NavLink>}
            {config.menu.employeeSearch && <NavLink to="/employees/search">Employee Search</NavLink>}
            {config.menu.equipmentEntry && <NavLink to="/equipments/new">Equipment Entry</NavLink>}
            {config.menu.equipmentList && <NavLink to="/equipments/list">Equipment List</NavLink>}
            {config.menu.equipmentSearch && <NavLink to="/equipments/search">Equipment Search</NavLink>}
            {config.menu.paymentHistory && <NavLink to="/payments/history">Payment History</NavLink>}
            {config.menu.accessAdmin && <NavLink to="/access">Access Admin</NavLink>}
            {config.menu.userAdmin && <NavLink to="/users">User Admin</NavLink>}
          </div>
          <div className="menu-controls">
            <button className="layout-toggle" onClick={() => setCustomizeOpen(true)}>
              Layout
            </button>
          </div>
        </nav>
      </header>

      <main className="content">
        <header className="topbar">
          <div className="topbar-left">
            <span>Operations Dashboard</span>
            {config.topbar.ticker && (
              <div className="ticker-strip">
                {tickerItems.map((item) => (
                  <span key={item.label} className="ticker-item">
                    <strong>{item.label}</strong> {item.value}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="topbar-right">
            {config.topbar.session && <span className="chip">Session: {auth.username}</span>}
            {config.topbar.rbac && <span className="chip">RBAC</span>}
            {config.topbar.live && <span className="live-pill">LIVE</span>}
          </div>
        </header>
        <Outlet />
      </main>

      {customizeOpen && (
        <div className="layout-modal-overlay" onClick={() => setCustomizeOpen(false)}>
          <section className="layout-modal" onClick={(e) => e.stopPropagation()}>
            <header className="layout-modal-header">
              <h2>
                Customize Layout <span className="layout-info">i</span>
              </h2>
              <button className="layout-close" onClick={() => setCustomizeOpen(false)} aria-label="Close">
                ×
              </button>
            </header>

            <div className="layout-modal-actions">
              <div className="layout-action-group">
                <select
                  className="select-dark layout-load"
                  value={activePreset}
                  onChange={(e) => {
                    const value = e.target.value
                    setActivePreset(value)
                    if (value) applyPreset(value)
                  }}
                >
                  <option value="">Load Layout</option>
                  {Object.keys(presets).sort().map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
                <button className="layout-action-btn" onClick={saveAsPreset}>Save As</button>
              </div>

              <div className="layout-action-group">
                <button className="layout-action-btn" onClick={showAll}>Show All</button>
                <button className="layout-action-btn" onClick={resetLayout}>Reset</button>
              </div>
            </div>

            <div className="layout-divider" />

            <div className="layout-config">
              <div className="layout-config-row">
                <div className="layout-config-label">General</div>
                <div className="layout-config-values">
                  <span className="layout-caption">Spacing</span>
                  <select className="select-dark" value={config.spacing} onChange={(e) => updateSpacing(e.target.value as SpacingMode)}>
                    <option value="relaxed">Relaxed</option>
                    <option value="compact">Compact</option>
                  </select>
                  <span className="layout-caption">Width</span>
                  <select className="select-dark" value={config.width} onChange={(e) => updateWidth(e.target.value as WidthMode)}>
                    <option value="default">Default</option>
                    <option value="wide">Wide</option>
                  </select>
                </div>
              </div>

              <div className="layout-config-row">
                <div className="layout-config-label">Employees</div>
                <div className="layout-pills cols-3">
                  <button className={toggleClassName(config.menu.employeeEntry)} onClick={() => toggleMenu('employeeEntry')}>Entry</button>
                  <button className={toggleClassName(config.menu.employeeList)} onClick={() => toggleMenu('employeeList')}>List</button>
                  <button className={toggleClassName(config.menu.employeeSearch)} onClick={() => toggleMenu('employeeSearch')}>Search</button>
                </div>
              </div>

              <div className="layout-config-row">
                <div className="layout-config-label">Equipments</div>
                <div className="layout-pills cols-4">
                  <button className={toggleClassName(config.menu.equipmentEntry)} onClick={() => toggleMenu('equipmentEntry')}>Entry</button>
                  <button className={toggleClassName(config.menu.equipmentList)} onClick={() => toggleMenu('equipmentList')}>List</button>
                  <button className={toggleClassName(config.menu.equipmentSearch)} onClick={() => toggleMenu('equipmentSearch')}>Search</button>
                  <button className={toggleClassName(config.menu.paymentHistory)} onClick={() => toggleMenu('paymentHistory')}>Payments</button>
                </div>
              </div>

              <div className="layout-config-row">
                <div className="layout-config-label">Admin</div>
                <div className="layout-pills cols-2">
                  <button className={toggleClassName(config.menu.accessAdmin)} onClick={() => toggleMenu('accessAdmin')}>Access Admin</button>
                  <button className={toggleClassName(config.menu.userAdmin)} onClick={() => toggleMenu('userAdmin')}>User Admin</button>
                </div>
              </div>

              <div className="layout-config-row">
                <div className="layout-config-label">Topbar</div>
                <div className="layout-pills cols-4">
                  <button className={toggleClassName(config.topbar.ticker)} onClick={() => toggleTopbar('ticker')}>Ticker</button>
                  <button className={toggleClassName(config.topbar.session)} onClick={() => toggleTopbar('session')}>Session</button>
                  <button className={toggleClassName(config.topbar.rbac)} onClick={() => toggleTopbar('rbac')}>RBAC</button>
                  <button className={toggleClassName(config.topbar.live)} onClick={() => toggleTopbar('live')}>Live</button>
                </div>
              </div>

              <div className="layout-config-row">
                <div className="layout-config-label">Price Charts</div>
                <div className="layout-pills cols-4">
                  <button className={toggleClassName(config.priceCharts.chart24h)} onClick={() => togglePriceChart('chart24h')}>24h</button>
                  <button className={toggleClassName(config.priceCharts.chart7d)} onClick={() => togglePriceChart('chart7d')}>7d</button>
                  <button className={toggleClassName(config.priceCharts.chart30d)} onClick={() => togglePriceChart('chart30d')}>30d</button>
                  <button className={toggleClassName(config.priceCharts.chart90d)} onClick={() => togglePriceChart('chart90d')}>90d</button>
                </div>
              </div>
            </div>

            <footer className="layout-modal-footer">
              <button className="layout-close-cta" onClick={() => setCustomizeOpen(false)}>Close</button>
            </footer>
          </section>
        </div>
      )}
    </div>
  )
}
