import { useEffect, useState } from 'react'
import {
  Coffee,
  GraduationCap,
  Package,
  PartyPopper,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  Wifi,
  X,
} from 'lucide-react'
import {
  createService,
  deleteService,
  fetchServices,
  updateService,
} from '../../lib/servicesApi'

const iconOptions = [
  { value: 'Coffee', label: 'Coffee', Icon: Coffee },
  { value: 'UtensilsCrossed', label: 'Catering', Icon: UtensilsCrossed },
  { value: 'GraduationCap', label: 'Training', Icon: GraduationCap },
  { value: 'Package', label: 'Delivery', Icon: Package },
  { value: 'PartyPopper', label: 'Events', Icon: PartyPopper },
  { value: 'Wifi', label: 'Wi-Fi', Icon: Wifi },
  { value: 'ShoppingBag', label: 'Retail', Icon: ShoppingBag },
]

const iconMap = Object.fromEntries(iconOptions.map((o) => [o.value, o.Icon]))

const emptyForm = { name: '', description: '', icon: 'Coffee', price: '', sort_order: 0 }

export default function AdminServices() {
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
      setItems(await fetchServices())
    } catch (err) {
      setError(
        err.message ||
          'Failed to load services. Check your Supabase setup (see supabase/services_forms_schema.sql).',
      )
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
      icon: item.icon || 'Coffee',
      price: item.price ?? '',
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
        icon: form.icon,
        price: form.price === '' ? null : parseFloat(form.price) || 0,
        sort_order: parseInt(form.sort_order, 10) || 0,
      }
      if (editingId) {
        const updated = await updateService(editingId, payload)
        setItems((prev) => prev.map((i) => (i.id === editingId ? updated : i)))
      } else {
        const created = await createService(payload)
        setItems((prev) => [...prev, created])
      }
      closeForm()
    } catch (err) {
      setError(err.message || 'Failed to save service.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(item) {
    if (!confirm(`Delete "${item.name}"? This can't be undone.`)) return
    try {
      await deleteService(item.id)
      setItems((prev) => prev.filter((i) => i.id !== item.id))
    } catch (err) {
      setError(err.message || 'Failed to delete service.')
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-coffee-800">Services</h2>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 rounded-full bg-coffee-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-coffee-700"
        >
          <Plus className="h-4 w-4" /> Add Service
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
              {editingId ? 'Edit Service' : 'New Service'}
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
              <label className="mb-1 block text-sm font-semibold text-coffee-800">Icon</label>
              <select
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className="w-full rounded-lg border border-coffee-100 px-3 py-2 outline-none focus:border-coffee-400"
              >
                {iconOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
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
            <div>
              <label className="mb-1 block text-sm font-semibold text-coffee-800">
                Price (USD) — optional
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="e.g. 25.00 or leave blank"
                className="w-full rounded-lg border border-coffee-100 px-3 py-2 outline-none focus:border-coffee-400"
              />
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
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Service'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="py-10 text-center text-coffee-700/50">Loading services...</p>
      ) : items.length === 0 ? (
        <p className="py-10 text-center text-coffee-700/50">
          No services yet — click &ldquo;Add Service&rdquo; to create one.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const Icon = iconMap[item.icon] || Coffee
            return (
              <div key={item.id} className="rounded-xl border border-coffee-100 bg-white p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-coffee-50 p-2.5 text-coffee-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-coffee-800">{item.name}</p>
                    <p className="text-xs text-coffee-700/50">
                      {item.price != null ? `$${Number(item.price).toFixed(2)}` : 'No price set'}
                    </p>
                  </div>
                </div>
                {item.description && (
                  <p className="mt-3 line-clamp-2 text-sm text-coffee-700/60">
                    {item.description}
                  </p>
                )}
                <div className="mt-4 flex justify-end gap-2">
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
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
