import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import {
  createGalleryItem,
  deleteGalleryItem,
  fetchGalleryItems,
  updateGalleryItem,
} from '../../lib/galleryApi'
import { imgUrl } from '../../lib/imgUrl'

const tags = ['coffee', 'space', 'treats']

const emptyForm = { title: '', caption: '', image_url: '', tag: 'coffee', sort_order: 0 }

export default function AdminGalleryItems() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  async function load() {
    setLoading(true)
    setError('')
    try {
      setItems(await fetchGalleryItems())
    } catch (err) {
      setError(err.message || 'Failed to load gallery items.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function openAdd() {
    setEditingId(null)
    setForm({ ...emptyForm, sort_order: items.length + 1 })
    setFormOpen(true)
  }

  function openEdit(item) {
    setEditingId(item.id)
    setForm({
      title: item.title,
      caption: item.caption || '',
      image_url: item.image_url,
      tag: item.tag,
      sort_order: item.sort_order ?? 0,
    })
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditingId(null)
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = {
        title: form.title.trim(),
        caption: form.caption.trim(),
        image_url: form.image_url.trim(),
        tag: form.tag,
        sort_order: parseInt(form.sort_order, 10) || 0,
      }
      if (editingId) {
        const updated = await updateGalleryItem(editingId, payload)
        setItems((prev) => prev.map((i) => (i.id === editingId ? updated : i)))
      } else {
        const created = await createGalleryItem(payload)
        setItems((prev) => [...prev, created])
      }
      closeForm()
    } catch (err) {
      setError(err.message || 'Failed to save. Check your Supabase setup (see supabase/schema.sql).')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(item) {
    if (!confirm(`Delete "${item.title}"? This can't be undone.`)) return
    try {
      await deleteGalleryItem(item.id)
      setItems((prev) => prev.filter((i) => i.id !== item.id))
    } catch (err) {
      setError(err.message || 'Failed to delete item.')
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-coffee-800">Gallery Photos</h2>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 rounded-full bg-coffee-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-coffee-700"
        >
          <Plus className="h-4 w-4" /> Add Photo
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600 break-words">
          {error}
        </p>
      )}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 space-y-4 rounded-xl border border-coffee-100 bg-coffee-50 p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-coffee-800">
              {editingId ? 'Edit Photo' : 'New Photo'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className="text-coffee-700/50 hover:text-coffee-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-semibold text-coffee-800">Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-lg border border-coffee-100 px-3 py-2 outline-none focus:border-coffee-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-coffee-800">Tag</label>
              <select
                value={form.tag}
                onChange={(e) => setForm({ ...form, tag: e.target.value })}
                className="w-full rounded-lg border border-coffee-100 px-3 py-2 outline-none focus:border-coffee-400"
              >
                {tags.map((t) => (
                  <option key={t} value={t}>
                    {t[0].toUpperCase() + t.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-coffee-800">Caption</label>
            <input
              value={form.caption}
              onChange={(e) => setForm({ ...form, caption: e.target.value })}
              className="w-full rounded-lg border border-coffee-100 px-3 py-2 outline-none focus:border-coffee-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-coffee-800">
              Image path or URL
            </label>
            <input
              required
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="/images/Cozy_seating.png or https://..."
              className="w-full rounded-lg border border-coffee-100 px-3 py-2 outline-none focus:border-coffee-400"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-full border border-coffee-200 px-4 py-2 text-sm font-semibold text-coffee-700 hover:bg-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-coffee-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-coffee-700 disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Photo'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="py-10 text-center text-coffee-700/50">Loading gallery photos...</p>
      ) : items.length === 0 ? (
        <p className="py-10 text-center text-coffee-700/50">
          No gallery photos yet — click &ldquo;Add Photo&rdquo; to create one.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.id} className="overflow-hidden rounded-xl border border-coffee-100">
              <img src={imgUrl(item.image_url)} alt={item.title} className="h-36 w-full object-cover" />
              <div className="p-3">
                <p className="font-semibold text-coffee-800">{item.title}</p>
                <p className="text-xs capitalize text-coffee-700/50">{item.tag}</p>
                <div className="mt-2 flex justify-end gap-2">
                  <button
                    onClick={() => openEdit(item)}
                    aria-label={`Edit ${item.title}`}
                    className="rounded-lg p-2 text-coffee-700/60 hover:bg-coffee-50 hover:text-coffee-700"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(item)}
                    aria-label={`Delete ${item.title}`}
                    className="rounded-lg p-2 text-coffee-700/60 hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
