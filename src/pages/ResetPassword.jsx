import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../supabase'

// 'checking' | 'invalid' | 'ready' | 'done'
export default function ResetPassword() {
  const { updatePassword } = useAuth()
  const navigate = useNavigate()

  const [status, setStatus] = useState('checking')
  const [linkError, setLinkError] = useState('')
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Supabase's email link redirects here with either a ?code=... (current
    // flow) or a #access_token=... fragment (older projects). Either way,
    // the client library exchanges it for a temporary session automatically
    // as soon as the page loads — we just need to detect whether that
    // succeeded, failed, or is still in flight.

    const params = new URLSearchParams(window.location.search)
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))

    const urlError =
      params.get('error_description') ||
      hashParams.get('error_description') ||
      params.get('error') ||
      hashParams.get('error')

    if (urlError) {
      setLinkError(decodeURIComponent(urlError).replace(/\+/g, ' '))
      setStatus('invalid')
      return
    }

    let settled = false

    supabase.auth.getSession().then(({ data }) => {
      if (settled) return
      if (data.session) {
        settled = true
        setStatus('ready')
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (settled) return
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session)) {
        settled = true
        setStatus('ready')
      }
    })

    // If nothing established a session within a few seconds, the link is
    // most likely expired, already used, or was opened in a different
    // browser than the one that requested it.
    const timeout = setTimeout(() => {
      if (!settled) {
        settled = true
        setLinkError(
          'This reset link is invalid, expired, or was opened in a different browser than the one you requested it from.',
        )
        setStatus('invalid')
      }
    }, 6000)

    return () => {
      listener.subscription.unsubscribe()
      clearTimeout(timeout)
    }
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    if (form.password.length < 6) {
      setFormError('Password should be at least 6 characters.')
      return
    }
    if (form.password !== form.confirm) {
      setFormError('Passwords do not match.')
      return
    }
    setLoading(true)
    try {
      await updatePassword(form.password)
      setStatus('done')
      setTimeout(() => navigate('/'), 2500)
    } catch (err) {
      setFormError(err?.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-md">
        {status === 'checking' && (
          <div className="text-center">
            <Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin text-coffee-400" />
            <h3 className="font-display text-xl font-bold text-coffee-800">
              Verifying your reset link...
            </h3>
            <p className="mt-2 text-sm text-coffee-700/60">This only takes a moment.</p>
          </div>
        )}

        {status === 'invalid' && (
          <div className="text-center">
            <AlertTriangle className="mx-auto mb-3 h-9 w-9 text-red-400" />
            <h3 className="font-display text-xl font-bold text-coffee-800">
              This Link Didn&rsquo;t Work
            </h3>
            <p className="mt-2 text-sm text-coffee-700/60">{linkError}</p>
            <div className="mt-6 space-y-2 rounded-lg bg-coffee-50 p-4 text-left text-sm text-coffee-700/70">
              <p className="font-semibold text-coffee-800">A few things to try:</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>Reset links expire — request a fresh one and use it right away.</li>
                <li>Open the link in the same browser you used to request it.</li>
                <li>Each link only works once — request a new one if you already used it.</li>
              </ul>
            </div>
            <Link
              to="/login"
              className="mt-6 inline-block rounded-full bg-coffee-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-coffee-700"
            >
              Request a New Link
            </Link>
          </div>
        )}

        {status === 'done' && (
          <div className="text-center">
            <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-coffee-500" />
            <h3 className="font-display text-2xl font-bold text-coffee-800">Password Updated</h3>
            <p className="mt-2 text-sm text-coffee-700/60">
              Redirecting you to the home page...
            </p>
          </div>
        )}

        {status === 'ready' && (
          <div>
            <h3 className="mb-6 text-center font-display text-2xl font-bold text-coffee-800">
              Choose a New Password
            </h3>

            {formError && (
              <p className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600 break-words">
                {formError}
              </p>
            )}

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="mb-1 block text-sm font-semibold text-coffee-800">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Create new password (min. 6 characters)"
                  className="w-full rounded-lg border border-coffee-100 px-4 py-2.5 outline-none focus:border-coffee-400"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-coffee-800">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={form.confirm}
                  onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                  placeholder="Repeat new password"
                  className="w-full rounded-lg border border-coffee-100 px-4 py-2.5 outline-none focus:border-coffee-400"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-coffee-600 py-3 font-bold text-white transition-colors hover:bg-coffee-700 disabled:opacity-60"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        )}
      </div>
    </main>
  )
}
