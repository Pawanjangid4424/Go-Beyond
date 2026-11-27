import { Navigate, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

export default function ProtectedAdminRoute({ children }) {
  const { user, profile, loading, isAdmin } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F4] px-4">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#1B3B2B] border-t-transparent" />
          <p className="mt-4 text-sm font-medium text-[#555C57]">
            Verifying administrator privileges...
          </p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F4] px-4">
        <div className="max-w-md rounded-3xl border border-[#E5C5B9] bg-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FDF3F0] text-[#B86A3C]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif-editorial text-3xl font-semibold text-[#1C1F1D]">
            Admin Access Required
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#555C57]">
            Your account ({user.email}) has role{' '}
            <strong>{profile?.role || 'user'}</strong>. Only users with{' '}
            <code>role = &apos;admin&apos;</code> in <code>public.profiles</code> can manage GO
            BEYOND content.
          </p>
        </div>
      </div>
    )
  }

  return children
}
