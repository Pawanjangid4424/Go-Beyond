import { supabase, isSupabaseConfigured } from '../lib/supabaseClient.js'
import { INITIAL_CATEGORIES } from '../data/mockData.js'
import {
  readLocalCollection,
  writeLocalCollection,
  STORAGE_KEYS,
  slugify,
} from './localStore.js'

export function normalizeCategory(row) {
  if (!row) return null
  const icon = row.icon || row.icon_name || 'Compass'
  return {
    ...row,
    icon,
    icon_name: icon,
    accent_label: row.accent_label || 'Curated',
    cover_image: row.cover_image || '/images/hero-beyond.jpg',
  }
}

export const categoryService = {
  async getCategories() {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name', { ascending: true })
      if (error) throw new Error(error.message)
      return (data || []).map(normalizeCategory)
    }
    return readLocalCollection(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES).map(
      normalizeCategory
    )
  },

  async getCategoryBySlug(slug) {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('slug', slug)
        .maybeSingle()
      if (error) throw new Error(error.message)
      return normalizeCategory(data)
    }
    const categories = await this.getCategories()
    return categories.find((cat) => cat.slug === slug) || null
  },

  async createCategory(payload) {
    const name = String(payload.name || '').trim()
    const description = String(payload.description || '').trim()
    if (!name || !description) {
      throw new Error('Category name and description are required.')
    }

    const finalSlug = slugify(payload.slug || name)
    const dbPayload = {
      name,
      slug: finalSlug,
      description,
      icon: String(payload.icon || 'Compass').trim(),
      accent_label: String(payload.accent_label || 'Curated').trim(),
      cover_image: String(payload.cover_image || '').trim() || '/images/hero-beyond.jpg',
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('categories')
        .insert([dbPayload])
        .select()
        .single()
      if (error) throw new Error(error.message)
      return normalizeCategory(data)
    }

    const current = readLocalCollection(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES)
    if (current.some((c) => c.slug === finalSlug)) {
      throw new Error(`A category with slug "${finalSlug}" already exists.`)
    }
    const record = normalizeCategory({
      ...dbPayload,
      id: `cat-${Date.now()}`,
      created_at: new Date().toISOString(),
    })
    writeLocalCollection(STORAGE_KEYS.CATEGORIES, [...current, record])
    return record
  },

  async updateCategory(id, updates) {
    const dbUpdates = {}
    if (updates.name !== undefined) dbUpdates.name = String(updates.name).trim()
    if (updates.description !== undefined) dbUpdates.description = String(updates.description).trim()
    if (updates.icon !== undefined) dbUpdates.icon = String(updates.icon).trim()
    if (updates.accent_label !== undefined) {
      dbUpdates.accent_label = String(updates.accent_label).trim()
    }
    if (updates.cover_image !== undefined && String(updates.cover_image).trim()) {
      dbUpdates.cover_image = String(updates.cover_image).trim()
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('categories')
        .update(dbUpdates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw new Error(error.message)
      return normalizeCategory(data)
    }

    const current = readLocalCollection(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES)
    let updatedItem = null
    const next = current.map((item) => {
      if (item.id === id) {
        updatedItem = normalizeCategory({ ...item, ...dbUpdates })
        return updatedItem
      }
      return item
    })
    if (!updatedItem) throw new Error('Category not found.')
    writeLocalCollection(STORAGE_KEYS.CATEGORIES, next)
    return updatedItem
  },

  async deleteCategory(id) {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('categories').delete().eq('id', id)
      if (error) {
        if (error.code === '23503') {
          throw new Error(
            'Cannot delete this category while destinations are assigned to it. Reassign or delete those destinations first.'
          )
        }
        throw new Error(error.message)
      }
      return true
    }

    const destinations = readLocalCollection(STORAGE_KEYS.DESTINATIONS, [])
    const categories = readLocalCollection(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES)
    const target = categories.find((c) => c.id === id)
    if (
      target &&
      destinations.some((d) => d.category_id === id || d.category_slug === target.slug)
    ) {
      throw new Error(
        'Cannot delete this category while destinations are assigned to it. Reassign or delete those destinations first.'
      )
    }

    writeLocalCollection(
      STORAGE_KEYS.CATEGORIES,
      categories.filter((c) => c.id !== id)
    )
    return true
  },
}
