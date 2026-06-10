import React from 'react'
import { Link } from 'react-router-dom'

function Homepage() {
  return (
    <main className="min-h-screen overflow-hidden bg-gradient-to-br from-blue-50 via-white to-sky-50">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6">
        <Link
          to="/"
          className="flex items-center gap-3 text-xl font-black text-blue-700"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-sm font-black text-white shadow-lg shadow-blue-500/30">
            SP
          </span>
          <span>Staff Portal</span>
        </Link>

        <nav className="flex items-center gap-3 text-sm font-semibold">
          <Link
            to="/login"
            className="rounded-xl px-4 py-2 text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
          >
            Login
          </Link>

          <Link
            to="/register"
            className="rounded-xl bg-blue-600 px-4 py-2 text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700"
          >
            Register
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-700">
            User Management System
          </p>

          <h1 className="mt-5 text-4xl font-black tracking-tight text-slate-950 md:text-6xl">
            Secure staff access for Admins, Managers, and Employees
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            Manage registration, login, email verification, password reset,
            profile updates, and admin-controlled user management from one clean
            system.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/register"
              className="rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700"
            >
              Create Account
            </Link>

            <Link
              to="/login"
              className="rounded-2xl border border-blue-200 bg-white px-6 py-3 text-sm font-bold text-blue-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50"
            >
              Login
            </Link>
          </div>

          <div className="mt-10 grid max-w-2xl gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-blue-100">
              <p className="text-2xl font-black text-blue-700">Admin</p>
              <p className="mt-1 text-xs text-slate-500">
                Full user control
              </p>
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-blue-100">
              <p className="text-2xl font-black text-blue-700">Manager</p>
              <p className="mt-1 text-xs text-slate-500">
                Staff supervision
              </p>
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-blue-100">
              <p className="text-2xl font-black text-blue-700">Employee</p>
              <p className="mt-1 text-xs text-slate-500">
                Secure workspace
              </p>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-blue-300/30 blur-3xl" />
          <div className="absolute -bottom-10 -left-10 h-56 w-56 rounded-full bg-sky-300/30 blur-3xl" />

          <div className="relative rounded-[32px] bg-white/95 p-6 shadow-2xl shadow-blue-100 ring-1 ring-blue-100">
            <div className="rounded-[26px] bg-gradient-to-br from-blue-700 via-blue-600 to-sky-500 p-6 text-white shadow-lg shadow-blue-500/30">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-100">
                System Overview
              </p>

              <h2 className="mt-3 text-3xl font-black">
                Modern user control
              </h2>

              <p className="mt-3 text-sm leading-6 text-blue-50">
                A clean authentication and profile management system designed
                for long-term staff user handling.
              </p>
            </div>

            <div className="mt-5 grid gap-4">
              {[
                ['Authentication', 'Login, register, and JWT protected routes'],
                ['Verification', 'Email OTP verification and password reset'],
                ['Profiles', 'View, update, and delete own account'],
                ['Admin Users', 'Admin can view, manage, and remove users'],
              ].map(([title, desc]) => (
                <div
                  key={title}
                  className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4 transition hover:bg-blue-50"
                >
                  <p className="font-bold text-slate-900">{title}</p>
                  <p className="mt-1 text-sm text-slate-600">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Homepage