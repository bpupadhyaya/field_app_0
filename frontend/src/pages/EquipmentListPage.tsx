import { MouseEvent, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { Equipment, EquipmentPricePoint, EquipmentPriceSeries } from '../types/models'
import { loadPresets, savePresets } from '../utils/presets'

type SortDirection = 'asc' | 'desc'
type SortKey = 'id' | 'assetTag' | 'name' | 'type' | 'status' | 'assignedEmployeeId' | 'currentPriceCents'
type SortRule = { key: SortKey; direction: SortDirection }
type PagePreset = { sortRules: SortRule[]; pageSize: number }
type RangeKey = '24H' | '7D' | '30D' | '90D'
type LayoutChartConfig = { chart24h?: boolean; chart7d?: boolean; chart30d?: boolean; chart90d?: boolean }

const PRESET_KEY = 'app2.presets.equipment.list'
const LAYOUT_CONFIG_KEY = 'app2.layout.config'
const DEFAULT_SORT_RULES: SortRule[] = [{ key: 'id', direction: 'asc' }]
const DEFAULT_PAGE_SIZE = 10
const CHART_LABEL: Record<RangeKey, string> = {
  '24H': '24h Chart',
  '7D': '7d Chart',
  '30D': '30d Chart',
  '90D': '90d Chart',
}

function formatMoney(cents: number | undefined) {
  const amount = (cents ?? 0) / 100
  return `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function selectedRangesFromLayout(): RangeKey[] {
  try {
    const raw = localStorage.getItem(LAYOUT_CONFIG_KEY)
    if (!raw) return ['24H', '7D']
    const parsed = JSON.parse(raw) as { priceCharts?: LayoutChartConfig }
    const cfg = parsed?.priceCharts ?? {}
    const out: RangeKey[] = []
    if (cfg.chart24h) out.push('24H')
    if (cfg.chart7d) out.push('7D')
    if (cfg.chart30d) out.push('30D')
    if (cfg.chart90d) out.push('90D')
    return out.length ? out : ['7D']
  } catch {
    return ['24H', '7D']
  }
}

function toSeriesMap(series: EquipmentPriceSeries[]): Record<number, EquipmentPricePoint[]> {
  return series.reduce<Record<number, EquipmentPricePoint[]>>((acc, row) => {
    acc[row.equipmentId] = row.points
    return acc
  }, {})
}

function Sparkline({ points }: { points: EquipmentPricePoint[] }) {
  if (!points || points.length === 0) return <span className="muted-text">-</span>

  const width = 110
  const height = 34
  const values = points.map((p) => p.priceCents)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = Math.max(1, max - min)

  const path = points
    .map((p, i) => {
      const x = (i / Math.max(1, points.length - 1)) * width
      const y = height - ((p.priceCents - min) / span) * height
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`
    })
    .join(' ')

  const trendUp = values[values.length - 1] >= values[0]

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="sparkline">
      <path d={path} fill="none" stroke={trendUp ? '#28e59a' : '#ff6b7a'} strokeWidth="2" />
    </svg>
  )
}

export function EquipmentListPage() {
  const [rows, setRows] = useState<Equipment[]>([])
  const [sortRules, setSortRules] = useState<SortRule[]>(DEFAULT_SORT_RULES)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [page, setPage] = useState(1)
  const [presetName, setPresetName] = useState('')
  const [presets, setPresets] = useState<Record<string, PagePreset>>(() => loadPresets<PagePreset>(PRESET_KEY))
  const [selectedRanges, setSelectedRanges] = useState<RangeKey[]>(() => selectedRangesFromLayout())
  const [priceSeriesByRange, setPriceSeriesByRange] = useState<Record<RangeKey, Record<number, EquipmentPricePoint[]>>>({
    '24H': {},
    '7D': {},
    '30D': {},
    '90D': {},
  })
  const [canEditPrice, setCanEditPrice] = useState(false)

  function statusClass(status: string) {
    const value = status.toUpperCase()
    if (value.includes('AVAILABLE') || value.includes('ACTIVE')) return 'status-up'
    if (value.includes('RETIRED') || value.includes('FAILED') || value.includes('INACTIVE')) return 'status-down'
    return 'status-neutral'
  }

  async function refreshRows() {
    const data = await api.listEquipments()
    setRows(data)
  }

  useEffect(() => {
    async function init() {
      await refreshRows()
      const capabilities = await api.getEquipmentPriceCapabilities()
      setCanEditPrice(capabilities.canEditPrice)
    }
    init().catch(() => undefined)
  }, [])

  useEffect(() => {
    function onLayoutUpdate() {
      setSelectedRanges(selectedRangesFromLayout())
    }
    window.addEventListener('app2-layout-updated', onLayoutUpdate)
    return () => window.removeEventListener('app2-layout-updated', onLayoutUpdate)
  }, [])

  useEffect(() => {
    async function loadSeries() {
      if (!rows.length) return
      const next: Record<RangeKey, Record<number, EquipmentPricePoint[]>> = {
        '24H': {},
        '7D': {},
        '30D': {},
        '90D': {},
      }
      const pairs = await Promise.all(
        selectedRanges.map(async (range) => {
          const data = await api.getEquipmentPriceSeries(range)
          return [range, toSeriesMap(data)] as const
        })
      )
      for (const [range, map] of pairs) next[range] = map
      setPriceSeriesByRange(next)
    }
    loadSeries().catch(() => undefined)
  }, [rows, selectedRanges])

  function onSort(nextKey: SortKey, event: MouseEvent<HTMLButtonElement>) {
    const append = event.shiftKey
    setSortRules((prev) => {
      const existing = prev.find((r) => r.key === nextKey)
      if (!append) {
        if (existing && prev.length === 1) {
          return [{ key: nextKey, direction: existing.direction === 'asc' ? 'desc' : 'asc' }]
        }
        return [{ key: nextKey, direction: existing ? (existing.direction === 'asc' ? 'desc' : 'asc') : 'asc' }]
      }
      if (existing) {
        return prev.map((r) =>
          r.key === nextKey ? { ...r, direction: r.direction === 'asc' ? 'desc' : 'asc' } : r
        )
      }
      return [...prev, { key: nextKey, direction: 'asc' }]
    })
    setPage(1)
  }

  function clearSort() {
    setSortRules(DEFAULT_SORT_RULES)
    setPage(1)
  }

  function resetView() {
    setSortRules(DEFAULT_SORT_RULES)
    setPageSize(DEFAULT_PAGE_SIZE)
    setPage(1)
    setPresetName('')
  }

  function saveCurrentPreset() {
    if (!presetName.trim()) return
    const updated = {
      ...presets,
      [presetName.trim()]: { sortRules, pageSize },
    }
    setPresets(updated)
    savePresets(PRESET_KEY, updated)
    setPresetName('')
  }

  function applyPreset(name: string) {
    const preset = presets[name]
    if (!preset) return
    setSortRules(preset.sortRules)
    setPageSize(preset.pageSize)
    setPage(1)
  }

  function deletePreset(name: string) {
    if (!window.confirm(`Delete preset "${name}"?`)) return
    const updated = { ...presets }
    delete updated[name]
    setPresets(updated)
    savePresets(PRESET_KEY, updated)
  }

  async function updatePrice(row: Equipment) {
    if (!canEditPrice) return
    const current = (row.currentPriceCents / 100).toFixed(2)
    const input = window.prompt(`Set new price for ${row.name} (USD):`, current)
    if (!input) return
    const parsed = Number(input)
    if (!Number.isFinite(parsed) || parsed <= 0) {
      window.alert('Invalid price value')
      return
    }
    const cents = Math.round(parsed * 100)
    try {
      await api.updateEquipmentPrice(row.id, cents)
      await refreshRows()
    } catch (e) {
      window.alert(e instanceof Error ? e.message : 'Failed to update price')
    }
  }

  function sortValue(row: Equipment, key: SortKey): string | number {
    switch (key) {
      case 'id':
        return row.id
      case 'assetTag':
        return row.assetTag.toLowerCase()
      case 'name':
        return row.name.toLowerCase()
      case 'type':
        return row.type.toLowerCase()
      case 'status':
        return row.status.toLowerCase()
      case 'assignedEmployeeId':
        return row.assignedEmployeeId ?? -1
      case 'currentPriceCents':
        return row.currentPriceCents
      default:
        return ''
    }
  }

  const sortedRows = useMemo(() => {
    const copy = [...rows]
    copy.sort((a, b) => {
      for (const rule of sortRules) {
        const av = sortValue(a, rule.key)
        const bv = sortValue(b, rule.key)
        if (av < bv) return rule.direction === 'asc' ? -1 : 1
        if (av > bv) return rule.direction === 'asc' ? 1 : -1
      }
      return 0
    })
    return copy
  }, [rows, sortRules])

  function sortIndicator(key: SortKey) {
    const idx = sortRules.findIndex((r) => r.key === key)
    if (idx === -1) return '⇅'
    const arrow = sortRules[idx].direction === 'asc' ? '↑' : '↓'
    return sortRules.length > 1 ? `${arrow}${idx + 1}` : arrow
  }

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = sortedRows.slice((safePage - 1) * pageSize, safePage * pageSize)

  return (
    <section>
      <h1>Equipment List</h1>
      <div className="table-toolbar">
        <div className="search-row">
          <input
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Preset name"
          />
          <button onClick={saveCurrentPreset}>Save Preset</button>
          <select className="select-dark" onChange={(e) => e.target.value && applyPreset(e.target.value)} defaultValue="">
            <option value="">Apply Preset</option>
            {Object.keys(presets).sort().map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          <select className="select-dark" value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1) }}>
            <option value={5}>5 rows</option>
            <option value={10}>10 rows</option>
            <option value={25}>25 rows</option>
            <option value={50}>50 rows</option>
          </select>
          <button className="btn-ghost" onClick={clearSort}>Clear Sort</button>
          <button className="btn-ghost" onClick={resetView}>Reset View</button>
        </div>
        <div className="preset-pills">
          {Object.keys(presets).sort().map((name) => (
            <button key={name} className="btn-ghost" onClick={() => deletePreset(name)}>Delete {name}</button>
          ))}
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th><button className="th-sort" onClick={(e) => onSort('id', e)}>ID {sortIndicator('id')}</button></th>
            <th><button className="th-sort" onClick={(e) => onSort('assetTag', e)}>Asset Tag {sortIndicator('assetTag')}</button></th>
            <th><button className="th-sort" onClick={(e) => onSort('name', e)}>Name {sortIndicator('name')}</button></th>
            <th><button className="th-sort" onClick={(e) => onSort('type', e)}>Type {sortIndicator('type')}</button></th>
            <th><button className="th-sort" onClick={(e) => onSort('status', e)}>Status {sortIndicator('status')}</button></th>
            <th><button className="th-sort" onClick={(e) => onSort('assignedEmployeeId', e)}>Assigned Employee {sortIndicator('assignedEmployeeId')}</button></th>
            <th><button className="th-sort" onClick={(e) => onSort('currentPriceCents', e)}>Current Price {sortIndicator('currentPriceCents')}</button></th>
            {selectedRanges.map((range) => (
              <th key={range}>{CHART_LABEL[range]}</th>
            ))}
            {canEditPrice && <th>Update Price</th>}
            <th>Buy</th>
          </tr>
        </thead>
        <tbody>
          {pageRows.map(r => (
            <tr key={r.id}>
              <td className="num">{r.id}</td>
              <td>{r.assetTag}</td>
              <td>{r.name}</td>
              <td>{r.type}</td>
              <td><span className={`status-pill ${statusClass(r.status)}`}>{r.status}</span></td>
              <td className="num">{r.assignedEmployeeId ?? '-'}</td>
              <td className="num">{formatMoney(r.currentPriceCents)}</td>
              {selectedRanges.map((range) => (
                <td key={`${r.id}-${range}`}>
                  <Sparkline points={priceSeriesByRange[range][r.id] ?? []} />
                </td>
              ))}
              {canEditPrice && (
                <td>
                  <button className="btn-ghost" onClick={() => void updatePrice(r)}>Set Price</button>
                </td>
              )}
              <td>
                <Link className="buy-link" to={`/equipments/${r.id}/buy`}>
                  Buy
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pagination">
        <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={safePage <= 1}>Prev</button>
        <span>Page {safePage} / {totalPages}</span>
        <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={safePage >= totalPages}>Next</button>
      </div>
    </section>
  )
}
