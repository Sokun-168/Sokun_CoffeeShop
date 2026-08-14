import { useState } from 'react'
import {
  Coffee,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Settings2,
  ShoppingBag,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import AdminMenuItems from './AdminMenuItems'
import AdminGalleryItems from './AdminGalleryItems'
import AdminOrders from './AdminOrders'
import AdminServices from './AdminServices'
import AdminSubmissions from './AdminSubmissions'

const tabs = [
  { id: 'menu', label: 'Menu Items', icon: Coffee },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'services', label: 'Services', icon: Settings2 },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'submissions', label: 'Submissions', icon: Inbox },
]

export default function AdminDashboard() {
  const [tab, setTab] = useState('menu')
  const { profile, user } = useAuth()

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-xl bg-coffee-800 p-3 text-white">
          <LayoutDashboard className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-coffee-800">Admin Dashboard</h1>
          <p className="text-sm text-coffee-700/60">
            Signed in as {profile?.display_name || user?.email}
          </p>
        </div>
      </div>

      <div className="mb-8 flex flex-wrap gap-2 border-b border-coffee-100">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              tab === t.id
                ? 'border-coffee-600 text-coffee-800'
                : 'border-transparent text-coffee-700/50 hover:text-coffee-700'
            }`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'menu' && <AdminMenuItems />}
      {tab === 'gallery' && <AdminGalleryItems />}
      {tab === 'services' && <AdminServices />}
      {tab === 'orders' && <AdminOrders />}
      {tab === 'submissions' && <AdminSubmissions />}
    </div>
  )
}
