import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2,
  Compass,
  Database,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Plus,
  RotateCcw,
  Tag,
  X,
} from 'lucide-react'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'destinations', label: 'Destinations', icon: MapPin },
  { id: 'cities', label: 'Cities', icon: Building2 },
  { id: 'categories', label: 'Categories', icon: Tag },
  { id: 'submissions', label: 'Submissions', icon: Inbox },
]

export default function AdminLayout({
  activeSection,
  onSelectSection,
  counts = {},
  user,
  profile,
  isSupabaseMode,
  onAddDestination,
  onResetDemo,
  onSignOut,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const currentItem = NAV_ITEMS.find((n) => n.id === activeSection) || NAV_ITEMS[0]

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#142E22] p-5 text-[#FAF8F4]">
      <div>
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3 px-2 py-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF8F4] text-[#142E22]">
            <Compass className="h-5 w-5" />
          </span>
          <div className="leading-none">
            <span className="font-serif-editorial text-xl font-bold tracking-tight text-white">
              GO BEYOND
            </span>
            <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D9C398]">
              Admin Desk
            </span>
          </div>
        </Link>

        {/* Nav Links */}
        <nav className="mt-8 space-y-1.5" aria-label="Admin sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = activeSection === item.id
            const badge = counts[item.id]
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id)
                  setSidebarOpen(false)
                }}
                className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#FAF8F4] text-[#142E22] font-semibold'
                    : 'text-[#D6DDD3] hover:bg-[#1B3B2B] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      active ? 'bg-[#142E22]/10 text-[#142E22]' : 'bg-[#1B3B2B] text-[#D9C398]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Sidebar Bottom */}
      <div className="space-y-2 border-t border-[#244734] pt-4">
        <div className="rounded-2xl bg-[#1B3B2B] p-3.5 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-[#D9C398]">
            <Database className="h-3.5 w-3.5" />
            {isSupabaseMode ? 'Supabase Connected' : 'Local Mock Layer'}
          </div>
          <p className="mt-1 truncate text-[#C9D2C5]">{profile?.name || user?.email}</p>
          <p className="text-[10px] uppercase tracking-wider text-[#98A992]">
            Role: {profile?.role || 'admin'}
          </p>
        </div>

        <Link
          to="/"
          className="flex w-full items-center justify-between rounded-2xl px-4 py-2.5 text-xs font-medium text-[#D6DDD3] transition hover:bg-[#1B3B2B] hover:text-white"
        >
          <span>View Public Website</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        {!isSupabaseMode && onResetDemo && (
          <button
            type="button"
            onClick={onResetDemo}
            className="flex w-full items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-medium text-[#D9C398] transition hover:bg-[#1B3B2B] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        )}

        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-medium text-[#E5B8AA] transition hover:bg-[#1B3B2B] cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-[#FAF8F4] text-[#1C1F1D]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[#142E22]/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside className="relative h-full w-72 max-w-[85vw]" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close admin sidebar"
              className="absolute right-4 top-5 z-10 rounded-full bg-[#1B3B2B] p-2 text-white"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#E4DFD5] bg-[#FAF8F4]/95 px-4 backdrop-blur-sm sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DDD7CA] bg-white text-[#1C1F1D] lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6E7B63]">
                Editorial Workspace
              </p>
              <h1 className="font-serif-editorial text-2xl font-semibold text-[#1C1F1D] sm:text-3xl">
                {currentItem.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center rounded-full border border-[#DDD7CA] bg-white px-3.5 py-1.5 text-xs font-medium text-[#555C57]">
              {user?.email}
            </span>
            <button
              type="button"
              onClick={onAddDestination}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1B3B2B] px-5 text-xs font-semibold text-[#FAF8F4] transition hover:bg-[#142E22] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Destination</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  )
}
