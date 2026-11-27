import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { dataService } from '../services/dataService'
import DestinationCard from '../components/destinations/DestinationCard'
import { DestinationCardSkeleton } from '../components/common/Skeletons'
import EmptyState from '../components/common/EmptyState'
import ErrorState from '../components/common/ErrorState'
import Pagination from '../components/common/Pagination'

const PAGE_SIZE = 9

export default function AllDestinationsPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.get('q') || ''
  const cityFilter = searchParams.get('city') || 'all'
  const categoryFilter = searchParams.get('category') || 'all'
  const onlyHiddenGems = searchParams.get('hidden') === '1'
  const sortBy = searchParams.get('sort') || 'featured'
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const [draftQuery, setDraftQuery] = useState(null)
  const searchDraft = draftQuery ?? query
  const [cities, setCities] = useState([])
  const [categories, setCategories] = useState([])
  const [result, setResult] = useState({
    items: [],
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
    totalPages: 1,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([dataService.getCities(), dataService.getCategories()])
      .then(([c, cat]) => {
        setCities(c)
        setCategories(cat)
      })
      .catch((err) => setError(err.message || 'Failed to load filter options.'))
  }, [])

  const updateUrlParams = useCallback(
    (patch, resetPage = true) => {
      const next = new URLSearchParams(searchParams)
      Object.entries(patch).forEach(([key, val]) => {
        if (
          val === undefined ||
          val === null ||
          val === '' ||
          val === 'all' ||
          val === false ||
          (key === 'sort' && val === 'featured') ||
          (key === 'page' && Number(val) <= 1)
        ) {
          next.delete(key)
        } else if (val === true) {
          next.set(key, '1')
        } else {
          next.set(key, String(val))
        }
      })
      if (resetPage && patch.page === undefined) {
        next.delete('page')
      }
      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams]
  )

  // Debounce search input cleanly into URL params so typing stays instant & bookmarkable
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchDraft !== query) {
        updateUrlParams({ q: searchDraft })
      }
    }, 220)
    return () => clearTimeout(timer)
  }, [searchDraft, query, updateUrlParams])

  const fetchDestinations = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const res = await dataService.queryDestinations({
        page,
        pageSize: PAGE_SIZE,
        citySlug: cityFilter,
        categorySlug: categoryFilter,
        query,
        hiddenGemsOnly: onlyHiddenGems,
        sortBy,
      })
      setResult(res)
    } catch (err) {
      setError(err.message || 'Unable to load destinations.')
    } finally {
      setLoading(false)
    }
  }, [page, cityFilter, categoryFilter, query, onlyHiddenGems, sortBy])

  useEffect(() => {
    let active = true
    dataService
      .queryDestinations({
        page,
        pageSize: PAGE_SIZE,
        citySlug: cityFilter,
        categorySlug: categoryFilter,
        query,
        hiddenGemsOnly: onlyHiddenGems,
        sortBy,
      })
      .then((res) => {
        if (!active) return
        setResult(res)
        setError('')
        setLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Unable to load destinations.')
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [page, cityFilter, categoryFilter, query, onlyHiddenGems, sortBy])

  function clearAllFilters() {
    setDraftQuery(null)
    setSearchParams({}, { replace: true })
  }

  const hasActiveFilter =
    Boolean(query.trim()) ||
    cityFilter !== 'all' ||
    categoryFilter !== 'all' ||
    onlyHiddenGems ||
    sortBy !== 'featured'

  return (
    <div className="pb-20">
      <section className="border-b border-[#E4DFD5] bg-[#F2EFE9] py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#4E5B46]">
            Complete Field Directory
          </p>
          <h1 className="mt-2 font-serif-editorial text-4xl font-semibold text-[#1C1F1D] sm:text-5xl">
            All Curated Destinations
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#555C57]">
            Combine city, category, and keyword filters — every view updates the URL so you can
            bookmark or share your exact discovery trail.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#E4DFD5] bg-white p-5 shadow-[0_4px_20px_rgba(28,31,29,0.03)]">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              updateUrlParams({ q: searchDraft })
            }}
            className="grid gap-3.5 md:grid-cols-12"
          >
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E7B63]" />
              <input
                type="search"
                aria-label="Search destinations"
                value={searchDraft}
                onChange={(e) => setDraftQuery(e.target.value)}
                placeholder="Search by name, city, neighborhood, or keyword..."
                className="h-11 w-full rounded-full border border-[#DDD7CA] bg-[#FAF8F4] pl-11 pr-4 text-sm text-[#1C1F1D] placeholder:text-[#7B827C] focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Filter by city"
                value={cityFilter}
                onChange={(e) => updateUrlParams({ city: e.target.value })}
                className="h-11 w-full rounded-full border border-[#DDD7CA] bg-[#FAF8F4] px-4 text-sm font-medium text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none cursor-pointer"
              >
                <option value="all">All Cities</option>
                {cities.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => updateUrlParams({ category: e.target.value })}
                className="h-11 w-full rounded-full border border-[#DDD7CA] bg-[#FAF8F4] px-4 text-sm font-medium text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none cursor-pointer"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Sort destinations"
                value={sortBy}
                onChange={(e) => updateUrlParams({ sort: e.target.value })}
                className="h-11 w-full rounded-full border border-[#DDD7CA] bg-[#FAF8F4] px-4 text-sm font-medium text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="alpha">Alphabetical (A–Z)</option>
                <option value="recent">Recently Added</option>
              </select>
            </div>
          </form>

          {/* Category Quick Pills */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => updateUrlParams({ category: 'all' })}
              className={`h-8 shrink-0 rounded-full px-3.5 text-xs font-semibold transition cursor-pointer ${
                categoryFilter === 'all'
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
                onClick={() => updateUrlParams({ category: cat.slug })}
                className={`h-8 shrink-0 rounded-full px-3.5 text-xs font-semibold transition cursor-pointer ${
                  categoryFilter === cat.slug
                    ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                    : 'bg-[#F2EFE9] text-[#555C57] hover:text-[#1C1F1D]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE5] pt-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => updateUrlParams({ hidden: !onlyHiddenGems })}
                className={`h-9 rounded-full px-4 text-xs font-semibold transition cursor-pointer ${
                  onlyHiddenGems
                    ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                    : 'border border-[#DDD7CA] bg-[#FAF8F4] text-[#1C1F1D] hover:border-[#1B3B2B]'
                }`}
              >
                Hidden Gems Only
              </button>

              <span className="text-xs text-[#555C57]">
                <strong className="text-[#1C1F1D]">{result.total}</strong> destinations matched
              </span>
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B86A3C] hover:underline cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Clear all filters
              </button>
            )}
          </div>
        </div>

        <div className="mt-10">
          {error ? (
            <ErrorState message={error} onRetry={fetchDestinations} />
          ) : loading ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <DestinationCardSkeleton key={n} />
              ))}
            </div>
          ) : result.items.length === 0 ? (
            <EmptyState
              title="No destinations matched"
              description="Try loosening a city or category filter, or search with a broader neighborhood keyword."
              actionLabel="Show All Destinations"
              onAction={clearAllFilters}
            />
          ) : (
            <>
              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {result.items.map((dest) => (
                  <DestinationCard key={dest.id} destination={dest} />
                ))}
              </div>
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                totalItems={result.total}
                pageSize={result.pageSize}
                onPageChange={(nextPage) => {
                  updateUrlParams({ page: nextPage }, false)
                  window.scrollTo({ top: 180, behavior: 'smooth' })
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
