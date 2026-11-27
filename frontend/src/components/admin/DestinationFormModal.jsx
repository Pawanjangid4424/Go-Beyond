import { useState } from 'react'
import { ImagePlus, Trash2, UploadCloud, X } from 'lucide-react'
import { dataService } from '../../services/dataService'

const EMPTY_FORM = {
  name: '',
  city_slug: 'jaipur',
  category_slug: 'hidden-gems',
  neighborhood: '',
  address: '',
  latitude: '26.9124',
  longitude: '75.7873',
  best_time_to_visit: '6:30 AM – 8:30 AM',
  ideal_duration: '1.5 Hours',
  entry_fee: 'Free Entry',
  opening_hours: 'Sunrise – Sunset',
  short_description: '',
  full_description: '',
  highlights: '',
  travel_tips: '',
  cover_image: '',
  gallery_images: [],
  status: 'published',
  is_hidden_gem: true,
  is_featured: false,
  is_unique_experience: false,
}

function buildInitialForm(destination, cities, categories) {
  if (destination) {
    return {
      name: destination.name || '',
      city_slug: destination.city_slug || cities[0]?.slug || 'jaipur',
      category_slug: destination.category_slug || categories[0]?.slug || 'hidden-gems',
      neighborhood: destination.neighborhood || '',
      address: destination.address || '',
      latitude: String(destination.latitude ?? destination.lat ?? ''),
      longitude: String(destination.longitude ?? destination.lng ?? ''),
      best_time_to_visit: destination.best_time_to_visit || destination.best_time || '',
      ideal_duration: destination.ideal_duration || '',
      entry_fee: destination.entry_fee || destination.entry_note || '',
      opening_hours: destination.opening_hours || 'Sunrise – Sunset',
      short_description: destination.short_description || '',
      full_description: destination.full_description || '',
      highlights: (destination.highlights || []).join('\n'),
      travel_tips: (destination.travel_tips || []).join('\n'),
      cover_image: destination.cover_image || '',
      gallery_images: Array.isArray(destination.gallery_images)
        ? destination.gallery_images
        : Array.isArray(destination.gallery)
        ? destination.gallery
        : [],
      status: destination.status || 'published',
      is_hidden_gem: Boolean(destination.is_hidden_gem),
      is_featured: Boolean(destination.is_featured),
      is_unique_experience: Boolean(destination.is_unique_experience),
    }
  }
  const firstCity = cities[0]
  return {
    ...EMPTY_FORM,
    city_slug: firstCity?.slug || 'jaipur',
    category_slug: categories[0]?.slug || 'hidden-gems',
    latitude: String(firstCity?.latitude ?? firstCity?.lat ?? 26.9124),
    longitude: String(firstCity?.longitude ?? firstCity?.lng ?? 75.7873),
  }
}

export default function DestinationFormModal({
  open,
  destination,
  cities,
  categories,
  onClose,
  onSaved,
  onNotify,
}) {
  const [form, setForm] = useState(() => buildInitialForm(destination, cities, categories))
  const [galleryUrlDraft, setGalleryUrlDraft] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const [uploadingGallery, setUploadingGallery] = useState(false)

  if (!open) return null

  async function handleCoverUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setFormError('')
    try {
      setUploadingCover(true)
      const uploaded = await dataService.uploadDestinationPhoto(file, 'covers')
      setForm((prev) => ({
        ...prev,
        cover_image: uploaded.url,
        gallery_images: prev.gallery_images.includes(uploaded.url)
          ? prev.gallery_images
          : [uploaded.url, ...prev.gallery_images],
      }))
      onNotify(
        'success',
        uploaded.storage === 'supabase'
          ? 'Cover photo uploaded to Supabase Storage.'
          : 'Cover photo added in local preview mode.'
      )
    } catch (err) {
      setFormError(err.message || 'Cover image upload failed.')
    } finally {
      setUploadingCover(false)
      e.target.value = ''
    }
  }

  async function handleGalleryUpload(e) {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    setFormError('')
    try {
      setUploadingGallery(true)
      const uploadedUrls = []
      for (const file of files) {
        const res = await dataService.uploadDestinationPhoto(file, 'gallery')
        uploadedUrls.push(res.url)
      }
      setForm((prev) => ({
        ...prev,
        gallery_images: Array.from(new Set([...prev.gallery_images, ...uploadedUrls])),
      }))
      onNotify('success', `Uploaded ${uploadedUrls.length} gallery photo(s).`)
    } catch (err) {
      setFormError(err.message || 'Gallery upload failed.')
    } finally {
      setUploadingGallery(false)
      e.target.value = ''
    }
  }

  function handleAddGalleryUrl() {
    const clean = galleryUrlDraft.trim()
    if (!clean) return
    setForm((prev) => ({
      ...prev,
      gallery_images: prev.gallery_images.includes(clean)
        ? prev.gallery_images
        : [...prev.gallery_images, clean],
    }))
    setGalleryUrlDraft('')
  }

  function handleRemoveGalleryImage(url) {
    setForm((prev) => ({
      ...prev,
      gallery_images: prev.gallery_images.filter((item) => item !== url),
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')

    if (!form.name.trim()) {
      setFormError('Destination name is required.')
      return
    }
    if (form.short_description.trim().length < 15) {
      setFormError('Please provide a short description (at least 15 characters).')
      return
    }
    if (!form.full_description.trim()) {
      setFormError('Full editorial description is required.')
      return
    }
    if (!form.address.trim()) {
      setFormError('Street/neighborhood address is required.')
      return
    }

    const lat = Number(form.latitude)
    const lng = Number(form.longitude)
    if (
      form.latitude === '' ||
      form.longitude === '' ||
      Number.isNaN(lat) ||
      lat < -90 ||
      lat > 90 ||
      Number.isNaN(lng) ||
      lng < -180 ||
      lng > 180
    ) {
      setFormError('Please enter valid latitude (-90 to 90) and longitude (-180 to 180).')
      return
    }

    try {
      setSaving(true)
      if (destination?.id) {
        await dataService.updateDestination(destination.id, form)
        onNotify('success', `Updated "${form.name}".`)
      } else {
        await dataService.createDestination(form)
        onNotify('success', `Created "${form.name}" (${form.status}).`)
      }
      onClose()
      await onSaved()
    } catch (err) {
      setFormError(err.message || 'Unable to save destination.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#142E22]/60 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#E4DFD5] bg-[#FAF8F4] p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E4DFD5] pb-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6E7B63]">
              Destination Editor
            </p>
            <h2 className="font-serif-editorial text-3xl font-semibold text-[#1C1F1D]">
              {destination ? `Edit ${destination.name}` : 'Add New Destination'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="rounded-full bg-white p-2 text-[#555C57] hover:text-[#1C1F1D] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          {formError && (
            <div className="rounded-2xl border border-[#E5B8AA] bg-[#FDF3F0] px-4 py-3 text-sm text-[#8F351C]">
              {formError}
            </div>
          )}

          {/* Core Identity */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                Destination Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Panna Meena ka Kund"
                className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                Neighborhood / Locality
              </label>
              <input
                type="text"
                value={form.neighborhood}
                onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                placeholder="e.g. Amer Old Town"
                className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                City *
              </label>
              <select
                value={form.city_slug}
                onChange={(e) => setForm({ ...form, city_slug: e.target.value })}
                className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
              >
                {cities.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                Category *
              </label>
              <select
                value={form.category_slug}
                onChange={(e) => setForm({ ...form, category_slug: e.target.value })}
                className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          {/* Descriptions */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
              Short Description *
            </label>
            <textarea
              rows={2}
              required
              value={form.short_description}
              onChange={(e) => setForm({ ...form, short_description: e.target.value })}
              placeholder="Concise editorial summary displayed on destination cards..."
              className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
              Full Description *
            </label>
            <textarea
              rows={4}
              required
              value={form.full_description}
              onChange={(e) => setForm({ ...form, full_description: e.target.value })}
              placeholder="Rich story, history, atmosphere, and cultural context..."
              className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          {/* Address & Coordinates */}
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
              Address *
            </label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Street, landmark, city, postal code"
              className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                Latitude *
              </label>
              <input
                type="number"
                step="any"
                required
                value={form.latitude}
                onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-3 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                Longitude *
              </label>
              <input
                type="number"
                step="any"
                required
                value={form.longitude}
                onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-3 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                Best Visiting Time
              </label>
              <input
                type="text"
                value={form.best_time_to_visit}
                onChange={(e) => setForm({ ...form, best_time_to_visit: e.target.value })}
                className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-3 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                Opening Hours
              </label>
              <input
                type="text"
                value={form.opening_hours}
                onChange={(e) => setForm({ ...form, opening_hours: e.target.value })}
                className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-3 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                Entry Fee
              </label>
              <input
                type="text"
                value={form.entry_fee}
                onChange={(e) => setForm({ ...form, entry_fee: e.target.value })}
                placeholder="e.g. Free Entry or ₹50 Indian"
                className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                Ideal Duration
              </label>
              <input
                type="text"
                value={form.ideal_duration}
                onChange={(e) => setForm({ ...form, ideal_duration: e.target.value })}
                placeholder="e.g. 1 – 1.5 Hours"
                className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>
          </div>

          {/* Cover Image Upload & Preview */}
          <div className="rounded-2xl border border-[#E4DFD5] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                Cover Image (Supabase Storage or URL)
              </label>
              <label className="inline-flex items-center gap-1.5 rounded-full bg-[#E8ECE2] px-3.5 py-1.5 text-xs font-semibold text-[#1B3B2B] hover:bg-[#DCE4D3] cursor-pointer">
                <ImagePlus className="h-3.5 w-3.5" />
                {uploadingCover ? 'Uploading...' : 'Upload Cover'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleCoverUpload}
                  disabled={uploadingCover}
                  className="hidden"
                />
              </label>
            </div>
            <input
              type="text"
              value={form.cover_image}
              onChange={(e) => setForm({ ...form, cover_image: e.target.value })}
              placeholder="https://... or upload an image file"
              className="mt-2.5 w-full rounded-xl border border-[#DDD7CA] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1B3B2B] focus:outline-none"
            />
            {form.cover_image && (
              <div className="mt-3 flex items-center gap-4">
                <img
                  src={form.cover_image}
                  alt="Cover preview"
                  className="h-24 w-36 rounded-2xl border border-[#E4DFD5] object-cover"
                />
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, cover_image: '' }))}
                  className="text-xs font-semibold text-[#B86A3C] hover:underline cursor-pointer"
                >
                  Clear cover
                </button>
              </div>
            )}
          </div>

          {/* Image Gallery Upload & Preview */}
          <div className="rounded-2xl border border-[#E4DFD5] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                Image Gallery ({form.gallery_images.length} photos)
              </label>
              <label className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-3.5 py-1.5 text-xs font-semibold text-[#FAF8F4] hover:bg-[#142E22] cursor-pointer">
                <UploadCloud className="h-3.5 w-3.5" />
                {uploadingGallery ? 'Uploading...' : 'Upload Gallery Photos'}
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleGalleryUpload}
                  disabled={uploadingGallery}
                  className="hidden"
                />
              </label>
            </div>

            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={galleryUrlDraft}
                onChange={(e) => setGalleryUrlDraft(e.target.value)}
                placeholder="Or paste an image URL and click Add..."
                className="w-full rounded-xl border border-[#DDD7CA] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#1B3B2B] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddGalleryUrl}
                className="shrink-0 rounded-xl border border-[#1B3B2B] px-4 text-xs font-semibold text-[#1B3B2B] hover:bg-[#1B3B2B] hover:text-white cursor-pointer"
              >
                Add URL
              </button>
            </div>

            {form.gallery_images.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {form.gallery_images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#E4DFD5]"
                  >
                    <img
                      src={url}
                      alt={`Gallery ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryImage(url)}
                      aria-label="Remove gallery photo"
                      className="absolute right-1.5 top-1.5 rounded-full bg-[#142E22]/80 p-1 text-white opacity-90 hover:bg-[#B86A3C] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Travel Tips & Highlights */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                Travel Tips (One per line)
              </label>
              <textarea
                rows={3}
                value={form.travel_tips}
                onChange={(e) => setForm({ ...form, travel_tips: e.target.value })}
                placeholder="Arrive before 8 AM..."
                className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                Highlights (One per line)
              </label>
              <textarea
                rows={3}
                value={form.highlights}
                onChange={(e) => setForm({ ...form, highlights: e.target.value })}
                placeholder="16th-century architecture..."
                className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>
          </div>

          {/* Flags */}
          <div className="flex flex-wrap gap-6 pt-1 text-sm text-[#1C1F1D]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_hidden_gem}
                onChange={(e) => setForm({ ...form, is_hidden_gem: e.target.checked })}
                className="h-4 w-4 accent-[#1B3B2B]"
              />
              Hidden Gem
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                className="h-4 w-4 accent-[#1B3B2B]"
              />
              Featured Destination
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_unique_experience}
                onChange={(e) =>
                  setForm({ ...form, is_unique_experience: e.target.checked })
                }
                className="h-4 w-4 accent-[#1B3B2B]"
              />
              Unique Experience
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-[#E4DFD5] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#DDD7CA] bg-white px-5 py-2.5 text-xs font-semibold text-[#555C57] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingCover || uploadingGallery}
              className="rounded-full bg-[#1B3B2B] px-7 py-2.5 text-xs font-semibold text-[#FAF8F4] hover:bg-[#142E22] disabled:opacity-60 cursor-pointer"
            >
              {saving
                ? 'Saving...'
                : destination
                ? 'Save Changes'
                : 'Save Destination'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
