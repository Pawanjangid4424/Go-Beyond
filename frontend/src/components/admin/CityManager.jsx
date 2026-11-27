import { useState } from 'react'
import { Edit3, ImagePlus, Plus, Trash2, X } from 'lucide-react'
import { dataService } from '../../services/dataService'
import EditorialImage from '../common/EditorialImage'
import ConfirmDialog from './ConfirmDialog'

const EMPTY_CITY = {
  name: '',
  state: '',
  country: 'India',
  tagline: '',
  description: '',
  image_url: '',
  latitude: '26.9124',
  longitude: '75.7873',
  best_season: 'October – March',
  featured: true,
}

export default function CityManager({ cities, destinations, onRefresh, onNotify }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCity, setEditingCity] = useState(null)
  const [form, setForm] = useState(EMPTY_CITY)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  function openCreate() {
    setEditingCity(null)
    setForm(EMPTY_CITY)
    setFormError('')
    setModalOpen(true)
  }

  function openEdit(city) {
    setEditingCity(city)
    setFormError('')
    setForm({
      name: city.name || '',
      state: city.state || '',
      country: city.country || 'India',
      tagline: city.tagline || '',
      description: city.description || '',
      image_url: city.image_url || city.hero_image || '',
      latitude: String(city.latitude ?? city.lat ?? ''),
      longitude: String(city.longitude ?? city.lng ?? ''),
      best_season: city.best_season || 'October – March',
      featured: city.featured ?? true,
    })
    setModalOpen(true)
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setUploading(true)
      const res = await dataService.uploadDestinationPhoto(file, 'cities')
      setForm((prev) => ({ ...prev, image_url: res.url }))
      onNotify('success', 'City image uploaded and ready.')
    } catch (err) {
      setFormError(err.message || 'Image upload failed.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    if (!form.name.trim() || !form.state.trim() || !form.description.trim()) {
      setFormError('City name, state, and description are required.')
      return
    }
    const lat = Number(form.latitude)
    const lng = Number(form.longitude)
    if (Number.isNaN(lat) || lat < -90 || lat > 90 || Number.isNaN(lng) || lng < -180 || lng > 180) {
      setFormError('Please provide valid latitude (-90 to 90) and longitude (-180 to 180).')
      return
    }

    try {
      setSaving(true)
      if (editingCity) {
        await dataService.updateCity(editingCity.id, form)
        onNotify('success', `Updated city "${form.name}".`)
      } else {
        await dataService.createCity(form)
        onNotify('success', `Added city "${form.name}".`)
      }
      setModalOpen(false)
      await onRefresh()
    } catch (err) {
      setFormError(err.message || 'Unable to save city.')
    } finally {
      setSaving(false)
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    try {
      setDeleting(true)
      await dataService.deleteCity(deleteTarget.id)
      onNotify('success', `Deleted city "${deleteTarget.name}".`)
      setDeleteTarget(null)
      await onRefresh()
    } catch (err) {
      onNotify('error', err.message || 'Unable to delete city.')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif-editorial text-2xl font-semibold text-[#1C1F1D]">
            Cities Directory ({cities.length})
          </h2>
          <p className="text-xs text-[#555C57]">
            Manage city chapters, coordinates, and hero imagery.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1B3B2B] px-5 text-xs font-semibold text-[#FAF8F4] transition hover:bg-[#142E22] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add City
        </button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#E4DFD5] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E4DFD5] bg-[#FAF8F4] text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
              <tr>
                <th className="px-5 py-4">City</th>
                <th className="px-5 py-4">Region</th>
                <th className="px-5 py-4">Best Season</th>
                <th className="px-5 py-4">Destinations</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {cities.map((city) => {
                const count = destinations.filter(
                  (d) => d.city_id === city.id || d.city_slug === city.slug
                ).length
                return (
                  <tr key={city.id} className="hover:bg-[#FAF8F4]/60">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3.5">
                        <EditorialImage
                          src={city.image_url}
                          citySlug={city.slug}
                          alt={city.name}
                          className="h-12 w-16 shrink-0 rounded-xl object-cover"
                        />
                        <div>
                          <p className="font-semibold text-[#1C1F1D]">{city.name}</p>
                          <p className="text-xs text-[#6E7B63]">/{city.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[#555C57]">
                      {city.state}, {city.country}
                    </td>
                    <td className="px-5 py-4 text-[#555C57]">{city.best_season}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-[#E8ECE2] px-3 py-1 text-xs font-semibold text-[#1B3B2B]">
                        {count} spots
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(city)}
                          title="Edit city"
                          className="rounded-full border border-[#DDD7CA] p-2 text-[#1B3B2B] hover:bg-[#E8ECE2] cursor-pointer"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(city)}
                          title="Delete city"
                          className="rounded-full border border-[#DDD7CA] p-2 text-[#B86A3C] hover:bg-[#FDF3F0] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit City Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#142E22]/60 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#E4DFD5] bg-[#FAF8F4] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E4DFD5] pb-4">
              <h3 className="font-serif-editorial text-3xl font-semibold text-[#1C1F1D]">
                {editingCity ? `Edit ${editingCity.name}` : 'Add New City'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full bg-white p-2 text-[#555C57] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {formError && (
                <div className="rounded-2xl border border-[#E5B8AA] bg-[#FDF3F0] px-4 py-3 text-sm text-[#8F351C]">
                  {formError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                    City Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                    Country
                  </label>
                  <input
                    type="text"
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                  Editorial Tagline
                </label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={form.latitude}
                    onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-3 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={form.longitude}
                    onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-3 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                    Best Season
                  </label>
                  <input
                    type="text"
                    value={form.best_season}
                    onChange={(e) => setForm({ ...form, best_season: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-3 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                    City Hero Image
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B2B] hover:underline cursor-pointer">
                    <ImagePlus className="h-3.5 w-3.5" />
                    {uploading ? 'Uploading...' : 'Upload Image'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  placeholder="https://... or /images/city-jaipur.jpg"
                  className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
                />
                {form.image_url && (
                  <img
                    src={form.image_url}
                    alt="City preview"
                    className="mt-3 h-28 w-44 rounded-2xl border border-[#E4DFD5] object-cover"
                  />
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-[#E4DFD5] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-[#DDD7CA] bg-white px-5 py-2.5 text-xs font-semibold text-[#555C57] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-[#1B3B2B] px-6 py-2.5 text-xs font-semibold text-[#FAF8F4] hover:bg-[#142E22] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingCity ? 'Save City' : 'Create City'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name}"?`}
        message="This will remove the city chapter from GO BEYOND. Cities with linked destinations must be cleared first."
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
