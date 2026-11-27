import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Calendar, Compass, MapPin, Search, SlidersHorizontal, X } from 'lucide-react'
import { dataService } from '../services/dataService'
import DestinationCard from '../components/destinations/DestinationCard'
import DestinationMap from '../components/maps/DestinationMap'
import EditorialImage from '../components/common/EditorialImage'
import { DestinationCardSkeleton } from '../components/common/Skeletons'
import EmptyState from '../components/common/EmptyState'
import ErrorState from '../components/common/ErrorState'

export default function ExploreCitiesPage() {
  const { citySlug } = useParams()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const selectedCategory = searchParams.get('category') || 'all'
  const searchQuery = searchParams.get('q') || ''
  const sortBy = searchParams.get('sort') || 'featured'

  const [draftQuery, setDraftQuery] = useState(null)
  const searchDraft = draftQuery ?? searchQuery
  const [cities, setCities] = useState([])
  const [categories, setCategories] = useState([])
  const [destinations, setDestinations] = useState([])
  const [showMap, setShowMap] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadExploreData = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const [c, cat, dest] = await Promise.all([
        dataService.getCities(),
        dataService.getCategories(),
        dataService.getDestinations(),
      ])
      setCities(c)
      setCategories(cat)
      setDestinations(dest)
    } catch (err) {
      setError(err.message || 'Failed to load city atlas.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      dataService.getCities(),
      dataService.getCategories(),
      dataService.getDestinations(),
    ])
      .then(([c, cat, dest]) => {
        if (!active) return
        setCities(c)
        setCategories(cat)
        setDestinations(dest)
        setError('')
        setLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load city atlas.')
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const updateParams = useCallback(
    (patch) => {
      const next = new URLSearchParams(searchParams)
      Object.entries(patch).forEach(([k, v]) => {
        if (!v || v === 'all' || (k === 'sort' && v === 'featured')) {
          next.delete(k)
        } else {
          next.set(k, v)
        }
      })
      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams]
  )

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchDraft !== searchQuery) {
        updateParams({ q: searchDraft })
      }
    }, 200)
    return () => clearTimeout(t)
  }, [searchDraft, searchQuery, updateParams])

  const activeCity = useMemo(() => {
    if (!citySlug) return cities[0] || null
    return cities.find((c) => c.slug === citySlug) || cities[0] || null
  }, [cities, citySlug])

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = destinations.filter((d) => {
      const matchesCity = activeCity ? d.city_slug === activeCity.slug : true
      const matchesCat =
        selectedCategory === 'all' ? true : d.category_slug === selectedCategory
      const matchesQuery =
        !q ||
        [d.name, d.city, d.category, d.neighborhood, d.short_description, d.full_description]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q)
      return matchesCity && matchesCat && matchesQuery
    })

    if (sortBy === 'alpha') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name))
    }
    if (sortBy === 'recent') {
      return [...list].sort(
        (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
      )
    }
    return [...list].sort((a, b) => Number(b.is_featured) - Number(a.is_featured))
  }, [destinations, activeCity, selectedCategory, searchQuery, sortBy])

  const mapMarkers = useMemo(
    () =>
      filteredDestinations.map((d) => ({
        lat: d.latitude ?? d.lat,
        lng: d.longitude ?? d.lng,
        title: d.name,
        category: d.category,
        city: d.city,
        subtitle: d.neighborhood,
        slug: d.slug,
      })),
    [filteredDestinations]
  )

  return (
    <div className="pb-20">
      <section className="border-b border-[#E4DFD5] bg-[#F2EFE9] py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#4E5B46]">
            City Discovery Atlas
          </p>
          <h1 className="mt-2 font-serif-editorial text-4xl font-semibold text-[#1C1F1D] sm:text-5xl">
            Explore Cities Beyond the Guidebooks
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#555C57]">
            Choose a chapter to inspect its neighborhoods, interactive React Leaflet map pins, and
            curated places.
          </p>

          <div className="mt-8 flex flex-wrap gap-2.5">
            {cities.map((city) => {
              const active = activeCity?.slug === city.slug
              const count = destinations.filter((d) => d.city_slug === city.slug).length
              return (
                <button
                  key={city.slug}
                  type="button"
                  onClick={() => {
                    setDraftQuery(null)
                    navigate(`/explore/${city.slug}`)
                  }}
                  className={`inline-flex h-11 items-center gap-2.5 rounded-full px-5 text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                      : 'border border-[#DDD7CA] bg-white text-[#1C1F1D] hover:border-[#1B3B2B]'
                  }`}
                >
                  <MapPin className={`h-4 w-4 ${active ? 'text-[#D9C398]' : 'text-[#B86A3C]'}`} />
                  <span>{city.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] ${
                      active ? 'bg-white/15 text-white' : 'bg-[#F2EFE9] text-[#555C57]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {activeCity && (
          <div className="grid overflow-hidden rounded-3xl border border-[#E4DFD5] bg-white shadow-[0_4px_20px_rgba(28,31,29,0.03)] lg:grid-cols-12">
            <div className="relative aspect-[16/10] lg:aspect-auto lg:col-span-5 bg-[#ECE7DD]">
              <EditorialImage
                src={activeCity.hero_image}
                citySlug={activeCity.slug}
                alt={activeCity.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                <span className="text-[#B86A3C]">
                  {activeCity.state}, {activeCity.country || 'India'}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1.5 text-[#1B3B2B]">
                  <Calendar className="h-3.5 w-3.5" /> Best Season: {activeCity.best_season}
                </span>
              </div>
              <h2 className="mt-2 font-serif-editorial text-4xl font-semibold text-[#1C1F1D]">
                {activeCity.name}
              </h2>
              <p className="mt-1 text-sm font-medium text-[#4E5B46]">{activeCity.tagline}</p>
              <p className="mt-4 text-sm leading-relaxed text-[#555C57] sm:text-base">
                {activeCity.description}
              </p>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => setShowMap((prev) => !prev)}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-[#1B3B2B] px-5 text-xs font-semibold text-[#1B3B2B] transition hover:bg-[#1B3B2B] hover:text-[#FAF8F4] cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5" />
                  {showMap ? 'Hide Interactive City Map' : 'Show Interactive City Map'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeCity && showMap && (
          <div className="mt-8">
            <DestinationMap
              center={[activeCity.lat, activeCity.lng]}
              zoom={12}
              markers={mapMarkers}
              height="360px"
            />
          </div>
        )}

        {/* Combined Filter + Search + Sort Bar */}
        <div className="mt-10 flex flex-col gap-4 rounded-3xl border border-[#E4DFD5] bg-white p-5">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <SlidersHorizontal className="mr-1 h-4 w-4 shrink-0 text-[#6E7B63]" />
            <button
              type="button"
              onClick={() => updateParams({ category: 'all' })}
              className={`h-9 shrink-0 rounded-full px-4 text-xs font-semibold transition cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                  : 'bg-[#F2EFE9] text-[#555C57] hover:text-[#1C1F1D]'
              }`}
            >
              All Themes
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => updateParams({ category: cat.slug })}
                className={`h-9 shrink-0 rounded-full px-4 text-xs font-semibold transition cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                    : 'bg-[#F2EFE9] text-[#555C57] hover:text-[#1C1F1D]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-[#EFECE5] pt-4">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E7B63]" />
              <input
                type="search"
                aria-label={`Search within ${activeCity?.name || 'city'}`}
                value={searchDraft}
                onChange={(e) => setDraftQuery(e.target.value)}
                placeholder={`Search within ${activeCity?.name || 'city'}...`}
                className="h-10 w-full rounded-full border border-[#DDD7CA] bg-[#FAF8F4] pl-10 pr-4 text-sm text-[#1C1F1D] placeholder:text-[#7B827C] focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <select
                aria-label="Sort city destinations"
                value={sortBy}
                onChange={(e) => updateParams({ sort: e.target.value })}
                className="h-10 rounded-full border border-[#DDD7CA] bg-[#FAF8F4] px-4 text-xs font-semibold text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="alpha">Alphabetical (A–Z)</option>
                <option value="recent">Recently Added</option>
              </select>

              {(selectedCategory !== 'all' || searchQuery.trim() || sortBy !== 'featured') && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftQuery(null)
                    setSearchParams({}, { replace: true })
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#B86A3C] hover:underline cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10">
          {error ? (
            <ErrorState message={error} onRetry={loadExploreData} />
          ) : loading ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <DestinationCardSkeleton key={n} />
              ))}
            </div>
          ) : filteredDestinations.length === 0 ? (
            <EmptyState
              title={`No destinations match in ${activeCity?.name || 'this city'}`}
              description="Try clearing your theme or search filter to reveal every curated corner here."
              actionLabel="Reset City Filters"
              onAction={() => {
                setDraftQuery(null)
                setSearchParams({}, { replace: true })
              }}
            />
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDestinations.map((dest) => (
                <DestinationCard key={dest.id} destination={dest} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
