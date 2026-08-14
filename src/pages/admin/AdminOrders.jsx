import { useEffect, useMemo, useState } from 'react'
import { Ban, CheckCircle2, Clock, Trash2 } from 'lucide-react'
import { deleteOrder, fetchAllOrders, fetchProfilesByIds, updateOrderStatus } from '../../lib/ordersApi'

const statusOptions = ['pending', 'completed', 'cancelled']

const statusStyles = {
  pending: { label: 'Pending', icon: Clock, className: 'bg-amber-50 text-amber-600' },
  completed: { label: 'Completed', icon: CheckCircle2, className: 'bg-green-50 text-green-600' },
  cancelled: { label: 'Cancelled', icon: Ban, className: 'bg-coffee-50 text-coffee-700/50' },
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [profiles, setProfiles] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const allOrders = await fetchAllOrders()
      setOrders(allOrders)
      setProfiles(await fetchProfilesByIds(allOrders.map((o) => o.user_id)))
    } catch (err) {
      setError(
        err.message ||
          'Failed to load orders. Make sure supabase/orders_schema.sql has been run.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(
    () => (statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter)),
    [orders, statusFilter],
  )

  async function handleStatusChange(order, status) {
    try {
      const updated = await updateOrderStatus(order.id, status)
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, ...updated } : o)))
    } catch (err) {
      setError(err.message || 'Failed to update order status.')
    }
  }

  async function handleDelete(order) {
    if (!confirm('Delete this order permanently?')) return
    try {
      await deleteOrder(order.id)
      setOrders((prev) => prev.filter((o) => o.id !== order.id))
    } catch (err) {
      setError(err.message || 'Failed to delete order.')
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold text-coffee-800">Customer Orders</h2>
        <div className="flex flex-wrap gap-2">
          {['all', ...statusOptions].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize transition-colors ${
                statusFilter === s
                  ? 'bg-coffee-800 text-white'
                  : 'bg-coffee-50 text-coffee-700 hover:bg-coffee-100'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600 break-words">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-10 text-center text-coffee-700/50">Loading orders...</p>
      ) : filtered.length === 0 ? (
        <p className="py-10 text-center text-coffee-700/50">No orders here yet.</p>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const status = statusStyles[order.status] || statusStyles.pending
            const StatusIcon = status.icon
            const customer = profiles[order.user_id]
            return (
              <div key={order.id} className="rounded-xl border border-coffee-100 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-coffee-800">
                      {customer?.display_name || customer?.email || 'Unknown customer'}
                    </p>
                    {customer?.display_name && customer?.email && (
                      <p className="text-xs text-coffee-700/50">{customer.email}</p>
                    )}
                    <p className="mt-1 text-xs text-coffee-700/50">
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                  >
                    <StatusIcon className="h-3.5 w-3.5" /> {status.label}
                  </span>
                </div>

                <ul className="mt-3 space-y-1 border-t border-coffee-50 pt-3 text-sm text-coffee-700/70">
                  {order.order_items?.map((item) => (
                    <li key={item.id}>
                      {item.name} × {item.quantity} — ${(item.price * item.quantity).toFixed(2)}
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="font-display text-lg font-bold text-coffee-800">
                    ${Number(order.total).toFixed(2)}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order, e.target.value)}
                      className="rounded-full border border-coffee-200 px-3 py-1.5 text-xs font-semibold capitalize text-coffee-700 outline-none focus:border-coffee-400"
                    >
                      {statusOptions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleDelete(order)}
                      aria-label="Delete order"
                      className="rounded-lg p-2 text-coffee-700/60 hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
