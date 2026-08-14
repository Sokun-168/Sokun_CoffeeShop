import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { createMenuItem, deleteMenuItem, fetchMenuItems, updateMenuItem } from '../../lib/menuApi'
import { imgUrl } from '../../lib/imgUrl'

const categories = ['coffee', 'tea', 'bakery', 'desserts']

const emptyForm = {
  name: '',
  description: '',
  price: '',
  image_url: '',
  category: 'coffee',
  sort_order: 0,
}

export default function AdminMenuItems() {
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
      setItems(await fetchMenuItems())
    } catch (err) {
      setError(err.message || 'Failed to load menu items.')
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
      name: item.name,
      description: item.description || '',
      price: item.price,
      image_url: item.image_url || '',
      category: item.category,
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
        name: form.name.trim(),
        description: form.description.trim(),
        price: parseFloat(form.price) || 0,
        image_url: form.image_url.trim(),
        category: form.category,
        sort_order: parseInt(form.sort_order, 10) || 0,
      }
      if (editingId) {
        const updated = await updateMenuItem(editingId, payload)
        setItems((prev) => prev.map((i) => (i.id === editingId ? updated : i)))
      } else {
        const created = await createMenuItem(payload)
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
    if (!confirm(`Delete "${item.name}"? This can't be undone.`)) return
    try {
      await deleteMenuItem(item.id)
      setItems((prev) => prev.filter((i) => i.id !== item.id))
    } catch (err) {
      setError(err.message || 'Failed to delete item.')
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-coffee-800">Menu Items</h2>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 rounded-full bg-coffee-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-coffee-700"
        >
          <Plus className="h-4 w-4" /> Add Item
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
              {editingId ? 'Edit Item' : 'New Item'}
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
              <label className="mb-1 block text-sm font-semibold text-coffee-800">Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-coffee-100 px-3 py-2 outline-none focus:border-coffee-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-coffee-800">
                Price (USD)
              </label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full rounded-lg border border-coffee-100 px-3 py-2 outline-none focus:border-coffee-400"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-coffee-800">
              Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-coffee-100 px-3 py-2 outline-none focus:border-coffee-400"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-semibold text-coffee-800">
                Image path or URL
              </label>
              <input
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                placeholder="/images/espresso.png or https://..."
                className="w-full rounded-lg border border-coffee-100 px-3 py-2 outline-none focus:border-coffee-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-coffee-800">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-lg border border-coffee-100 px-3 py-2 outline-none focus:border-coffee-400"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c[0].toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
            </div>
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
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Item'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="py-10 text-center text-coffee-700/50">Loading menu items...</p>
      ) : items.length === 0 ? (
        <p className="py-10 text-center text-coffee-700/50">
          No menu items yet — click &ldquo;Add Item&rdquo; to create one.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-coffee-100">
          <table className="w-full text-left text-sm">
            <thead className="bg-coffee-50 text-coffee-700/70">
              <tr>
                <th className="px-4 py-3 font-semibold">Item</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody className="divide-y divide-coffee-100">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="flex items-center gap-3 px-4 py-3">
                    {item.image_url && (
                      <img
                        src={imgUrl(item.image_url)}
                        alt={item.name}
                        className="h-10 w-10 rounded-md object-cover"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-coffee-800">{item.name}</p>
                      <p className="line-clamp-1 text-xs text-coffee-700/50">
                        {item.description}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3 capitalize text-coffee-700/70">{item.category}</td>
                  <td className="px-4 py-3 font-semibold text-coffee-700">
                    ${Number(item.price).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEdit(item)}
                        aria-label={`Edit ${item.name}`}
                        className="rounded-lg p-2 text-coffee-700/60 hover:bg-coffee-50 hover:text-coffee-700"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item)}
                        aria-label={`Delete ${item.name}`}
                        className="rounded-lg p-2 text-coffee-700/60 hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
