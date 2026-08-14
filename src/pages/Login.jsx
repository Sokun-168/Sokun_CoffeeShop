import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function friendlyError(err) {
  const message = err?.message || String(err)
  const lower = message.toLowerCase()

  if (lower.includes('invalid login credentials')) return 'Incorrect email or password.'
  if (lower.includes('user already registered')) return 'An account with that email already exists.'
  if (lower.includes('password should be at least')) return 'Password should be at least 6 characters.'
  if (lower.includes('unable to validate email') || lower.includes('invalid email'))
    return 'That email address looks invalid.'
  if (lower.includes('email not confirmed'))
    return 'Please confirm your email — check your inbox for a confirmation link.'
  if (lower.includes('failed to fetch') || lower.includes('network'))
    return 'Could not reach Supabase — check your internet connection or project URL.'
  if (lower.includes('invalid api key') || lower.includes('jwt'))
    return 'Supabase rejected this key — replace the placeholder in src/supabase.js with your real anon key.'
  if (lower.includes('for security purposes') || lower.includes('rate limit'))
    return 'Please wait a moment before trying again.'

  // Fall back to showing the raw Supabase message so unhandled cases
  // are still visible on-screen instead of a generic message.
  return message || 'Something went wrong. Please try again.'
}

export default function Login() {
  // 'login' | 'register' | 'forgot'
  const [mode, setMode] = useState('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const { login, register, resetPassword } = useAuth()
  const navigate = useNavigate()

  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
  })
  const [forgotEmail, setForgotEmail] = useState('')

  function switchMode(next) {
    setMode(next)
    setError('')
    setInfo('')
  }

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    setInfo('')
    setLoading(true)
    try {
      await login(loginForm.email, loginForm.password)
      navigate('/')
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setLoading(false)
    }
  }

  async function handleRegister(e) {
    e.preventDefault()
    setError('')
    setInfo('')
    if (registerForm.password !== registerForm.confirm) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    try {
      const { needsEmailConfirmation } = await register(
        registerForm.name,
        registerForm.email,
        registerForm.password,
      )
      if (needsEmailConfirmation) {
        setInfo('Account created! Check your email for a confirmation link, then log in.')
        switchMode('login')
      } else {
        navigate('/')
      }
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setLoading(false)
    }
  }

  async function handleForgotPassword(e) {
    e.preventDefault()
    setError('')
    setInfo('')
    setLoading(true)
    try {
      await resetPassword(forgotEmail)
      setInfo(`If an account exists for ${forgotEmail}, a reset link has been sent — check your inbox.`)
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-md">
        {mode !== 'forgot' && (
          <div className="mb-6 flex rounded-lg bg-coffee-50 p-1">
            {['login', 'register'].map((t) => (
              <button
                key={t}
                onClick={() => switchMode(t)}
                className={`flex-1 rounded-md py-2 text-sm font-semibold capitalize transition-colors ${
                  mode === t ? 'bg-coffee-300 text-white' : 'text-coffee-700/60'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        )}

        {info && (
          <p className="mb-4 rounded-lg bg-coffee-50 px-4 py-2.5 text-sm text-coffee-700">
            {info}
          </p>
        )}
        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600 break-words">
            {error}
          </p>
        )}

        {mode === 'login' && (
          <div>
            <h3 className="mb-6 text-center font-display text-2xl font-bold text-coffee-800">
              Welcome Back
            </h3>
            <form className="space-y-4" onSubmit={handleLogin}>
              <div>
                <label className="mb-1 block text-sm font-semibold text-coffee-800">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  placeholder="name@example.com"
                  className="w-full rounded-lg border border-coffee-100 px-4 py-2.5 outline-none focus:border-coffee-400"
                />
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="block text-sm font-semibold text-coffee-800">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(loginForm.email)
                      switchMode('forgot')
                    }}
                    className="text-xs font-semibold text-coffee-500 hover:text-coffee-700 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="Enter password"
                  className="w-full rounded-lg border border-coffee-100 px-4 py-2.5 outline-none focus:border-coffee-400"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-coffee-600 py-3 font-bold text-white transition-colors hover:bg-coffee-700 disabled:opacity-60"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>
          </div>
        )}

        {mode === 'register' && (
          <div>
            <h3 className="mb-6 text-center font-display text-2xl font-bold text-coffee-800">
              Create Account
            </h3>
            <form className="space-y-4" onSubmit={handleRegister}>
              <div>
                <label className="mb-1 block text-sm font-semibold text-coffee-800">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={registerForm.name}
                  onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                  placeholder="Your name"
                  className="w-full rounded-lg border border-coffee-100 px-4 py-2.5 outline-none focus:border-coffee-400"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-coffee-800">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                  placeholder="Your email address"
                  className="w-full rounded-lg border border-coffee-100 px-4 py-2.5 outline-none focus:border-coffee-400"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-coffee-800">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                  placeholder="Create password (min. 6 characters)"
                  className="w-full rounded-lg border border-coffee-100 px-4 py-2.5 outline-none focus:border-coffee-400"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-coffee-800">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={registerForm.confirm}
                  onChange={(e) => setRegisterForm({ ...registerForm, confirm: e.target.value })}
                  placeholder="Repeat your password"
                  className="w-full rounded-lg border border-coffee-100 px-4 py-2.5 outline-none focus:border-coffee-400"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-coffee-600 py-3 font-bold text-white transition-colors hover:bg-coffee-700 disabled:opacity-60"
              >
                {loading ? 'Creating account...' : 'Register'}
              </button>
            </form>
          </div>
        )}

        {mode === 'forgot' && (
          <div>
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-coffee-500 hover:text-coffee-700"
            >
              <ArrowLeft className="h-4 w-4" /> Back to login
            </button>
            <h3 className="mb-2 text-center font-display text-2xl font-bold text-coffee-800">
              Reset Your Password
            </h3>
            <p className="mb-6 text-center text-sm text-coffee-700/60">
              Enter your email and we&rsquo;ll send you a link to reset your password.
            </p>
            <form className="space-y-4" onSubmit={handleForgotPassword}>
              <div>
                <label className="mb-1 block text-sm font-semibold text-coffee-800">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-lg border border-coffee-100 px-4 py-2.5 outline-none focus:border-coffee-400"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-coffee-600 py-3 font-bold text-white transition-colors hover:bg-coffee-700 disabled:opacity-60"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          </div>
        )}
      </div>
    </main>
  )
}
