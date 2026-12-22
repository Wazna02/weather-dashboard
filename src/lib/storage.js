// Browser storage can be blocked, full or hold damaged data. None of those
// should stop the app from working.

const FAVORITES_KEY = 'weather-dashboard-favorites'

export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // The setting just won't be remembered.
  }
}

/** Version 1 saved plain city names. Those are looked up when first opened. */
export function readFavorites() {
  const saved = read(FAVORITES_KEY, [])
  if (!Array.isArray(saved)) return []
  return saved
    .map((item) => (typeof item === 'string' ? { id: item, name: item, needsLookup: true } : item))
    .filter((item) => item?.id && item?.name)
}

export const writeFavorites = (favorites) =>
  write(
    FAVORITES_KEY,
    favorites.map((item) => (item.needsLookup ? item.name : item)),
  )
