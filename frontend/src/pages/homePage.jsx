import React from 'react'
import { Link } from 'react-router-dom'

function Homepage() {
  return (
    <main className="min-h-screen bg-linear-to-br from-blue-50 via-white to-slate-50">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6">
        <Link to="/" className="text-xl font-bold text-blue-700">AgriHUB.LK</Link>
        <nav className="flex items-center gap-3 text-sm font-semibold">
          <Link to="/login" className="rounded-lg px-4 py-2 text-slate-700 transition hover:bg-blue-50 hover:text-blue-700">Login</Link>
          <Link to="/register" className="rounded-lg bg-blue-600 px-4 py-2 text-white shadow-sm transition hover:bg-blue-700">Register</Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">User Management System</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-950 md:text-6xl">
            Secure authentication and account management for AgriHUB.LK
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            This cleaned project keeps only login, registration, email verification, password reset, profile management, and admin user management.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">Create Account</Link>
            <Link to="/login" className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">Login</Link>
          </div>
        </div>

        <div className="rounded-[32px] bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="grid gap-4">
            {[
              ['Authentication', 'Login, register, JWT protected routes'],
              ['Verification', 'Email OTP verification and password reset'],
              ['Profiles', 'View, update, and delete own account'],
              ['Admin Users', 'Admin can view and remove users'],
            ].map(([title, desc]) => (
              <div key={title} className="rounded-2xl bg-slate-50 p-4">
                <p className="font-semibold text-slate-900">{title}</p>
                <p className="mt-1 text-sm text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default Homepage