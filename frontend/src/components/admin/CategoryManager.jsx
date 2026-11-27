import { useState } from 'react'
import { Edit3, ImagePlus, Plus, Trash2, X } from 'lucide-react'
import { dataService } from '../../services/dataService'
import CategoryIcon from '../common/CategoryIcon'
import ConfirmDialog from './ConfirmDialog'

const ICON_OPTIONS = ['Compass', 'Utensils', 'Palette', 'Landmark', 'Mountain', 'Sparkles']

const EMPTY_CATEGORY = {
  name: '',
  description: '',
  icon: 'Compass',
  accent_label: 'Curated',
  cover_image: '',
}

export default function CategoryManager({ categories, destinations, onRefresh, onNotify }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCat, setEditingCat] = useState(null)
  const [form, setForm] = useState(EMPTY_CATEGORY)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  function openCreate() {
    setEditingCat(null)
    setForm(EMPTY_CATEGORY)
    setFormError('')
    setModalOpen(true)
  }

  function openEdit(cat) {
    setEditingCat(cat)
    setFormError('')
    setForm({
      name: cat.name || '',
      description: cat.description || '',
      icon: cat.icon || cat.icon_name || 'Compass',
      accent_label: cat.accent_label || 'Curated',
      cover_image: cat.cover_image || '',
    })
    setModalOpen(true)
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setUploading(true)
      const res = await dataService.uploadDestinationPhoto(file, 'categories')
      setForm((prev) => ({ ...prev, cover_image: res.url }))
      onNotify('success', 'Category cover image uploaded.')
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
    if (!form.name.trim() || !form.description.trim()) {
      setFormError('Category name and description are required.')
      return
    }

    try {
      setSaving(true)
      if (editingCat) {
        await dataService.updateCategory(editingCat.id, form)
        onNotify('success', `Updated category "${form.name}".`)
      } else {
        await dataService.createCategory(form)
        onNotify('success', `Created category "${form.name}".`)
      }
      setModalOpen(false)
      await onRefresh()
    } catch (err) {
      setFormError(err.message || 'Unable to save category.')
    } finally {
      setSaving(false)
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    try {
      setDeleting(true)
      await dataService.deleteCategory(deleteTarget.id)
      onNotify('success', `Deleted category "${deleteTarget.name}".`)
      setDeleteTarget(null)
      await onRefresh()
    } catch (err) {
      onNotify('error', err.message || 'Unable to delete category.')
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
            Discovery Categories ({categories.length})
          </h2>
          <p className="text-xs text-[#555C57]">
            Organize destinations by travel theme, icon, and cover photography.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1B3B2B] px-5 text-xs font-semibold text-[#FAF8F4] transition hover:bg-[#142E22] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#E4DFD5] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E4DFD5] bg-[#FAF8F4] text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
              <tr>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Accent</th>
                <th className="px-5 py-4">Description</th>
                <th className="px-5 py-4">Destinations</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {categories.map((cat) => {
                const count = destinations.filter(
                  (d) => d.category_id === cat.id || d.category_slug === cat.slug
                ).length
                return (
                  <tr key={cat.id} className="hover:bg-[#FAF8F4]/60">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8ECE2] text-[#1B3B2B]">
                          <CategoryIcon name={cat.icon} className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="font-semibold text-[#1C1F1D]">{cat.name}</p>
                          <p className="text-xs text-[#6E7B63]">/{cat.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#B86A3C]">
                      {cat.accent_label}
                    </td>
                    <td className="px-5 py-4 max-w-md text-xs text-[#555C57]">
                      <p className="line-clamp-2">{cat.description}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-[#F2EFE9] px-3 py-1 text-xs font-semibold text-[#1C1F1D]">
                        {count} spots
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          title="Edit category"
                          className="rounded-full border border-[#DDD7CA] p-2 text-[#1B3B2B] hover:bg-[#E8ECE2] cursor-pointer"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          title="Delete category"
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

      {/* Add / Edit Category Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#142E22]/60 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#E4DFD5] bg-[#FAF8F4] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E4DFD5] pb-4">
              <h3 className="font-serif-editorial text-3xl font-semibold text-[#1C1F1D]">
                {editingCat ? `Edit ${editingCat.name}` : 'Add New Category'}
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

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                    Icon
                  </label>
                  <select
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
                  >
                    {ICON_OPTIONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                    Accent Label
                  </label>
                  <input
                    type="text"
                    value={form.accent_label}
                    onChange={(e) => setForm({ ...form, accent_label: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
                  />
                </div>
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

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E7B63]">
                    Cover Image URL
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B2B] hover:underline cursor-pointer">
                    <ImagePlus className="h-3.5 w-3.5" />
                    {uploading ? 'Uploading...' : 'Upload Cover'}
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
                  value={form.cover_image}
                  onChange={(e) => setForm({ ...form, cover_image: e.target.value })}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-2xl border border-[#DDD7CA] bg-white px-4 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
                />
                {form.cover_image && (
                  <img
                    src={form.cover_image}
                    alt="Category preview"
                    className="mt-3 h-24 w-40 rounded-2xl border border-[#E4DFD5] object-cover"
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
                  {saving ? 'Saving...' : editingCat ? 'Save Category' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Remove "${deleteTarget?.name}"?`}
        message="Categories with active destinations cannot be removed until those destinations are reassigned."
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
