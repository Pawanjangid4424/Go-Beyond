import { useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'
import { AuthContext } from './contextStore.js'

const DEMO_ADMIN_STORAGE_KEY = 'go_beyond_demo_admin_session_v2'

async function fetchUserProfile(authUser) {
  if (!authUser || !supabase) return null
  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, role')
    .eq('id', authUser.id)
    .maybeSingle()
  if (error) {
    console.warn('Unable to load user profile:', error.message)
    return null
  }
  return data
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    let unsubscribe = null

    async function initAuth() {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession()
        const sessionUser = data?.session?.user || null
        if (sessionUser) {
          const prof = await fetchUserProfile(sessionUser)
          if (active) {
            setUser(sessionUser)
            setProfile(prof)
          }
        }
        if (active) setLoading(false)

        const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
          const nextUser = session?.user || null
          if (!active) return
          setUser(nextUser)
          if (nextUser) {
            const prof = await fetchUserProfile(nextUser)
            if (active) setProfile(prof)
          } else {
            setProfile(null)
          }
        })
        unsubscribe = () => listener?.subscription?.unsubscribe()
      } else {
        try {
          const saved = localStorage.getItem(DEMO_ADMIN_STORAGE_KEY)
          if (saved && active) {
            const parsed = JSON.parse(saved)
            setUser(parsed.user)
            setProfile(parsed.profile)
          }
        } catch {
          // ignore
        }
        if (active) setLoading(false)
      }
    }

    initAuth()
    return () => {
      active = false
      if (unsubscribe) unsubscribe()
    }
  }, [])

  async function signIn(email, password) {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw new Error(error.message)

      const prof = await fetchUserProfile(data.user)
      if (!prof || prof.role !== 'admin') {
        await supabase.auth.signOut()
        setUser(null)
        setProfile(null)
        throw new Error(
          'Access denied: your Supabase profile does not have role = "admin". Update public.profiles in Supabase SQL Editor.'
        )
      }

      setUser(data.user)
      setProfile(prof)
      return data.user
    }

    if (!import.meta.env?.DEV) {
      throw new Error(
        'Production admin login requires Supabase Authentication to be configured.'
      )
    }

    const cleanEmail = String(email || '').trim().toLowerCase()
    const cleanPassword = String(password || '').trim()

    if (
      (cleanEmail === 'curator@gobeyond.in' && cleanPassword === 'gobeyond2026') ||
      (cleanEmail === 'admin@gobeyond.in' && cleanPassword === 'admin123')
    ) {
      const demoUser = {
        id: 'demo-curator-1',
        email: cleanEmail,
        mode: 'local-demo',
      }
      const demoProfile = {
        id: 'demo-curator-1',
        name: 'GO BEYOND Curator',
        role: 'admin',
      }
      localStorage.setItem(
        DEMO_ADMIN_STORAGE_KEY,
        JSON.stringify({ user: demoUser, profile: demoProfile })
      )
      setUser(demoUser)
      setProfile(demoProfile)
      return demoUser
    }

    throw new Error(
      'Invalid demo credentials. Use curator@gobeyond.in / gobeyond2026 in local mode.'
    )
  }

  async function signOut() {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut()
    }
    localStorage.removeItem(DEMO_ADMIN_STORAGE_KEY)
    setUser(null)
    setProfile(null)
  }

  const isAdmin = Boolean(user && profile?.role === 'admin')

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAdmin,
        isAuthenticated: isAdmin,
        isSupabaseMode: isSupabaseConfigured,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
