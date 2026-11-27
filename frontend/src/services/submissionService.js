import { supabase, isSupabaseConfigured } from '../lib/supabaseClient.js'
import { INITIAL_SUBMISSIONS } from '../data/mockData.js'
import { readLocalCollection, writeLocalCollection, STORAGE_KEYS } from './localStore.js'

export const submissionService = {
  async getSubmissions() {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('submissions')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) throw new Error(error.message)
      return data || []
    }
    return readLocalCollection(STORAGE_KEYS.SUBMISSIONS, INITIAL_SUBMISSIONS)
  },

  async createSubmission(payload) {
    const record = {
      submission_type: payload.submission_type || 'general',
      name: payload.name.trim(),
      email: payload.email.trim(),
      city: payload.city?.trim() || '',
      place_name: payload.place_name?.trim() || '',
      category: payload.category?.trim() || '',
      message: payload.message.trim(),
      status: 'new',
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('submissions')
        .insert([record])
        .select()
        .single()
      if (error) throw new Error(error.message)
      return data
    }

    const localRecord = {
      ...record,
      id: `sub-${Date.now()}`,
      created_at: new Date().toISOString(),
    }
    const current = readLocalCollection(STORAGE_KEYS.SUBMISSIONS, INITIAL_SUBMISSIONS)
    writeLocalCollection(STORAGE_KEYS.SUBMISSIONS, [localRecord, ...current])
    return localRecord
  },

  async updateSubmissionStatus(id, status) {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('submissions')
        .update({ status })
        .eq('id', id)
        .select()
        .single()
      if (error) throw new Error(error.message)
      return data
    }

    const current = readLocalCollection(STORAGE_KEYS.SUBMISSIONS, INITIAL_SUBMISSIONS)
    const updated = current.map((s) => (s.id === id ? { ...s, status } : s))
    writeLocalCollection(STORAGE_KEYS.SUBMISSIONS, updated)
    return updated.find((s) => s.id === id)
  },
}
