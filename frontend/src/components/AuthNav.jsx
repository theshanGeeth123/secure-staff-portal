import React from 'react'
import { Link } from 'react-router-dom'

const AuthNav = () => {
  return (
    <header className="w-full border-b border-blue-100 bg-white/80 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link
          to="/"
          className="flex items-center gap-3 text-lg font-black text-blue-700"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-sm font-black text-white shadow-lg shadow-blue-500/30">
            SP
          </span>
          <span>Staff Portal</span>
        </Link>

        <nav className="flex items-center gap-3 text-sm font-semibold">
          <Link
            to="/"
            className="rounded-xl px-5 py-2 text-slate-700 transition hover:bg-blue-50 hover:text-blue-700 sm:px-8 sm:text-base"
          >
            Home
          </Link>

          <Link
            to="/login"
            className="rounded-xl bg-blue-600 px-5 py-2 text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 sm:px-8 sm:text-base"
          >
            Login
          </Link>
        </nav>
      </div>
    </header>
  )
}

export default AuthNav