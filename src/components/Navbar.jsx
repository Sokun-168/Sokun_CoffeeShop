import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { Coffee, Menu, X, LogOut, UserRound, LogIn, LayoutDashboard } from 'lucide-react'
import { navLinks } from '../data/siteData'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    setOpen(false)
    navigate('/')
  }

  const displayName = user?.user_metadata?.display_name || user?.email

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-coffee-800 text-white shadow-lg">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
        {/* Logo */}
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="flex shrink-0 items-center gap-2 font-display text-xl font-bold tracking-tight"
        >
          <Coffee className="h-6 w-6 text-coffee-300" strokeWidth={2.2} />
          Artisan Roast
        </Link>

        {/* Center nav links */}
        <ul className="hidden items-center gap-0.5 text-sm font-medium lg:flex">
          {navLinks.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `block rounded-full px-3.5 py-2 transition-colors hover:text-coffee-300 ${
                    isActive ? 'bg-white/5 text-coffee-300' : 'text-white/85'
                  }`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Auth zone, top-right */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          {isAdmin && (
            <Link
              to="/admin"
              className="flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10"
            >
              <LayoutDashboard className="h-4 w-4 text-coffee-300" /> Admin
            </Link>
          )}
          {user ? (
            <div className="flex items-center gap-3 rounded-full border border-white/15 py-1.5 pl-3.5 pr-1.5">
              <span className="flex items-center gap-1.5 text-sm text-white/85">
                <UserRound className="h-4 w-4 text-coffee-300" />
                <span className="max-w-[9rem] truncate">{displayName}</span>
              </span>
              <button
                onClick={handleLogout}
                aria-label="Log out"
                className="rounded-full bg-white/5 p-2 text-white/70 transition-colors hover:bg-white/15 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 rounded-full bg-coffee-300 px-4 py-2 text-sm font-semibold text-coffee-900 transition-colors hover:bg-white"
            >
              <LogIn className="h-4 w-4" /> Login
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-white/10 bg-coffee-800 px-6 pb-4 lg:hidden">
          <ul className="flex flex-col gap-1 pt-2 text-sm font-medium">
            {navLinks.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `block rounded px-2 py-2 transition-colors hover:text-coffee-300 ${
                      isActive ? 'text-coffee-300' : 'text-white/90'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="mt-3 border-t border-white/10 pt-3">
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="mb-2 flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10"
              >
                <LayoutDashboard className="h-4 w-4 text-coffee-300" /> Admin Dashboard
              </Link>
            )}
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 truncate text-sm text-white/85">
                  <UserRound className="h-4 w-4 text-coffee-300 shrink-0" />
                  <span className="truncate">{displayName}</span>
                </span>
                <button
                  onClick={handleLogout}
                  className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-sm text-white/85 transition-colors hover:bg-white/15"
                >
                  <LogOut className="h-4 w-4" /> Log Out
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-full bg-coffee-300 px-4 py-2 text-sm font-semibold text-coffee-900 transition-colors hover:bg-white"
              >
                <LogIn className="h-4 w-4" /> Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
