import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Bookmark,
  Compass,
  MapPin,
  Menu,
  Search,
  X,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useSaved } from '../../hooks/useSaved'
import { dataService } from '../../services/dataService'
import EditorialImage from '../common/EditorialImage'

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore Cities' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/categories', label: 'Categories' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const { isAuthenticated } = useAuth()
  const { savedSlugs, savedCount, toggleSaved } = useSaved()
  const navigate = useNavigate()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [savedOpen, setSavedOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [allDestinations, setAllDestinations] = useState([])

  useEffect(() => {
    if (searchOpen || savedOpen) {
      dataService.getDestinations().then(setAllDestinations)
    }
  }, [searchOpen, savedOpen])

  const filteredSearch = searchQuery.trim()
    ? allDestinations
        .filter((d) => {
          const q = searchQuery.toLowerCase()
          return (
            d.name.toLowerCase().includes(q) ||
            d.city.toLowerCase().includes(q) ||
            d.category.toLowerCase().includes(q) ||
            d.neighborhood?.toLowerCase().includes(q) ||
            d.short_description.toLowerCase().includes(q)
          )
        })
        .slice(0, 6)
    : allDestinations.slice(0, 4)

  const savedDestinations = allDestinations.filter((d) => savedSlugs.includes(d.slug))

  function handleSearchSubmit(e) {
    e.preventDefault()
    if (!searchQuery.trim()) return
    setSearchOpen(false)
    navigate(`/destinations?q=${encodeURIComponent(searchQuery.trim())}`)
    setSearchQuery('')
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E4DFD5] bg-[#FAF8F4]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Editorial Brand */}
          <Link
            to="/"
            className="group flex items-center gap-3"
            onClick={() => setMobileOpen(false)}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1B3B2B] text-[#FAF8F4] transition-transform duration-300 group-hover:scale-105">
              <Compass className="h-5 w-5" />
            </span>
            <div className="leading-none">
              <span className="font-serif-editorial text-2xl font-bold tracking-tight text-[#1C1F1D]">
                GO BEYOND
              </span>
              <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#6E7B63]">
                Travel Journal
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#1B3B2B] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#1B3B2B]'
                      : 'text-[#555C57] hover:text-[#1C1F1D]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search destinations"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#DDD7CA] bg-white text-[#1C1F1D] transition hover:border-[#1B3B2B] hover:text-[#1B3B2B] cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setSavedOpen(true)}
              aria-label="Saved destinations"
              className="relative inline-flex h-11 items-center gap-2 rounded-full border border-[#DDD7CA] bg-white px-4 text-xs font-semibold text-[#1C1F1D] transition hover:border-[#1B3B2B] cursor-pointer"
            >
              <Bookmark className="h-4 w-4 text-[#1B3B2B]" />
              <span className="hidden sm:inline">Saved</span>
              {savedCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1B3B2B] px-1.5 text-[11px] font-semibold text-[#FAF8F4]">
                  {savedCount}
                </span>
              )}
            </button>

            {isAuthenticated ? (
              <Link
                to="/admin"
                className="hidden sm:inline-flex h-11 items-center rounded-full bg-[#1B3B2B] px-5 text-xs font-semibold tracking-wide text-[#FAF8F4] transition hover:bg-[#142E22]"
              >
                Admin
              </Link>
            ) : (
              <Link
                to="/contact?type=suggest_gem"
                className="hidden sm:inline-flex h-11 items-center rounded-full bg-[#1B3B2B] px-5 text-xs font-semibold tracking-wide text-[#FAF8F4] transition hover:bg-[#142E22]"
              >
                Suggest a Spot
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#DDD7CA] bg-white text-[#1C1F1D] lg:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Touch-friendly Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#E4DFD5] bg-[#FAF8F4] px-4 py-5 lg:hidden">
            <nav className="flex flex-col gap-1.5">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-2xl px-4 py-3.5 text-base font-medium transition ${
                      isActive
                        ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                        : 'text-[#1C1F1D] hover:bg-[#EFECE5]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <Link
                to={isAuthenticated ? '/admin' : '/contact?type=suggest_gem'}
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center justify-center rounded-2xl border border-[#1B3B2B] px-4 py-3.5 text-sm font-semibold text-[#1B3B2B]"
              >
                {isAuthenticated ? 'Admin Dashboard' : 'Suggest a Hidden Gem'}
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Quick Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#142E22]/45 px-4 pt-16 sm:pt-24"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#E4DFD5] bg-[#FAF8F4] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-3 border-b border-[#E4DFD5] bg-white px-5 py-4"
            >
              <Search className="h-5 w-5 text-[#1B3B2B]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stepwells, cafés, cities, or neighborhoods..."
                className="w-full bg-transparent text-base text-[#1C1F1D] placeholder:text-[#848B85] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#555C57] hover:bg-[#F2EFE9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            <div className="max-h-[60vh] overflow-y-auto p-5">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6E7B63]">
                {searchQuery.trim() ? 'Matching Places' : 'Curated Highlights'}
              </p>

              {filteredSearch.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#555C57]">
                  No places matched “{searchQuery}”. Try Jaipur, Delhi, Udaipur, or Mumbai.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {filteredSearch.map((item) => (
                    <Link
                      key={item.id}
                      to={`/destination/${item.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-4 rounded-2xl border border-transparent bg-white p-3 transition hover:border-[#DDD7CA]"
                    >
                      <EditorialImage
                        src={item.cover_image}
                        fallbackSrc={item.fallback_image}
                        citySlug={item.city_slug}
                        alt={item.name}
                        className="h-14 w-16 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-serif-editorial text-lg font-semibold text-[#1C1F1D]">
                          {item.name}
                        </p>
                        <p className="flex items-center gap-2 text-xs text-[#555C57]">
                          <span className="inline-flex items-center gap-1 font-medium text-[#1B3B2B]">
                            <MapPin className="h-3 w-3 text-[#B86A3C]" /> {item.city}
                          </span>
                          <span>•</span>
                          <span>{item.category}</span>
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#6E7B63]" />
                    </Link>
                  ))}
                </div>
              )}

              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={handleSearchSubmit}
                  className="mt-4 w-full rounded-full bg-[#1B3B2B] py-3 text-sm font-semibold text-[#FAF8F4] transition hover:bg-[#142E22] cursor-pointer"
                >
                  View all results for “{searchQuery}”
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Saved Places Drawer */}
      {savedOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#142E22]/45"
          onClick={() => setSavedOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col bg-[#FAF8F4] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E4DFD5] px-6 py-5">
              <div>
                <h2 className="font-serif-editorial text-2xl font-semibold text-[#1C1F1D]">
                  Saved Field Notes
                </h2>
                <p className="text-xs text-[#555C57]">
                  Your personal shortlist of places to wander
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSavedOpen(false)}
                aria-label="Close saved places"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DDD7CA] bg-white text-[#1C1F1D] hover:bg-[#F2EFE9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {savedDestinations.length === 0 ? (
                <div className="rounded-3xl border border-[#E4DFD5] bg-white p-8 text-center">
                  <Bookmark className="mx-auto h-7 w-7 text-[#6E7B63]" />
                  <p className="mt-3 font-serif-editorial text-2xl font-semibold text-[#1C1F1D]">
                    No saved spots yet
                  </p>
                  <p className="mt-1.5 text-sm text-[#555C57]">
                    Tap the bookmark icon on any destination card to save it for your next city
                    walk.
                  </p>
                  <Link
                    to="/destinations"
                    onClick={() => setSavedOpen(false)}
                    className="mt-5 inline-flex items-center rounded-full bg-[#1B3B2B] px-5 py-2.5 text-xs font-semibold text-[#FAF8F4]"
                  >
                    Browse Destinations
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {savedDestinations.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3.5 rounded-2xl border border-[#E4DFD5] bg-white p-3"
                    >
                      <Link
                        to={`/destination/${item.slug}`}
                        onClick={() => setSavedOpen(false)}
                        className="shrink-0"
                      >
                        <EditorialImage
                          src={item.cover_image}
                          fallbackSrc={item.fallback_image}
                          citySlug={item.city_slug}
                          alt={item.name}
                          className="h-16 w-20 rounded-xl object-cover"
                        />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/destination/${item.slug}`}
                          onClick={() => setSavedOpen(false)}
                          className="block truncate font-serif-editorial text-lg font-semibold text-[#1C1F1D] hover:text-[#1B3B2B]"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[#555C57]">
                          {item.city} · {item.category}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSaved(item.slug)}
                        aria-label={`Remove ${item.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-[#555C57] hover:bg-[#F2EFE9] hover:text-[#B86A3C] cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
