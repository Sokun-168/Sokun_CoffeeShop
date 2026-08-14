import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Ban, CheckCircle2, Clock, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { fetchMenuItems } from '../lib/menuApi'
import { cancelOrder, deleteOrder, fetchMyOrders, placeOrder } from '../lib/ordersApi'
import { imgUrl } from '../lib/imgUrl'

const statusStyles = {
  pending: { label: 'Pending', icon: Clock, className: 'bg-amber-50 text-amber-600' },
  completed: { label: 'Completed', icon: CheckCircle2, className: 'bg-green-50 text-green-600' },
  cancelled: { label: 'Cancelled', icon: Ban, className: 'bg-coffee-50 text-coffee-700/50' },
}

export default function Order() {
  const { user } = useAuth()
  const [tab, setTab] = useState('shop')

  // Shop tab state
  const [menuItems, setMenuItems] = useState([])
  const [menuLoading, setMenuLoading] = useState(true)
  const [menuError, setMenuError] = useState('')
  const [cart, setCart] = useState([])
  const [placing, setPlacing] = useState(false)
  const [placeError, setPlaceError] = useState('')
  const [placedOrder, setPlacedOrder] = useState(null)

  // History tab state
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [ordersError, setOrdersError] = useState('')

  useEffect(() => {
    fetchMenuItems()
      .then(setMenuItems)
      .catch((err) => setMenuError(err.message || 'Failed to load the menu.'))
      .finally(() => setMenuLoading(false))
  }, [])

  useEffect(() => {
    if (tab !== 'history' || !user) return
    loadOrders()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, user])

  async function loadOrders() {
    setOrdersLoading(true)
    setOrdersError('')
    try {
      setOrders(await fetchMyOrders(user.id))
    } catch (err) {
      setOrdersError(err.message || 'Failed to load your orders.')
    } finally {
      setOrdersLoading(false)
    }
  }

  function addToCart(item) {
    setPlacedOrder(null)
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id)
      if (existing) {
        return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c))
      }
      return [...prev, { id: item.id, name: item.name, price: Number(item.price), qty: 1 }]
    })
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((c) => c.id !== id))
  }

  const total = cart.reduce((sum, c) => sum + c.price * c.qty, 0)

  async function handlePlaceOrder() {
    if (!user || cart.length === 0) return
    setPlacing(true)
    setPlaceError('')
    try {
      const order = await placeOrder(user.id, cart)
      setPlacedOrder(order)
      setCart([])
    } catch (err) {
      setPlaceError(err.message || 'Failed to place order.')
    } finally {
      setPlacing(false)
    }
  }

  async function handleCancel(order) {
    try {
      const updated = await cancelOrder(order.id)
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, ...updated } : o)))
    } catch (err) {
      setOrdersError(err.message || 'Failed to cancel order.')
    }
  }

  async function handleDelete(order) {
    if (!confirm('Delete this order permanently?')) return
    try {
      await deleteOrder(order.id)
      setOrders((prev) => prev.filter((o) => o.id !== order.id))
    } catch (err) {
      setOrdersError(err.message || 'Failed to delete order.')
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="mb-2 font-display text-4xl font-bold text-coffee-800">Order Online</h1>
      <p className="mb-8 text-coffee-700/60">
        Build your order below, then check out — track and manage past orders in{' '}
        <button
          onClick={() => setTab('history')}
          className="font-semibold text-coffee-600 hover:underline"
        >
          My Orders
        </button>
        .
      </p>

      <div className="mb-8 flex gap-2 border-b border-coffee-100">
        {[
          { id: 'shop', label: 'New Order' },
          { id: 'history', label: 'My Orders' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              tab === t.id
                ? 'border-coffee-600 text-coffee-800'
                : 'border-transparent text-coffee-700/50 hover:text-coffee-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'shop' && (
        <div className="grid gap-8 md:grid-cols-3">
          <div className="md:col-span-2">
            {menuError && (
              <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                {menuError}
              </p>
            )}
            {menuLoading ? (
              <p className="py-10 text-center text-coffee-700/50">Loading menu...</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {menuItems.map((item) => (
                  <div key={item.id} className="rounded-xl bg-white p-4 shadow-md">
                    <img
                      src={imgUrl(item.image_url)}
                      alt={item.name}
                      className="mb-3 h-32 w-full rounded-lg object-cover"
                    />
                    <h2 className="font-display font-bold text-coffee-800">{item.name}</h2>
                    <p className="text-coffee-700/60">${Number(item.price).toFixed(2)}</p>
                    <button
                      onClick={() => addToCart(item)}
                      className="mt-3 w-full rounded-lg bg-coffee-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-coffee-700"
                    >
                      Add To Cart
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="h-fit rounded-xl bg-white p-6 shadow-md">
            <h2 className="mb-4 font-display text-xl font-bold text-coffee-800">Shopping Cart</h2>

            {placedOrder && (
              <p className="mb-4 flex items-center gap-2 rounded-lg bg-green-50 px-4 py-2.5 text-sm text-green-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" /> Order placed! View it under
                &ldquo;My Orders&rdquo;.
              </p>
            )}
            {placeError && (
              <p className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600 break-words">
                {placeError}
              </p>
            )}

            {cart.length === 0 ? (
              <p className="text-sm text-coffee-700/50">Your cart is empty.</p>
            ) : (
              <ul className="space-y-2">
                {cart.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between border-b border-coffee-50 pb-2 text-sm"
                  >
                    <span>
                      {c.name} × {c.qty} — ${(c.price * c.qty).toFixed(2)}
                    </span>
                    <button
                      onClick={() => removeFromCart(c.id)}
                      aria-label={`Remove ${c.name}`}
                      className="text-coffee-700/40 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <h3 className="mt-4 text-right font-bold text-coffee-800">
              Total: ${total.toFixed(2)}
            </h3>

            {!user ? (
              <p className="mt-4 rounded-lg bg-coffee-50 px-4 py-3 text-center text-sm text-coffee-700/70">
                <Link to="/login" className="font-semibold text-coffee-600 hover:underline">
                  Log in
                </Link>{' '}
                to check out.
              </p>
            ) : (
              <button
                onClick={handlePlaceOrder}
                disabled={cart.length === 0 || placing}
                className="mt-4 w-full rounded-full bg-coffee-600 py-3 text-sm font-bold text-white transition-colors hover:bg-coffee-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {placing ? 'Placing Order...' : 'Place Order'}
              </button>
            )}
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div>
          {!user ? (
            <p className="rounded-lg bg-coffee-50 px-4 py-6 text-center text-coffee-700/70">
              <Link to="/login" className="font-semibold text-coffee-600 hover:underline">
                Log in
              </Link>{' '}
              to see your order history.
            </p>
          ) : ordersError ? (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{ordersError}</p>
          ) : ordersLoading ? (
            <p className="py-10 text-center text-coffee-700/50">Loading your orders...</p>
          ) : orders.length === 0 ? (
            <p className="py-10 text-center text-coffee-700/50">
              No orders yet — place one from the &ldquo;New Order&rdquo; tab.
            </p>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const status = statusStyles[order.status] || statusStyles.pending
                const StatusIcon = status.icon
                return (
                  <div key={order.id} className="rounded-xl bg-white p-5 shadow-md">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs text-coffee-700/50">
                          {new Date(order.created_at).toLocaleString()}
                        </p>
                        <p className="font-display text-lg font-bold text-coffee-800">
                          ${Number(order.total).toFixed(2)}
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
                          {item.name} × {item.quantity} — $
                          {(item.price * item.quantity).toFixed(2)}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 flex justify-end gap-2">
                      {order.status === 'pending' && (
                        <button
                          onClick={() => handleCancel(order)}
                          className="rounded-full border border-coffee-200 px-4 py-1.5 text-xs font-semibold text-coffee-700 hover:bg-coffee-50"
                        >
                          Cancel Order
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(order)}
                        className="rounded-full border border-red-100 px-4 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
