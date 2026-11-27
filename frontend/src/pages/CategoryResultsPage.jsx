import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, MapPin, Search, X } from 'lucide-react'
import { dataService } from '../services/dataService'
import DestinationCard from '../components/destinations/DestinationCard'
import EditorialImage from '../components/common/EditorialImage'
import { DestinationCardSkeleton } from '../components/common/Skeletons'
import EmptyState from '../components/common/EmptyState'
import ErrorState from '../components/common/ErrorState'

export default function CategoryResultsPage() {
  const { categorySlug } = useParams()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const cityFilter = searchParams.get('city') || 'all'
  const query = searchParams.get('q') || ''
  const sortBy = searchParams.get('sort') || 'featured'

  const [draftQuery, setDraftQuery] = useState(null)
  const searchDraft = draftQuery ?? query
  const [categories, setCategories] = useState([])
  const [cities, setCities] = useState([])
  const [destinations, setDestinations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadCategoryData = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const [cat, c, dest] = await Promise.all([
        dataService.getCategories(),
        dataService.getCities(),
        dataService.getDestinations(),
      ])
      setCategories(cat)
      setCities(c)
      setDestinations(dest)
    } catch (err) {
      setError(err.message || 'Failed to load category results.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      dataService.getCategories(),
      dataService.getCities(),
      dataService.getDestinations(),
    ])
      .then(([cat, c, dest]) => {
        if (!active) return
        setCategories(cat)
        setCities(c)
        setDestinations(dest)
        setError('')
        setLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load category results.')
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
      if (searchDraft !== query) {
        updateParams({ q: searchDraft })
      }
    }, 200)
    return () => clearTimeout(t)
  }, [searchDraft, query, updateParams])

  const activeCategory = useMemo(() => {
    if (!categorySlug) return null
    return categories.find((cat) => cat.slug === categorySlug) || null
  }, [categories, categorySlug])

  const filteredDestinations = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = destinations.filter((d) => {
      const matchCat = activeCategory ? d.category_slug === activeCategory.slug : true
      const matchCity = cityFilter === 'all' ? true : d.city_slug === cityFilter
      const matchQuery =
        !q ||
        [d.name, d.city, d.neighborhood, d.short_description, d.full_description]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q)
      return matchCat && matchCity && matchQuery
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
  }, [destinations, activeCategory, cityFilter, query, sortBy])

  if (!categorySlug) {
    return (
      <div className="pb-20">
        <section className="border-b border-[#E4DFD5] bg-[#F2EFE9] py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#4E5B46]">
              Curated Themes
            </p>
            <h1 className="mt-2 font-serif-editorial text-4xl font-semibold text-[#1C1F1D] sm:text-5xl">
              Explore by Discovery Category
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#555C57]">
              Whether you travel for quiet stepwells, morning spice trails, or forested ruins,
              choose a theme to uncover places tailored to your curiosity.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => {
              const count = destinations.filter((d) => d.category_slug === cat.slug).length
              return (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  className="group overflow-hidden rounded-3xl border border-[#E4DFD5] bg-white shadow-[0_4px_20px_rgba(28,31,29,0.03)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#ECE7DD]">
                    <EditorialImage
                      src={cat.cover_image}
                      fallbackSrc={cat.fallback_image}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute top-4 left-4 rounded-full bg-[#FAF8F4] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#1B3B2B]">
                      {cat.accent_label}
                    </span>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif-editorial text-3xl font-semibold text-[#1C1F1D] group-hover:text-[#1B3B2B]">
                        {cat.name}
                      </h2>
                      <span className="text-xs font-semibold text-[#6E7B63]">{count} places</span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#555C57]">
                      {cat.description}
                    </p>
                    <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]">
                      Browse Category <ArrowRight className="h-3.5 w-3.5 text-[#B86A3C]" />
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="pb-20">
      <section className="border-b border-[#E4DFD5] bg-[#F2EFE9] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#555C57]">
            <Link to="/" className="hover:text-[#1B3B2B]">
              Home
            </Link>
            <span>/</span>
            <Link to="/categories" className="hover:text-[#1B3B2B]">
              Categories
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#1C1F1D]">
              {activeCategory?.name || categorySlug}
            </span>
          </div>

          <div className="mt-5 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4E5B46]">
                {activeCategory?.accent_label || 'Curated Theme'}
              </p>
              <h1 className="mt-2 font-serif-editorial text-4xl font-semibold text-[#1C1F1D] sm:text-5xl">
                {activeCategory?.name || 'Category Results'}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[#555C57]">
                {activeCategory?.description}
              </p>
            </div>
          </div>

          {/* Category Switcher Pills */}
          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((cat) => {
              const isSelected = cat.slug === categorySlug
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => {
                    setDraftQuery(null)
                    navigate(`/category/${cat.slug}`)
                  }}
                  className={`h-9 rounded-full px-4 text-xs font-semibold transition cursor-pointer ${isSelected
                    ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                    : 'border border-[#DDD7CA] bg-white text-[#555C57] hover:border-[#1B3B2B] hover:text-[#1C1F1D]'
                    }`}
                >
                  {cat.name}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {/* Combined City + Search + Sort Bar */}
        <div className="mb-10 flex flex-col gap-3 rounded-3xl border border-[#E4DFD5] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E7B63]" />
            <input
              type="search"
              aria-label="Search within category"
              value={searchDraft}
              onChange={(e) => setDraftQuery(e.target.value)}
              placeholder={`Search in ${activeCategory?.name || 'category'}...`}
              className="h-10 w-full rounded-full border border-[#DDD7CA] bg-[#FAF8F4] pl-10 pr-4 text-sm text-[#1C1F1D] placeholder:text-[#7B827C] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex h-10 items-center gap-2 rounded-full border border-[#DDD7CA] bg-[#FAF8F4] px-4">
              <MapPin className="h-4 w-4 text-[#B86A3C]" />
              <select
                aria-label="Filter category by city"
                value={cityFilter}
                onChange={(e) => updateParams({ city: e.target.value })}
                className="bg-transparent text-xs font-semibold text-[#1C1F1D] focus:outline-none cursor-pointer"
              >
                <option value="all">All Cities</option>
                {cities.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <select
              aria-label="Sort category results"
              value={sortBy}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="h-10 rounded-full border border-[#DDD7CA] bg-[#FAF8F4] px-4 text-xs font-semibold text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none cursor-pointer"
            >
              <option value="featured">Featured First</option>
              <option value="alpha">Alphabetical (A–Z)</option>
              <option value="recent">Recently Added</option>
            </select>

            {(cityFilter !== 'all' || query.trim() || sortBy !== 'featured') && (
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

        {error ? (
          <ErrorState message={error} onRetry={loadCategoryData} />
        ) : loading ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <DestinationCardSkeleton key={n} />
            ))}
          </div>
        ) : filteredDestinations.length === 0 ? (
          <EmptyState
            title="No spots matched this combination"
            description="Select All Cities or clear your search filter to view all places in this category."
            actionLabel="Reset Category Filters"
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
  )
}
