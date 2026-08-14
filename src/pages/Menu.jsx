import { useEffect, useMemo, useState } from 'react'
import { Search, Star, X } from 'lucide-react'
import { menuCategories, beanOrigins, openingHours, menuStats } from '../data/siteData'
import { fetchMenuItems } from '../lib/menuApi'
import { imgUrl } from '../lib/imgUrl'

export default function Menu() {
  const [active, setActive] = useState('all')
  const [query, setQuery] = useState('')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchMenuItems()
      .then(setItems)
      .catch((err) => setError(err.message || 'Failed to load the menu.'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    const byCategory = active === 'all' ? items : items.filter((item) => item.category === active)
    const q = query.trim().toLowerCase()
    if (!q) return byCategory
    return byCategory.filter(
      (item) =>
        item.name.toLowerCase().includes(q) || item.description?.toLowerCase().includes(q),
    )
  }, [items, active, query])

  return (
    <div>
      {/* Header */}
      <section className="bg-coffee-50 py-16 text-center">
        <h1 className="font-display text-4xl font-bold text-coffee-800">Our Menu</h1>
        <p className="mx-auto mt-3 max-w-lg text-coffee-700/60">
          Freshly prepared drinks and snacks made with premium ingredients.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-2 px-6">
          {menuCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActive(cat.id)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                active === cat.id
                  ? 'bg-coffee-800 text-white'
                  : 'bg-white text-coffee-700 hover:bg-coffee-100'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative mx-auto mt-6 max-w-md px-6">
          <Search className="pointer-events-none absolute left-9 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee-700/40" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the menu..."
            className="w-full rounded-full border border-coffee-100 bg-white py-2.5 pl-11 pr-10 text-sm text-coffee-800 outline-none placeholder:text-coffee-700/40 focus:border-coffee-400"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-9 top-1/2 -translate-y-1/2 text-coffee-700/40 hover:text-coffee-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {/* Menu grid */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        {error && (
          <p className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
        )}
        {loading ? (
          <p className="py-10 text-center text-coffee-700/50">Loading menu...</p>
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center text-coffee-700/50">
            {query
              ? `No items match "${query}".`
              : 'No items in this category yet.'}
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <div key={item.id} className="overflow-hidden rounded-xl bg-white shadow-md">
                <img
                  src={imgUrl(item.image_url)}
                  alt={item.name}
                  className="h-48 w-full object-cover"
                />
                <div className="p-5">
                  <h4 className="font-display text-lg font-bold text-coffee-800">{item.name}</h4>
                  <p className="mt-1 text-sm text-coffee-700/60">{item.description}</p>
                  <p className="mt-3 font-bold text-coffee-600">
                    ${Number(item.price).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Spotlight */}
        <div className="mt-16 grid items-center gap-8 rounded-2xl bg-coffee-800 p-8 text-white md:grid-cols-2 md:p-12">
          <div>
            <h2 className="font-display text-3xl font-bold">Customer Favorite</h2>
            <p className="mt-4 text-lg text-white/80">
              Our signature Caramel Latte is crafted with premium espresso, steamed milk, and rich
              caramel syrup.
            </p>
            <p className="mt-3 text-white/70">
              Loved by hundreds of customers every week, it delivers the perfect balance of
              sweetness and coffee flavor.
            </p>
            <p className="mt-4 flex items-center gap-2 font-semibold text-gold">
              <Star className="h-5 w-5 fill-current" /> Most Ordered Drink
            </p>
          </div>
          <img
            src={imgUrl('/images/popular-latte.png')}
            alt="Caramel Latte"
            className="rounded-xl object-cover shadow-lg"
          />
        </div>

        {/* Bean Origins */}
        <div className="mt-20">
          <h2 className="mb-10 text-center font-display text-3xl font-bold text-coffee-800">
            Coffee Bean Origins
          </h2>
          <div className="grid gap-8 text-center sm:grid-cols-3">
            {beanOrigins.map((origin) => (
              <div key={origin.country}>
                <img
                  src={imgUrl(origin.image)}
                  alt={`${origin.country} coffee beans`}
                  className="mx-auto mb-4 h-36 w-36 rounded-full object-cover shadow-md"
                />
                <h4 className="font-display text-lg font-bold text-coffee-800">
                  {origin.flag} {origin.country}
                </h4>
                <p className="mt-1 text-sm text-coffee-700/60">{origin.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hours */}
      <section className="mx-auto max-w-2xl px-6 pb-16">
        <div className="rounded-xl bg-white p-8 text-center shadow-md">
          <h3 className="font-display text-2xl font-bold text-coffee-800">Opening Hours</h3>
          <hr className="my-4 border-coffee-100" />
          <div className="space-y-1 text-coffee-700/70">
            {openingHours.map((h) => (
              <p key={h.day}>
                {h.day} : {h.hours}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-coffee-50 py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 text-center md:grid-cols-4">
          {menuStats.map((stat) => (
            <div key={stat.label}>
              <p className="font-display text-3xl font-bold text-coffee-800">{stat.value}</p>
              <p className="mt-1 text-sm text-coffee-700/60">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
