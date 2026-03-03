export function loadPresets<T>(key: string): Record<string, T> {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}
    return parsed as Record<string, T>
  } catch {
    return {}
  }
}

export function savePresets<T>(key: string, presets: Record<string, T>) {
  localStorage.setItem(key, JSON.stringify(presets))
}

