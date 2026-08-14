import { useEffect, useState } from 'react'
import { Ban, CalendarCheck, CheckCircle2, Clock, Mail, MessageSquareQuote, Star, Trash2 } from 'lucide-react'
import {
  deleteContactMessage,
  deleteReservation,
  deleteReview,
  fetchContactMessages,
  fetchReservations,
  fetchReviews,
  updateReservationStatus,
} from '../../lib/submissionsApi'

const reservationStatusStyles = {
  pending: { label: 'Pending', icon: Clock, className: 'bg-amber-50 text-amber-600' },
  confirmed: { label: 'Confirmed', icon: CheckCircle2, className: 'bg-green-50 text-green-600' },
  cancelled: { label: 'Cancelled', icon: Ban, className: 'bg-coffee-50 text-coffee-700/50' },
}

const reservationOptions = ['pending', 'confirmed', 'cancelled']

export default function AdminSubmissions() {
  const [tab, setTab] = useState('messages')

  const [messages, setMessages] = useState([])
  const [reservations, setReservations] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const [msgs, resvs, revs] = await Promise.all([
        fetchContactMessages(),
        fetchReservations(),
        fetchReviews(),
      ])
      setMessages(msgs)
      setReservations(resvs)
      setReviews(revs)
    } catch (err) {
      setError(
        err.message ||
          'Failed to load submissions. Make sure supabase/services_forms_schema.sql has been run.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleReservationStatus(id, status) {
    try {
      const updated = await updateReservationStatus(id, status)
      setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, ...updated } : r)))
    } catch (err) {
      setError(err.message || 'Failed to update reservation status.')
    }
  }

  async function handleDelete(kind, id) {
    if (!confirm('Delete this permanently?')) return
    try {
      if (kind === 'message') {
        await deleteContactMessage(id)
        setMessages((prev) => prev.filter((m) => m.id !== id))
      } else if (kind === 'reservation') {
        await deleteReservation(id)
        setReservations((prev) => prev.filter((r) => r.id !== id))
      } else {
        await deleteReview(id)
        setReviews((prev) => prev.filter((r) => r.id !== id))
      }
    } catch (err) {
      setError(err.message || 'Failed to delete.')
    }
  }

  const tabs = [
    { id: 'messages', label: `Messages (${messages.length})`, icon: Mail },
    { id: 'reservations', label: `Reservations (${reservations.length})`, icon: CalendarCheck },
    { id: 'reviews', label: `Reviews (${reviews.length})`, icon: MessageSquareQuote },
  ]

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2 border-b border-coffee-100">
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

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600 break-words">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-10 text-center text-coffee-700/50">Loading submissions...</p>
      ) : tab === 'messages' ? (
        messages.length === 0 ? (
          <p className="py-10 text-center text-coffee-700/50">No contact messages yet.</p>
        ) : (
          <div className="space-y-4">
            {messages.map((m) => (
              <div key={m.id} className="rounded-xl border border-coffee-100 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-coffee-800">{m.name}</p>
                    <p className="text-xs text-coffee-700/50">{m.email}</p>
                    <p className="mt-1 text-xs text-coffee-700/50">
                      {new Date(m.created_at).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete('message', m.id)}
                    aria-label="Delete message"
                    className="rounded-lg p-2 text-coffee-700/60 hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-3 border-t border-coffee-50 pt-3 text-sm text-coffee-700/80">
                  {m.message}
                </p>
              </div>
            ))}
          </div>
        )
      ) : tab === 'reservations' ? (
        reservations.length === 0 ? (
          <p className="py-10 text-center text-coffee-700/50">No reservations yet.</p>
        ) : (
          <div className="space-y-4">
            {reservations.map((r) => {
              const status = reservationStatusStyles[r.status] || reservationStatusStyles.pending
              const StatusIcon = status.icon
              return (
                <div key={r.id} className="rounded-xl border border-coffee-100 bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-coffee-800">{r.name}</p>
                      <p className="text-xs text-coffee-700/50">{r.email}</p>
                      <p className="mt-1 text-sm text-coffee-700/80">
                        {r.reservation_date} at {r.reservation_time} · {r.guests} guest
                        {r.guests > 1 ? 's' : ''}
                      </p>
                      <p className="mt-1 text-xs text-coffee-700/50">
                        Requested {new Date(r.created_at).toLocaleString()}
                      </p>
                    </div>
                    <span
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" /> {status.label}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-end gap-2">
                    <select
                      value={r.status}
                      onChange={(e) => handleReservationStatus(r.id, e.target.value)}
                      className="rounded-full border border-coffee-200 px-3 py-1.5 text-xs font-semibold capitalize text-coffee-700 outline-none focus:border-coffee-400"
                    >
                      {reservationOptions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleDelete('reservation', r.id)}
                      aria-label="Delete reservation"
                      className="rounded-lg p-2 text-coffee-700/60 hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )
      ) : reviews.length === 0 ? (
        <p className="py-10 text-center text-coffee-700/50">No reviews submitted yet.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-coffee-100 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 font-semibold text-coffee-800">
                    {r.name}
                    <span className="flex items-center gap-0.5 text-gold">
                      <Star className="h-3.5 w-3.5 fill-current" /> {r.rating}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-coffee-700/50">
                    {new Date(r.created_at).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete('review', r.id)}
                  aria-label="Delete review"
                  className="rounded-lg p-2 text-coffee-700/60 hover:bg-red-50 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 border-t border-coffee-50 pt-3 text-sm italic text-coffee-700/80">
                &ldquo;{r.text}&rdquo;
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
