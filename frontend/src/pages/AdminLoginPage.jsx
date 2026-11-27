import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Compass, KeyRound, Lock, Mail, Sparkles } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function AdminLoginPage() {
  const { signIn, isAuthenticated, isSupabaseMode } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin', { replace: true })
    }
  }, [isAuthenticated, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      setLoading(true)
      await signIn(email, password)
      navigate('/admin')
    } catch (err) {
      setError(err.message || 'Sign-in failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  function fillDemoCredentials() {
    setEmail('admin@gobeyond.in')
    setPassword('admin123')
    setError('')
  }

  return (
    <div className="flex min-h-[calc(100vh-14rem)] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-[#E5DDD0] bg-white p-8 shadow-xl sm:p-10">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1B3B2B] text-[#FAF7F2]">
            <Compass className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4E5B46]">
              Admin Portal
            </p>
            <h1 className="font-serif-editorial text-3xl font-semibold text-[#1C1F1D]">
              Admin Sign In
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#58635C]">
          Restricted to GO BEYOND administrators to manage cities, categories, destinations, and
          community submissions.
        </p>

        {!isSupabaseMode && import.meta.env.DEV && (
          <div className="mt-5 rounded-2xl border border-[#D4DFD7] bg-[#E4EDE7]/70 p-4 text-xs text-[#1B3B2B]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Sparkles className="h-3.5 w-3.5 text-[#B55D3B]" />
                Local Demo Mode Active
              </span>
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="font-semibold underline hover:text-[#132A1F] cursor-pointer"
              >
                Auto-fill demo
              </button>
            </div>
            <p className="mt-1.5 text-[#36403A]">
              Email: <code>admin@gobeyond.in</code> · Password: <code>admin123</code>
            </p>
          </div>
        )}

        {!isSupabaseMode && !import.meta.env.DEV && (
          <div className="mt-5 rounded-2xl border border-[#E5B8AA] bg-[#FDF3F0] p-4 text-xs text-[#8F351C]">
            Supabase Authentication is required in production builds. Configure{' '}
            <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>.
          </div>
        )}

        {error && (
          <div className="mt-5 rounded-2xl border border-[#E5B8AA] bg-[#FDF3F0] px-4 py-3 text-sm text-[#8F351C]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#58635C]">
              Admin Email
            </label>
            <div className="relative mt-2">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78827B]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gobeyond.in"
                className="w-full rounded-2xl border border-[#DFD7C8] bg-[#FAF7F2] py-3 pl-11 pr-4 text-sm text-[#18201B] focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#58635C]">
              Password
            </label>
            <div className="relative mt-2">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78827B]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-2xl border border-[#DFD7C8] bg-[#FAF7F2] py-3 pl-11 pr-4 text-sm text-[#18201B] focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1B3B2B] py-3.5 text-sm font-semibold text-[#FAF7F2] transition hover:bg-[#132A1F] disabled:opacity-60 cursor-pointer"
          >
            <KeyRound className="h-4 w-4" />
            {loading ? 'Signing In...' : 'Sign In to Admin Dashboard'}
          </button>
        </form>
      </div>
    </div>
  )
}
