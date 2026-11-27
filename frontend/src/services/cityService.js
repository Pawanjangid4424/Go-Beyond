import { supabase, isSupabaseConfigured } from '../lib/supabaseClient.js'
import { INITIAL_CITIES } from '../data/mockData.js'
import {
  readLocalCollection,
  writeLocalCollection,
  STORAGE_KEYS,
  slugify,
} from './localStore.js'

export function normalizeCity(row) {
  if (!row) return null
  const imageUrl = row.image_url || row.hero_image || '/images/hero-beyond.jpg'
  const lat = Number(row.latitude ?? row.lat ?? 26.9124)
  const lng = Number(row.longitude ?? row.lng ?? 75.7873)

  return {
    ...row,
    country: row.country || 'India',
    tagline: row.tagline || '',
    image_url: imageUrl,
    hero_image: imageUrl,
    latitude: lat,
    longitude: lng,
    lat,
    lng,
    best_season: row.best_season || 'October – March',
    featured: row.featured ?? true,
  }
}

export const cityService = {
  async getCities() {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('cities')
        .select('*')
        .order('name', { ascending: true })
      if (error) throw new Error(error.message)
      return (data || []).map(normalizeCity)
    }
    return readLocalCollection(STORAGE_KEYS.CITIES, INITIAL_CITIES).map(normalizeCity)
  },

  async getCityBySlug(slug) {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('cities')
        .select('*')
        .eq('slug', slug)
        .maybeSingle()
      if (error) throw new Error(error.message)
      return normalizeCity(data)
    }
    const cities = await this.getCities()
    return cities.find((c) => c.slug === slug) || null
  },

  async createCity(payload) {
    const name = String(payload.name || '').trim()
    const state = String(payload.state || '').trim()
    const description = String(payload.description || '').trim()
    if (!name || !state || !description) {
      throw new Error('City name, state, and description are required.')
    }

    const finalSlug = slugify(payload.slug || name)
    const lat = Number(payload.latitude ?? payload.lat) || 26.9124
    const lng = Number(payload.longitude ?? payload.lng) || 75.7873
    const imageUrl = String(payload.image_url || '').trim() || '/images/hero-beyond.jpg'

    const dbPayload = {
      name,
      slug: finalSlug,
      state,
      country: String(payload.country || 'India').trim() || 'India',
      tagline: String(payload.tagline || '').trim(),
      description,
      image_url: imageUrl,
      latitude: lat,
      longitude: lng,
      best_season: String(payload.best_season || 'October – March').trim(),
      featured: payload.featured ?? true,
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('cities')
        .insert([dbPayload])
        .select()
        .single()
      if (error) throw new Error(error.message)
      return normalizeCity(data)
    }

    const current = readLocalCollection(STORAGE_KEYS.CITIES, INITIAL_CITIES)
    if (current.some((c) => c.slug === finalSlug)) {
      throw new Error(`A city with slug "${finalSlug}" already exists.`)
    }
    const record = normalizeCity({
      ...dbPayload,
      id: `city-${Date.now()}`,
      created_at: new Date().toISOString(),
    })
    writeLocalCollection(STORAGE_KEYS.CITIES, [...current, record])
    return record
  },

  async updateCity(id, updates) {
    const dbUpdates = {}
    if (updates.name !== undefined) dbUpdates.name = String(updates.name).trim()
    if (updates.state !== undefined) dbUpdates.state = String(updates.state).trim()
    if (updates.country !== undefined) dbUpdates.country = String(updates.country).trim()
    if (updates.tagline !== undefined) dbUpdates.tagline = String(updates.tagline).trim()
    if (updates.description !== undefined) dbUpdates.description = String(updates.description).trim()
    if (updates.image_url !== undefined && String(updates.image_url).trim()) {
      dbUpdates.image_url = String(updates.image_url).trim()
    }
    if (updates.latitude !== undefined || updates.lat !== undefined) {
      dbUpdates.latitude = Number(updates.latitude ?? updates.lat)
    }
    if (updates.longitude !== undefined || updates.lng !== undefined) {
      dbUpdates.longitude = Number(updates.longitude ?? updates.lng)
    }
    if (updates.best_season !== undefined) dbUpdates.best_season = String(updates.best_season).trim()
    if (updates.featured !== undefined) dbUpdates.featured = Boolean(updates.featured)

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('cities')
        .update(dbUpdates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw new Error(error.message)
      return normalizeCity(data)
    }

    const current = readLocalCollection(STORAGE_KEYS.CITIES, INITIAL_CITIES)
    let updatedItem = null
    const next = current.map((item) => {
      if (item.id === id) {
        updatedItem = normalizeCity({ ...item, ...dbUpdates })
        return updatedItem
      }
      return item
    })
    if (!updatedItem) throw new Error('City not found.')
    writeLocalCollection(STORAGE_KEYS.CITIES, next)
    return updatedItem
  },

  async deleteCity(id) {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('cities').delete().eq('id', id)
      if (error) {
        if (error.code === '23503') {
          throw new Error(
            'Cannot delete this city while destinations are assigned to it. Reassign or delete its destinations first.'
          )
        }
        throw new Error(error.message)
      }
      return true
    }

    const destinations = readLocalCollection(STORAGE_KEYS.DESTINATIONS, [])
    const cities = readLocalCollection(STORAGE_KEYS.CITIES, INITIAL_CITIES)
    const target = cities.find((c) => c.id === id)
    if (
      target &&
      destinations.some((d) => d.city_id === id || d.city_slug === target.slug)
    ) {
      throw new Error(
        'Cannot delete this city while destinations are assigned to it. Reassign or delete its destinations first.'
      )
    }

    writeLocalCollection(
      STORAGE_KEYS.CITIES,
      cities.filter((c) => c.id !== id)
    )
    return true
  },
}
