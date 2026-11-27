export const STORAGE_KEYS = {
  CITIES: 'go_beyond_cities_v2',
  CATEGORIES: 'go_beyond_categories_v2',
  DESTINATIONS: 'go_beyond_destinations_v2',
  SUBMISSIONS: 'go_beyond_submissions_v2',
}

export function readLocalCollection(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback))
      return [...fallback]
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : [...fallback]
  } catch {
    return [...fallback]
  }
}

export function writeLocalCollection(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (err) {
    console.warn('Unable to persist to localStorage:', err)
  }
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}
