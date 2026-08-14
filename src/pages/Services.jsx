import { useEffect, useState } from 'react'
import {
  Coffee,
  GraduationCap,
  Package,
  PartyPopper,
  ShoppingBag,
  UtensilsCrossed,
  Wifi,
} from 'lucide-react'
import { fetchServices } from '../lib/servicesApi'

const iconMap = { Coffee, UtensilsCrossed, GraduationCap, Package, PartyPopper, Wifi, ShoppingBag }

export default function Services() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchServices()
      .then(setItems)
      .catch((err) => setError(err.message || 'Failed to load services.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <section className="bg-coffee-50 py-16 text-center">
        <h1 className="font-display text-4xl font-bold text-coffee-800">Our Services</h1>
        <p className="mx-auto mt-3 max-w-lg text-coffee-700/60">
          More than great coffee — everything you need to brew, celebrate, and work better.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        {error && (
          <p className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
        )}
        {loading ? (
          <p className="py-10 text-center text-coffee-700/50">Loading services...</p>
        ) : items.length === 0 ? (
          <p className="py-10 text-center text-coffee-700/50">No services available yet.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const Icon = iconMap[item.icon] || Coffee
              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white p-7 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="mb-4 inline-block rounded-xl bg-coffee-50 p-3 text-coffee-600">
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-coffee-800">{item.name}</h3>
                  {item.description && (
                    <p className="mt-2 text-sm text-coffee-700/60">{item.description}</p>
                  )}
                  {item.price != null && (
                    <p className="mt-4 font-bold text-gold">From ${Number(item.price).toFixed(2)}</p>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
