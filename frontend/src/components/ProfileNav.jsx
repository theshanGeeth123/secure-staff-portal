import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ProfileNav = ({ active, links }) => {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const navLinks =
    links && links.length > 0
      ? links
      : [
          { key: 'profile', label: 'Profile', to: '/profile' },
        ]

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const linkClass = (key) =>
    key === active
      ? 'rounded-xl bg-blue-600 px-4 py-2 text-white shadow-sm shadow-blue-500/30 transition hover:bg-blue-700'
      : 'rounded-xl px-4 py-2 text-slate-700 transition hover:bg-blue-50 hover:text-blue-700'

  return (
    <header className="w-full border-b border-blue-100 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link
          to="/dashboard"
          className="flex items-center gap-3 text-lg font-black text-blue-700"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-sm font-black text-white shadow-lg shadow-blue-500/30">
            SP
          </span>
          <span>Staff Portal</span>
        </Link>

        <nav className="flex items-center gap-3 text-sm font-semibold">
          <Link to="/dashboard" className={linkClass('dashboard')}>
            Dashboard
          </Link>

          {navLinks.map(({ key, label, to }) => (
            <Link key={key} to={to} className={linkClass(key)}>
              {label}
            </Link>
          ))}

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl px-4 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  )
}

export default ProfileNav