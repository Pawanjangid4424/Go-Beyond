import { useEffect, useState } from 'react'
import { SavedContext } from './contextStore.js'

const SAVED_STORAGE_KEY = 'go_beyond_saved_places_v1'

export function SavedProvider({ children }) {
  const [savedSlugs, setSavedSlugs] = useState(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedSlugs))
    } catch {
      // ignore storage quota errors
    }
  }, [savedSlugs])

  function toggleSaved(slug) {
    setSavedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    )
  }

  function isSaved(slug) {
    return savedSlugs.includes(slug)
  }

  return (
    <SavedContext.Provider
      value={{ savedSlugs, toggleSaved, isSaved, savedCount: savedSlugs.length }}
    >
      {children}
    </SavedContext.Provider>
  )
}
