import { supabase, isSupabaseConfigured } from '../lib/supabaseClient.js'
import { INITIAL_DESTINATIONS, INITIAL_CITIES, INITIAL_CATEGORIES } from '../data/mockData.js'
import { readLocalCollection, writeLocalCollection, STORAGE_KEYS, slugify } from './localStore.js'
import { cityService } from './cityService.js'
import { categoryService } from './categoryService.js'

const DESTINATION_SELECT = `
  *,
  city_rel:cities (id, name, slug, state, country, image_url),
  category_rel:categories (id, name, slug, icon, accent_label)
`

export function normalizeDestination(row, nearbyRows = null) {
  if (!row) return null

  const cityName = row.city_rel?.name || row.city || 'Jaipur'
  const citySlug = row.city_rel?.slug || row.city_slug || slugify(cityName)
  const categoryName = row.category_rel?.name || row.category || 'Hidden Gems'
  const categorySlug = row.category_rel?.slug || row.category_slug || slugify(categoryName)

  const latitude = Number(row.latitude ?? row.lat ?? 26.9124)
  const longitude = Number(row.longitude ?? row.lng ?? 75.7873)
  const galleryImages = Array.isArray(row.gallery_images)
    ? row.gallery_images
    : Array.isArray(row.gallery)
    ? row.gallery
    : row.cover_image
    ? [row.cover_image]
    : []

  const bestTime = row.best_time_to_visit || row.best_time || 'Early Morning'
  const entryFee = row.entry_fee || row.entry_note || 'Free Entry'
  const openingHours = row.opening_hours || 'Sunrise – Sunset'

  let nearbyAttractions = row.nearby_attractions || []
  if (Array.isArray(nearbyRows) && nearbyRows.length > 0) {
    nearbyAttractions = nearbyRows
      .filter((n) => n.nearby)
      .map((n) => ({
        id: n.nearby.id,
        name: n.nearby.name,
        slug: n.nearby.slug,
        distance: n.distance_description || 'Nearby',
        cover_image: n.nearby.cover_image,
      }))
  }

  return {
    ...row,
    city_id: row.city_id || `city-${citySlug}`,
    category_id: row.category_id || `cat-${categorySlug}`,
    city: cityName,
    city_slug: citySlug,
    category: categoryName,
    category_slug: categorySlug,
    latitude,
    longitude,
    lat: latitude,
    lng: longitude,
    gallery_images: galleryImages,
    gallery: galleryImages,
    best_time_to_visit: bestTime,
    best_time: bestTime,
    entry_fee: entryFee,
    entry_note: entryFee,
    opening_hours: openingHours,
    status: row.status || 'published',
    is_hidden_gem: Boolean(row.is_hidden_gem),
    is_featured: Boolean(row.is_featured),
    is_unique_experience: Boolean(row.is_unique_experience),
    nearby_attractions: nearbyAttractions,
    fallback_image: row.fallback_image || row.city_rel?.image_url || `/images/city-${citySlug}.jpg`,
  }
}

function parseListField(val) {
  if (Array.isArray(val)) return val.map((s) => String(s).trim()).filter(Boolean)
  if (typeof val === 'string') {
    return val
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
  }
  return []
}

function sortDestinationList(list, sortBy) {
  const copy = [...list]
  if (sortBy === 'alpha') {
    return copy.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
  }
  if (sortBy === 'recent') {
    return copy.sort(
      (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
    )
  }
  if (sortBy === 'rating') {
    return copy.sort((a, b) => (b.rating || 0) - (a.rating || 0))
  }
  // 'featured' (default): featured items first, then most recently added
  return copy.sort((a, b) => {
    const featDiff = Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured))
    if (featDiff !== 0) return featDiff
    return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
  })
}

export const destinationService = {
  async getDestinations({ includeAllStatuses = false } = {}) {
    if (isSupabaseConfigured && supabase) {
      let query = supabase
        .from('destinations')
        .select(DESTINATION_SELECT)
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false })

      if (!includeAllStatuses) {
        query = query.eq('status', 'published')
      }

      const { data, error } = await query
      if (error) throw new Error(error.message)
      return (data || []).map((row) => normalizeDestination(row))
    }

    const list = readLocalCollection(STORAGE_KEYS.DESTINATIONS, INITIAL_DESTINATIONS).map((row) =>
      normalizeDestination(row)
    )
    return includeAllStatuses ? list : list.filter((d) => d.status === 'published')
  },

  async queryDestinations({
    page = 1,
    pageSize = 9,
    citySlug = 'all',
    categorySlug = 'all',
    query = '',
    hiddenGemsOnly = false,
    sortBy = 'featured',
    status = 'published',
    includeAllStatuses = false,
  } = {}) {
    const safePage = Math.max(1, Number(page) || 1)
    const safePageSize = Math.max(1, Number(pageSize) || 9)

    if (isSupabaseConfigured && supabase) {
      const [cities, categories] = await Promise.all([
        cityService.getCities(),
        categoryService.getCategories(),
      ])

      let sbQuery = supabase
        .from('destinations')
        .select(DESTINATION_SELECT, { count: 'exact' })

      if (!includeAllStatuses) {
        sbQuery = sbQuery.eq('status', status || 'published')
      } else if (status && status !== 'all') {
        sbQuery = sbQuery.eq('status', status)
      }

      if (citySlug && citySlug !== 'all') {
        const matchedCity = cities.find((c) => c.slug === citySlug)
        if (matchedCity) sbQuery = sbQuery.eq('city_id', matchedCity.id)
        else return { items: [], total: 0, page: safePage, pageSize: safePageSize, totalPages: 1 }
      }

      if (categorySlug && categorySlug !== 'all') {
        const matchedCat = categories.find((cat) => cat.slug === categorySlug)
        if (matchedCat) sbQuery = sbQuery.eq('category_id', matchedCat.id)
        else return { items: [], total: 0, page: safePage, pageSize: safePageSize, totalPages: 1 }
      }

      if (hiddenGemsOnly) {
        sbQuery = sbQuery.eq('is_hidden_gem', true)
      }

      const cleanQ = query.trim()
      if (cleanQ) {
        const escaped = cleanQ.replace(/[,%_]/g, '')
        const lowerQ = escaped.toLowerCase()
        const matchingCityIds = cities
          .filter((c) => c.name.toLowerCase().includes(lowerQ) || c.state.toLowerCase().includes(lowerQ))
          .map((c) => c.id)

        const orClauses = [
          `name.ilike.%${escaped}%`,
          `neighborhood.ilike.%${escaped}%`,
          `short_description.ilike.%${escaped}%`,
          `full_description.ilike.%${escaped}%`,
          `address.ilike.%${escaped}%`,
        ]

        if (matchingCityIds.length > 0) {
          orClauses.push(`city_id.in.(${matchingCityIds.join(',')})`)
        }

        sbQuery = sbQuery.or(orClauses.join(','))
      }

      if (sortBy === 'alpha') {
        sbQuery = sbQuery.order('name', { ascending: true })
      } else if (sortBy === 'recent') {
        sbQuery = sbQuery.order('created_at', { ascending: false })
      } else if (sortBy === 'rating') {
        sbQuery = sbQuery.order('rating', { ascending: false })
      } else {
        // 'featured' default
        sbQuery = sbQuery
          .order('is_featured', { ascending: false })
          .order('created_at', { ascending: false })
      }

      const from = (safePage - 1) * safePageSize
      const to = from + safePageSize - 1
      sbQuery = sbQuery.range(from, to)

      const { data, count, error } = await sbQuery
      if (error) throw new Error(error.message)

      const total = count || 0
      const totalPages = Math.max(1, Math.ceil(total / safePageSize))
      return {
        items: (data || []).map((row) => normalizeDestination(row)),
        total,
        page: safePage,
        pageSize: safePageSize,
        totalPages,
      }
    }

    // Local mock data query + filtering + sorting + pagination
    const all = await this.getDestinations({ includeAllStatuses })
    const q = query.trim().toLowerCase()

    const filtered = all.filter((d) => {
      if (includeAllStatuses && status && status !== 'all' && d.status !== status) return false
      if (citySlug && citySlug !== 'all' && d.city_slug !== citySlug) return false
      if (categorySlug && categorySlug !== 'all' && d.category_slug !== categorySlug) return false
      if (hiddenGemsOnly && !d.is_hidden_gem) return false
      if (q) {
        const hay = [
          d.name,
          d.city,
          d.category,
          d.neighborhood,
          d.address,
          d.short_description,
          d.full_description,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    const sorted = sortDestinationList(filtered, sortBy)
    const total = sorted.length
    const totalPages = Math.max(1, Math.ceil(total / safePageSize))
    const clampedPage = Math.min(safePage, totalPages)
    const start = (clampedPage - 1) * safePageSize
    const items = sorted.slice(start, start + safePageSize)

    return {
      items,
      total,
      page: clampedPage,
      pageSize: safePageSize,
      totalPages,
    }
  },

  async getRelatedDestinations(destination, limit = 3) {
    if (!destination) return []
    const all = await this.getDestinations()
    const candidates = all.filter((d) => d.slug !== destination.slug)

    const sameCityAndCat = candidates.filter(
      (d) =>
        d.city_slug === destination.city_slug && d.category_slug === destination.category_slug
    )
    const sameCityOnly = candidates.filter(
      (d) =>
        d.city_slug === destination.city_slug && d.category_slug !== destination.category_slug
    )
    const sameCategoryOtherCity = candidates.filter(
      (d) =>
        d.city_slug !== destination.city_slug && d.category_slug === destination.category_slug
    )

    const merged = []
    const seen = new Set()

    for (const item of [...sameCityAndCat, ...sameCityOnly, ...sameCategoryOtherCity]) {
      if (seen.has(item.slug)) continue
      seen.add(item.slug)
      merged.push(item)
      if (merged.length >= limit) break
    }
    return merged
  },

  async getDestinationBySlug(slug) {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('destinations')
        .select(DESTINATION_SELECT)
        .eq('slug', slug)
        .maybeSingle()

      if (error) throw new Error(error.message)
      if (!data) return null

      const { data: nearbyData } = await supabase
        .from('destination_nearby')
        .select(
          `
          id,
          distance_description,
          nearby:destinations!destination_nearby_nearby_destination_id_fkey (
            id, name, slug, cover_image, status
          )
        `
        )
        .eq('destination_id', data.id)

      const publishedNearby = (nearbyData || []).filter(
        (n) => n.nearby && n.nearby.status === 'published'
      )

      return normalizeDestination(data, publishedNearby)
    }

    const list = readLocalCollection(STORAGE_KEYS.DESTINATIONS, INITIAL_DESTINATIONS).map((row) =>
      normalizeDestination(row)
    )
    return list.find((d) => d.slug === slug || d.id === slug) || null
  },

  async createDestination(payload) {
    const [cities, categories] = await Promise.all([
      isSupabaseConfigured ? cityService.getCities() : Promise.resolve(INITIAL_CITIES),
      isSupabaseConfigured ? categoryService.getCategories() : Promise.resolve(INITIAL_CATEGORIES),
    ])

    const matchedCity =
      cities.find(
        (c) =>
          c.id === payload.city_id ||
          c.slug === payload.city_slug ||
          c.name === payload.city
      ) || cities[0]

    const matchedCat =
      categories.find(
        (cat) =>
          cat.id === payload.category_id ||
          cat.slug === payload.category_slug ||
          cat.name === payload.category
      ) || categories[0]

    const baseSlug = slugify(payload.slug || payload.name)
    const uniqueSuffix = Math.random().toString(36).slice(2, 6)
    const finalSlug = payload.slug ? slugify(payload.slug) : `${baseSlug}-${uniqueSuffix}`

    const coverImage =
      payload.cover_image?.trim() ||
      matchedCity.image_url ||
      matchedCity.hero_image ||
      '/images/hero-beyond.jpg'

    const galleryImages = parseListField(payload.gallery_images ?? payload.gallery)
    const finalGallery = galleryImages.length > 0 ? galleryImages : [coverImage]

    const latitude =
      Number(payload.latitude ?? payload.lat) || matchedCity.latitude || matchedCity.lat
    const longitude =
      Number(payload.longitude ?? payload.lng) || matchedCity.longitude || matchedCity.lng

    const dbPayload = {
      city_id: matchedCity.id,
      category_id: matchedCat.id,
      name: payload.name.trim(),
      slug: finalSlug,
      short_description: payload.short_description.trim(),
      full_description: (payload.full_description || payload.short_description).trim(),
      highlights: parseListField(payload.highlights),
      address: payload.address.trim(),
      neighborhood: payload.neighborhood?.trim() || matchedCity.name,
      latitude,
      longitude,
      cover_image: coverImage,
      gallery_images: finalGallery,
      travel_tips: parseListField(payload.travel_tips),
      best_time_to_visit:
        (payload.best_time_to_visit || payload.best_time || 'Early Morning').trim(),
      ideal_duration: (payload.ideal_duration || '1.5 Hours').trim(),
      entry_fee: (payload.entry_fee || payload.entry_note || 'Free Entry').trim(),
      opening_hours: (payload.opening_hours || 'Sunrise – Sunset').trim(),
      is_featured: Boolean(payload.is_featured),
      is_hidden_gem: Boolean(payload.is_hidden_gem),
      is_unique_experience: Boolean(payload.is_unique_experience),
      rating: Number(payload.rating) || 4.8,
      status: payload.status || 'published',
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('destinations')
        .insert([dbPayload])
        .select(DESTINATION_SELECT)
        .single()
      if (error) throw new Error(error.message)
      return normalizeDestination(data)
    }

    const localRecord = normalizeDestination({
      ...dbPayload,
      id: `dest-${Date.now()}`,
      city: matchedCity.name,
      city_slug: matchedCity.slug,
      category: matchedCat.name,
      category_slug: matchedCat.slug,
      nearby_attractions: Array.isArray(payload.nearby_attractions)
        ? payload.nearby_attractions
        : [],
      created_at: new Date().toISOString(),
    })

    const current = readLocalCollection(STORAGE_KEYS.DESTINATIONS, INITIAL_DESTINATIONS)
    writeLocalCollection(STORAGE_KEYS.DESTINATIONS, [localRecord, ...current])
    return localRecord
  },

  async updateDestination(id, updates) {
    const [cities, categories] = await Promise.all([
      isSupabaseConfigured ? cityService.getCities() : Promise.resolve(INITIAL_CITIES),
      isSupabaseConfigured ? categoryService.getCategories() : Promise.resolve(INITIAL_CATEGORIES),
    ])

    const matchedCity = cities.find(
      (c) => c.id === updates.city_id || c.slug === updates.city_slug || c.name === updates.city
    )
    const matchedCat = categories.find(
      (cat) =>
        cat.id === updates.category_id ||
        cat.slug === updates.category_slug ||
        cat.name === updates.category
    )

    const dbUpdates = {}
    if (updates.name !== undefined) dbUpdates.name = updates.name.trim()
    if (matchedCity) dbUpdates.city_id = matchedCity.id
    if (matchedCat) dbUpdates.category_id = matchedCat.id
    if (updates.short_description !== undefined)
      dbUpdates.short_description = updates.short_description.trim()
    if (updates.full_description !== undefined)
      dbUpdates.full_description = updates.full_description.trim()
    if (updates.address !== undefined) dbUpdates.address = updates.address.trim()
    if (updates.neighborhood !== undefined) dbUpdates.neighborhood = updates.neighborhood.trim()
    if (updates.latitude !== undefined || updates.lat !== undefined) {
      dbUpdates.latitude = Number(updates.latitude ?? updates.lat)
    }
    if (updates.longitude !== undefined || updates.lng !== undefined) {
      dbUpdates.longitude = Number(updates.longitude ?? updates.lng)
    }
    if (updates.cover_image !== undefined && updates.cover_image.trim()) {
      dbUpdates.cover_image = updates.cover_image.trim()
    }
    if (updates.gallery_images !== undefined || updates.gallery !== undefined) {
      dbUpdates.gallery_images = parseListField(updates.gallery_images ?? updates.gallery)
    }
    if (updates.highlights !== undefined) dbUpdates.highlights = parseListField(updates.highlights)
    if (updates.travel_tips !== undefined) dbUpdates.travel_tips = parseListField(updates.travel_tips)
    if (updates.best_time_to_visit !== undefined || updates.best_time !== undefined) {
      dbUpdates.best_time_to_visit = (
        updates.best_time_to_visit ?? updates.best_time
      ).trim()
    }
    if (updates.ideal_duration !== undefined) dbUpdates.ideal_duration = updates.ideal_duration.trim()
    if (updates.entry_fee !== undefined || updates.entry_note !== undefined) {
      dbUpdates.entry_fee = (updates.entry_fee ?? updates.entry_note).trim()
    }
    if (updates.opening_hours !== undefined) dbUpdates.opening_hours = updates.opening_hours.trim()
    if (updates.is_featured !== undefined) dbUpdates.is_featured = Boolean(updates.is_featured)
    if (updates.is_hidden_gem !== undefined) dbUpdates.is_hidden_gem = Boolean(updates.is_hidden_gem)
    if (updates.is_unique_experience !== undefined) {
      dbUpdates.is_unique_experience = Boolean(updates.is_unique_experience)
    }
    if (updates.status !== undefined) dbUpdates.status = updates.status

    if (isSupabaseConfigured && supabase) {
      dbUpdates.updated_at = new Date().toISOString()
      const { data, error } = await supabase
        .from('destinations')
        .update(dbUpdates)
        .eq('id', id)
        .select(DESTINATION_SELECT)
        .single()
      if (error) throw new Error(error.message)
      return normalizeDestination(data)
    }

    const current = readLocalCollection(STORAGE_KEYS.DESTINATIONS, INITIAL_DESTINATIONS)
    let updatedItem = null
    const next = current.map((item) => {
      if (item.id === id) {
        updatedItem = normalizeDestination({
          ...item,
          ...dbUpdates,
          ...(matchedCity ? { city: matchedCity.name, city_slug: matchedCity.slug } : {}),
          ...(matchedCat ? { category: matchedCat.name, category_slug: matchedCat.slug } : {}),
        })
        return updatedItem
      }
      return item
    })
    writeLocalCollection(STORAGE_KEYS.DESTINATIONS, next)
    return updatedItem
  },

  async deleteDestination(id) {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('destinations').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return true
    }

    const current = readLocalCollection(STORAGE_KEYS.DESTINATIONS, INITIAL_DESTINATIONS)
    writeLocalCollection(
      STORAGE_KEYS.DESTINATIONS,
      current.filter((item) => item.id !== id)
    )
    return true
  },
}
