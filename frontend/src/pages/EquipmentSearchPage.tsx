import { MouseEvent, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { Equipment } from '../types/models'
import { loadPresets, savePresets } from '../utils/presets'

type SortDirection = 'asc' | 'desc'
type SortKey = 'id' | 'assetTag' | 'name' | 'type' | 'status'
type SortRule = { key: SortKey; direction: SortDirection }
type SearchPreset = { query: string; sortRules: SortRule[]; pageSize: number }
const PRESET_KEY = 'app2.presets.equipment.search'
const DEFAULT_SORT_RULES: SortRule[] = [{ key: 'id', direction: 'asc' }]
const DEFAULT_PAGE_SIZE = 10

export function EquipmentSearchPage() {
  const [query, setQuery] = useState('')
  const [rows, setRows] = useState<Equipment[]>([])
  const [sortRules, setSortRules] = useState<SortRule[]>(DEFAULT_SORT_RULES)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [page, setPage] = useState(1)
  const [presetName, setPresetName] = useState('')
  const [presets, setPresets] = useState<Record<string, SearchPreset>>(() => loadPresets<SearchPreset>(PRESET_KEY))

  async function runSearch() {
    setRows(await api.searchEquipments(query))
    setPage(1)
  }

  function statusClass(status: string) {
    const value = status.toUpperCase()
    if (value.includes('AVAILABLE') || value.includes('ACTIVE')) return 'status-up'
    if (value.includes('RETIRED') || value.includes('FAILED') || value.includes('INACTIVE')) return 'status-down'
    return 'status-neutral'
  }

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
    setQuery('')
    setRows([])
    setSortRules(DEFAULT_SORT_RULES)
    setPageSize(DEFAULT_PAGE_SIZE)
    setPage(1)
    setPresetName('')
  }

  function saveCurrentPreset() {
    if (!presetName.trim()) return
    const updated = {
      ...presets,
      [presetName.trim()]: { query, sortRules, pageSize },
    }
    setPresets(updated)
    savePresets(PRESET_KEY, updated)
    setPresetName('')
  }

  async function applyPreset(name: string) {
    const preset = presets[name]
    if (!preset) return
    setQuery(preset.query)
    setSortRules(preset.sortRules)
    setPageSize(preset.pageSize)
    setPage(1)
    setRows(await api.searchEquipments(preset.query))
  }

  function deletePreset(name: string) {
    if (!window.confirm(`Delete preset "${name}"?`)) return
    const updated = { ...presets }
    delete updated[name]
    setPresets(updated)
    savePresets(PRESET_KEY, updated)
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
      <h1>Equipment Search</h1>
      <div className="table-toolbar">
        <div className="search-row">
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by asset tag, name, type, or status" />
          <button onClick={runSearch}>Search</button>
        </div>
        <div className="search-row">
          <input
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Preset name"
          />
          <button onClick={saveCurrentPreset}>Save Preset</button>
          <select className="select-dark" onChange={(e) => e.target.value && void applyPreset(e.target.value)} defaultValue="">
            <option value="">Apply Preset</option>
            {Object.keys(presets).sort().map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          <select className="select-dark" value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1) }}>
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
