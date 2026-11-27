import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Edit3,
  Eye,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { dataService } from '../services/dataService'
import EditorialImage from '../components/common/EditorialImage'
import ErrorState from '../components/common/ErrorState'
import Pagination from '../components/common/Pagination'
import AdminLayout from '../components/admin/AdminLayout'
import CityManager from '../components/admin/CityManager'
import CategoryManager from '../components/admin/CategoryManager'
import DestinationFormModal from '../components/admin/DestinationFormModal'
import DestinationPreviewModal from '../components/admin/DestinationPreviewModal'
import ConfirmDialog from '../components/admin/ConfirmDialog'

const ADMIN_PAGE_SIZE = 8

export default function AdminDashboardPage() {
  const { user, profile, isSupabaseMode, signOut } = useAuth()

  const [section, setSection] = useState('overview')
  const [cities, setCities] = useState([])
  const [categories, setCategories] = useState([])
  const [destinations, setDestinations] = useState([])
  const [submissions, setSubmissions] = useState([])

  // Destination table filters
  const [search, setSearch] = useState('')
  const [cityFilter, setCityFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notification, setNotification] = useState(null)

  // Modals
  const [formModalOpen, setFormModalOpen] = useState(false)
  const [editingDestination, setEditingDestination] = useState(null)
  const [previewDestination, setPreviewDestination] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const notify = useCallback((type, message) => {
    setNotification({ type, message })
    setTimeout(() => {
      setNotification((curr) => (curr?.message === message ? null : curr))
    }, 3800)
  }, [])

  const loadAll = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const [c, cat, dest, subs] = await Promise.all([
        dataService.getCities(),
        dataService.getCategories(),
        dataService.getDestinations({ includeAllStatuses: true }),
        dataService.getSubmissions(),
      ])
      setCities(c)
      setCategories(cat)
      setDestinations(dest)
      setSubmissions(subs)
    } catch (err) {
      setError(err.message || 'Unable to load editorial workspace.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      dataService.getCities(),
      dataService.getCategories(),
      dataService.getDestinations({ includeAllStatuses: true }),
      dataService.getSubmissions(),
    ])
      .then(([c, cat, dest, subs]) => {
        if (!active) return
        setCities(c)
        setCategories(cat)
        setDestinations(dest)
        setSubmissions(subs)
        setLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Unable to load editorial workspace.')
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filteredDestinations = useMemo(() => {
    const q = search.trim().toLowerCase()
    return destinations.filter((d) => {
      if (cityFilter !== 'all' && d.city_slug !== cityFilter) return false
      if (categoryFilter !== 'all' && d.category_slug !== categoryFilter) return false
      if (statusFilter !== 'all' && d.status !== statusFilter) return false
      if (q) {
        const hay = `${d.name} ${d.city} ${d.category} ${d.neighborhood} ${d.address}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [destinations, search, cityFilter, categoryFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredDestinations.length / ADMIN_PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const paginatedDestinations = useMemo(() => {
    const start = (currentPage - 1) * ADMIN_PAGE_SIZE
    return filteredDestinations.slice(start, start + ADMIN_PAGE_SIZE)
  }, [filteredDestinations, currentPage])

  const featuredCount = destinations.filter((d) => d.is_featured).length
  const publishedCount = destinations.filter((d) => d.status === 'published').length
  const draftCount = destinations.filter((d) => d.status === 'draft').length

  function openCreateDestination() {
    setEditingDestination(null)
    setFormModalOpen(true)
  }

  function openEditDestination(dest) {
    setEditingDestination(dest)
    setFormModalOpen(true)
  }

  async function handleConfirmDeleteDestination() {
    if (!deleteTarget) return
    try {
      setDeleting(true)
      await dataService.deleteDestination(deleteTarget.id)
      notify('success', `Deleted "${deleteTarget.name}".`)
      setDeleteTarget(null)
      await loadAll()
    } catch (err) {
      notify('error', err.message || 'Failed to delete destination.')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  async function handleTogglePublish(dest) {
    const nextStatus = dest.status === 'published' ? 'draft' : 'published'
    try {
      await dataService.updateDestination(dest.id, { status: nextStatus })
      notify(
        'success',
        nextStatus === 'published'
          ? `Published "${dest.name}" to the public directory.`
          : `Unpublished "${dest.name}" (moved to draft).`
      )
      await loadAll()
    } catch (err) {
      notify('error', err.message || 'Unable to update status.')
    }
  }

  async function handleToggleFlag(dest, field) {
    try {
      await dataService.updateDestination(dest.id, { [field]: !dest[field] })
      await loadAll()
    } catch (err) {
      notify('error', err.message || 'Unable to update flag.')
    }
  }

  async function handleSubmissionStatus(id, status) {
    try {
      await dataService.updateSubmissionStatus(id, status)
      notify('success', `Submission marked as ${status}.`)
      await loadAll()
    } catch (err) {
      notify('error', err.message || 'Unable to update submission.')
    }
  }

  async function handleResetDemo() {
    if (!window.confirm('Restore the original demonstration dataset?')) return
    dataService.resetDemoData()
    await loadAll()
    notify('success', 'Demo dataset restored.')
  }

  return (
    <AdminLayout
      activeSection={section}
      onSelectSection={setSection}
      counts={{
        destinations: destinations.length,
        cities: cities.length,
        categories: categories.length,
        submissions: submissions.filter((s) => s.status === 'new').length,
      }}
      user={user}
      profile={profile}
      isSupabaseMode={isSupabaseMode}
      onAddDestination={openCreateDestination}
      onResetDemo={handleResetDemo}
      onSignOut={signOut}
    >
      {/* Success / Error Toast Notification */}
      {notification && (
        <div
          role="status"
          className={`mb-6 flex items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 text-sm font-medium shadow-sm ${
            notification.type === 'error'
              ? 'border-[#E5B8AA] bg-[#FDF3F0] text-[#8F351C]'
              : 'border-[#CFE0D5] bg-[#E8ECE2] text-[#1B3B2B]'
          }`}
        >
          <span className="flex items-center gap-2.5">
            {notification.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            {notification.message}
          </span>
          <button
            type="button"
            onClick={() => setNotification(null)}
            aria-label="Dismiss notification"
            className="rounded-full p-1 hover:bg-black/5 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6">
          <ErrorState message={error} onRetry={loadAll} />
        </div>
      )}

      {/* ================= 1. OVERVIEW SECTION ================= */}
      {section === 'overview' && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Total Cities',
                value: cities.length,
                sub: 'Active city chapters',
                target: 'cities',
              },
              {
                label: 'Total Destinations',
                value: destinations.length,
                sub: `${publishedCount} published · ${draftCount} drafts`,
                target: 'destinations',
              },
              {
                label: 'Categories',
                value: categories.length,
                sub: 'Discovery themes',
                target: 'categories',
              },
              {
                label: 'Featured Destinations',
                value: featuredCount,
                sub: 'Highlighted on Home',
                target: 'destinations',
              },
            ].map((card) => (
              <button
                key={card.label}
                type="button"
                onClick={() => setSection(card.target)}
                className="group rounded-3xl border border-[#E4DFD5] bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#1B3B2B]/40 cursor-pointer"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                  {card.label}
                </p>
                <p className="mt-2 font-serif-editorial text-4xl font-semibold text-[#1B3B2B]">
                  {card.value}
                </p>
                <div className="mt-3 flex items-center justify-between text-xs text-[#555C57]">
                  <span>{card.sub}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#B86A3C] transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>

          {/* Quick Actions & Recent Destinations */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-3xl border border-[#E4DFD5] bg-white p-6 shadow-sm lg:col-span-8">
              <div className="flex items-center justify-between border-b border-[#EFECE5] pb-4">
                <h2 className="font-serif-editorial text-2xl font-semibold text-[#1C1F1D]">
                  Recent Destinations
                </h2>
                <button
                  type="button"
                  onClick={() => setSection('destinations')}
                  className="text-xs font-semibold text-[#1B3B2B] hover:underline cursor-pointer"
                >
                  Manage all &rarr;
                </button>
              </div>
              <div className="mt-4 divide-y divide-[#EFECE5]">
                {destinations.slice(0, 5).map((d) => (
                  <div key={d.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <EditorialImage
                        src={d.cover_image}
                        fallbackSrc={d.fallback_image}
                        citySlug={d.city_slug}
                        alt={d.name}
                        className="h-11 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#1C1F1D]">{d.name}</p>
                        <p className="text-xs text-[#555C57]">
                          {d.city} · {d.category}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          d.status === 'published'
                            ? 'bg-[#E8ECE2] text-[#1B3B2B]'
                            : 'bg-[#FDF3E7] text-[#B86A3C]'
                        }`}
                      >
                        {d.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPreviewDestination(d)}
                        title="Preview"
                        className="rounded-full border border-[#DDD7CA] p-1.5 text-[#555C57] hover:text-[#1B3B2B] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditDestination(d)}
                        title="Edit"
                        className="rounded-full border border-[#DDD7CA] p-1.5 text-[#1B3B2B] cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 lg:col-span-4">
              <div className="rounded-3xl bg-[#142E22] p-6 text-[#FAF8F4]">
                <h2 className="font-serif-editorial text-2xl font-semibold text-white">
                  Quick Actions
                </h2>
                <p className="mt-1 text-xs text-[#C9D2C5]">
                  Jump straight into publishing or organizing chapters.
                </p>
                <div className="mt-5 space-y-2.5">
                  <button
                    type="button"
                    onClick={openCreateDestination}
                    className="flex w-full items-center justify-between rounded-2xl bg-[#FAF8F4] px-4 py-3 text-xs font-semibold text-[#142E22] hover:bg-[#D9C398] cursor-pointer"
                  >
                    <span>New Destination Entry</span>
                    <Plus className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection('cities')}
                    className="flex w-full items-center justify-between rounded-2xl border border-white/15 bg-[#1B3B2B] px-4 py-3 text-xs font-semibold text-white hover:border-[#D9C398] cursor-pointer"
                  >
                    <span>Manage Cities</span>
                    <ArrowRight className="h-4 w-4 text-[#D9C398]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection('categories')}
                    className="flex w-full items-center justify-between rounded-2xl border border-white/15 bg-[#1B3B2B] px-4 py-3 text-xs font-semibold text-white hover:border-[#D9C398] cursor-pointer"
                  >
                    <span>Manage Categories</span>
                    <ArrowRight className="h-4 w-4 text-[#D9C398]" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= 2. DESTINATIONS SECTION ================= */}
      {section === 'destinations' && (
        <div>
          <div className="mb-6 flex flex-col gap-3 rounded-3xl border border-[#E4DFD5] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E7B63]" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Search destinations, address, locality..."
                className="h-10 w-full rounded-full border border-[#DDD7CA] bg-[#FAF8F4] pl-11 pr-4 text-sm text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <select
                aria-label="Filter destinations by city"
                value={cityFilter}
                onChange={(e) => {
                  setCityFilter(e.target.value)
                  setPage(1)
                }}
                className="h-10 rounded-full border border-[#DDD7CA] bg-[#FAF8F4] px-4 text-xs font-semibold text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none cursor-pointer"
              >
                <option value="all">All Cities</option>
                {cities.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter destinations by category"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value)
                  setPage(1)
                }}
                className="h-10 rounded-full border border-[#DDD7CA] bg-[#FAF8F4] px-4 text-xs font-semibold text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none cursor-pointer"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter destinations by status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setPage(1)
                }}
                className="h-10 rounded-full border border-[#DDD7CA] bg-[#FAF8F4] px-4 text-xs font-semibold text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="h-64 animate-pulse rounded-3xl bg-[#ECE7DD]" />
          ) : (
            <>
              <div className="overflow-hidden rounded-3xl border border-[#E4DFD5] bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#E4DFD5] bg-[#FAF8F4] text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                      <tr>
                        <th className="px-5 py-4">Destination</th>
                        <th className="px-5 py-4">City</th>
                        <th className="px-5 py-4">Status</th>
                        <th className="px-5 py-4">Tags</th>
                        <th className="px-5 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFECE5]">
                      {paginatedDestinations.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-5 py-12 text-center text-sm text-[#555C57]">
                            No destinations matched your current search or filters.
                          </td>
                        </tr>
                      ) : (
                        paginatedDestinations.map((dest) => (
                          <tr key={dest.id} className="hover:bg-[#FAF8F4]/60">
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3.5">
                                <EditorialImage
                                  src={dest.cover_image}
                                  fallbackSrc={dest.fallback_image}
                                  citySlug={dest.city_slug}
                                  alt={dest.name}
                                  className="h-12 w-14 shrink-0 rounded-xl object-cover"
                                />
                                <div>
                                  <p className="font-semibold text-[#1C1F1D]">{dest.name}</p>
                                  <p className="text-xs text-[#555C57]">
                                    {dest.category} · {dest.neighborhood}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-4 font-medium text-[#1C1F1D]">{dest.city}</td>
                            <td className="px-5 py-4">
                              <button
                                type="button"
                                onClick={() => handleTogglePublish(dest)}
                                title={
                                  dest.status === 'published'
                                    ? 'Click to unpublish (draft)'
                                    : 'Click to publish'
                                }
                                className={`rounded-full px-3 py-1 text-[11px] font-semibold capitalize transition cursor-pointer ${
                                  dest.status === 'published'
                                    ? 'bg-[#E8ECE2] text-[#1B3B2B] hover:bg-[#D8E2D0]'
                                    : 'bg-[#FDF3E7] text-[#B86A3C] hover:bg-[#FAE6CE]'
                                }`}
                              >
                                {dest.status === 'published' ? 'Published' : 'Draft · Publish'}
                              </button>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleToggleFlag(dest, 'is_hidden_gem')}
                                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                                    dest.is_hidden_gem
                                      ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                                      : 'bg-[#F2EFE9] text-[#555C57]'
                                  }`}
                                >
                                  Hidden Gem
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleFlag(dest, 'is_featured')}
                                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                                    dest.is_featured
                                      ? 'bg-[#B86A3C] text-white'
                                      : 'bg-[#F2EFE9] text-[#555C57]'
                                  }`}
                                >
                                  Featured
                                </button>
                              </div>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setPreviewDestination(dest)}
                                  title="Preview destination"
                                  className="rounded-full border border-[#DDD7CA] p-2 text-[#555C57] hover:border-[#1B3B2B] hover:text-[#1B3B2B] cursor-pointer"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditDestination(dest)}
                                  title="Edit destination"
                                  className="rounded-full border border-[#DDD7CA] p-2 text-[#1B3B2B] hover:bg-[#E8ECE2] cursor-pointer"
                                >
                                  <Edit3 className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(dest)}
                                  title="Delete destination"
                                  className="rounded-full border border-[#DDD7CA] p-2 text-[#B86A3C] hover:bg-[#FDF3F0] cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <Pagination
                page={currentPage}
                totalPages={totalPages}
                totalItems={filteredDestinations.length}
                pageSize={ADMIN_PAGE_SIZE}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      )}

      {/* ================= 3. CITIES SECTION ================= */}
      {section === 'cities' && (
        <CityManager
          cities={cities}
          destinations={destinations}
          onRefresh={loadAll}
          onNotify={notify}
        />
      )}

      {/* ================= 4. CATEGORIES SECTION ================= */}
      {section === 'categories' && (
        <CategoryManager
          categories={categories}
          destinations={destinations}
          onRefresh={loadAll}
          onNotify={notify}
        />
      )}

      {/* ================= 5. SUBMISSIONS SECTION ================= */}
      {section === 'submissions' && (
        <div className="space-y-4">
          {submissions.length === 0 ? (
            <div className="rounded-3xl border border-[#E4DFD5] bg-white p-12 text-center text-sm text-[#555C57]">
              No messages or hidden gem tips received yet.
            </div>
          ) : (
            submissions.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E4DFD5] bg-white p-6 shadow-sm sm:flex-row sm:items-start"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                        sub.submission_type === 'suggest_gem'
                          ? 'bg-[#E8ECE2] text-[#1B3B2B]'
                          : 'bg-[#F2EFE9] text-[#555C57]'
                      }`}
                    >
                      {sub.submission_type === 'suggest_gem' && (
                        <Sparkles className="h-3 w-3 text-[#B86A3C]" />
                      )}
                      {sub.submission_type === 'suggest_gem' ? 'Hidden Gem Tip' : 'General Note'}
                    </span>
                    <span className="rounded-full border border-[#DDD7CA] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#555C57]">
                      {sub.status}
                    </span>
                    {sub.city && (
                      <span className="text-xs font-medium text-[#B86A3C]">{sub.city}</span>
                    )}
                  </div>

                  {sub.place_name && (
                    <h3 className="font-serif-editorial text-2xl font-semibold text-[#1C1F1D]">
                      {sub.place_name}{' '}
                      {sub.category && (
                        <span className="font-sans text-sm font-normal text-[#555C57]">
                          ({sub.category})
                        </span>
                      )}
                    </h3>
                  )}

                  <p className="text-sm leading-relaxed text-[#363B37]">{sub.message}</p>
                  <p className="text-xs text-[#6E7B63]">
                    From <strong>{sub.name}</strong> ({sub.email})
                  </p>
                </div>

                <div className="flex shrink-0 gap-2">
                  {['new', 'reviewed', 'published'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleSubmissionStatus(sub.id, st)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition cursor-pointer ${
                        sub.status === st
                          ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                          : 'border border-[#DDD7CA] bg-[#FAF8F4] text-[#555C57] hover:border-[#1B3B2B]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Destination Form Modal (Add / Edit) */}
      {formModalOpen && (
        <DestinationFormModal
          key={editingDestination?.id || 'new'}
          open={formModalOpen}
          destination={editingDestination}
          cities={cities}
          categories={categories}
          onClose={() => setFormModalOpen(false)}
          onSaved={loadAll}
          onNotify={notify}
        />
      )}

      {/* In-App Preview Modal */}
      <DestinationPreviewModal
        destination={previewDestination}
        onClose={() => setPreviewDestination(null)}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name}"?`}
        message="This will permanently remove the destination and its gallery metadata from GO BEYOND."
        busy={deleting}
        onConfirm={handleConfirmDeleteDestination}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminLayout>
  )
}
