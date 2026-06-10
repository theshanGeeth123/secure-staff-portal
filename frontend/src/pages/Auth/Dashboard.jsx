import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

function Dashboard() {
  const { user, token, isAuthReady, logout } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loadingProfile, setLoadingProfile] = useState(false)
  const [requestingOtp, setRequestingOtp] = useState(false)
  const navigate = useNavigate()

  const displayName = profile?.fullName || user?.fullName || 'User'
  const displayRole = profile?.role || user?.role || 'Member'
  const displayEmail = profile?.email || user?.email || '-'
  const department = profile?.department || 'Not assigned'
  const designation = profile?.designation || 'Not assigned'
  const employeeId = profile?.employeeId || '—'
  const accountStatus = profile?.status || 'Active'
  const isVerified = Boolean(profile?.isVerified ?? user?.isVerified)
  const initial = (displayName?.[0] || 'U').toUpperCase()

  useEffect(() => {
    if (!isAuthReady) return

    if (!token) {
      navigate('/login')
      return
    }

    if ((profile?.role || user?.role) === 'Admin') {
      navigate('/admin-dashboard')
    }
  }, [isAuthReady, token, user?.role, profile?.role, navigate])

  useEffect(() => {
    if (!token) return

    const fetchProfile = async () => {
      setLoadingProfile(true)

      try {
        const res = await fetch(`${API_BASE_URL}/users/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!res.ok) {
          const body = await res.json().catch(() => ({}))
          throw new Error(body?.message || 'Failed to load profile')
        }

        const data = await res.json()
        setProfile(data?.user || null)
      } catch (error) {
        toast.error(error?.message || 'Failed to load profile')
      } finally {
        setLoadingProfile(false)
      }
    }

    fetchProfile()
  }, [token])

  const handleVerify = async () => {
    const email = profile?.email || user?.email

    if (!email) {
      toast.error('Email not available for verification')
      return
    }

    setRequestingOtp(true)

    try {
      const res = await fetch(`${API_BASE_URL}/auth/request-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.message || 'Failed to request OTP')
      }

      const body = await res.json().catch(() => ({}))
      toast.success(body?.message || 'OTP sent to your email')
      navigate('/verify-email', { state: { email } })
    } catch (error) {
      toast.error(error?.message || 'Failed to request OTP')
    } finally {
      setRequestingOtp(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const navItems = [
    { label: 'Dashboard', icon: '⌂', active: true, to: '/dashboard' },
    { label: 'Profile', icon: '👤', active: false, to: '/profile' },
    { label: 'Messages', icon: '✉', active: false, to: '#' },
    { label: 'Reports', icon: '📊', active: false, to: '#' },
    { label: 'Settings', icon: '⚙', active: false, to: '#' },
  ]

  return (
    <main className="min-h-screen bg-blue-50 px-4 py-6">
      <div className="mx-auto flex max-w-7xl overflow-hidden rounded-[30px] bg-white shadow-2xl shadow-blue-200/60 ring-1 ring-blue-100">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col justify-between bg-gradient-to-b from-blue-700 via-blue-600 to-sky-600 px-6 py-8 text-white lg:flex">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 text-xl font-bold">
                S
              </div>
              <div>
                <p className="text-sm font-bold">Staff Portal</p>
                <p className="text-xs text-blue-100">User Dashboard</p>
              </div>
            </div>

            <nav className="mt-10 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    item.active
                      ? 'bg-white text-blue-700 shadow-lg shadow-blue-900/20'
                      : 'text-blue-50 hover:bg-white/15'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-blue-700 shadow-lg transition hover:bg-blue-50"
          >
            Logout
          </button>
        </aside>

        {/* Content */}
        <section className="min-h-screen flex-1 bg-blue-50/70 p-4 sm:p-6 lg:p-8">
          {/* Top bar */}
          <div className="mb-6 flex flex-col gap-4 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-blue-100 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full max-w-md">
              <input
                type="text"
                placeholder="Search..."
                className="w-full rounded-2xl border border-blue-100 bg-blue-50/60 px-4 py-3 pr-12 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-500">
                🔍
              </span>
            </div>

            <div className="flex items-center gap-3">
              {!isVerified && (
                <button
                  onClick={handleVerify}
                  disabled={loadingProfile || requestingOtp}
                  className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-700 transition hover:bg-amber-100 disabled:opacity-60"
                >
                  {requestingOtp ? 'Sending OTP...' : 'Verify Email'}
                </button>
              )}

              <Link
                to="/profile"
                className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-700"
              >
                Edit Profile
              </Link>

              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700 ring-4 ring-blue-50">
                {initial}
              </div>
            </div>
          </div>

          {/* Hero */}
          <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
            <section className="rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-blue-100">
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-sky-500 text-3xl font-black text-white shadow-lg shadow-blue-500/30">
                    {initial}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-2xl font-bold text-slate-900">
                        Welcome, {displayName}
                      </h1>

                      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold uppercase text-blue-700">
                        {displayRole}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          isVerified
                            ? 'bg-sky-100 text-sky-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {isVerified ? 'Verified' : 'Pending Verification'}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-600">
                      Manage your account, profile details, login security, and staff information.
                    </p>

                    <p className="mt-1 text-xs font-medium text-slate-500">
                      {displayEmail}
                    </p>
                  </div>
                </div>
              </div>

              {/* Chart-like visual */}
              <div className="mt-8 rounded-3xl border border-blue-100 bg-blue-50/60 p-5">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Profile Overview
                    </p>
                    <p className="text-xs text-slate-500">
                      Your staff account status summary
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white">
                    This Month
                  </span>
                </div>

                <div className="flex h-40 items-end gap-4">
                  {[45, 70, 35, 85, 55, 95, 65, 78, 42, 72].map((height, index) => (
                    <div
                      key={index}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <div
                        className={`w-full rounded-t-2xl ${
                          index % 3 === 0
                            ? 'bg-blue-500'
                            : index % 3 === 1
                              ? 'bg-sky-400'
                              : 'bg-blue-200'
                        }`}
                        style={{ height: `${height}%` }}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-3 text-center text-xs font-semibold text-slate-500">
                  <span>Profile</span>
                  <span>Security</span>
                  <span>Access</span>
                </div>
              </div>
            </section>

            {/* Right profile card */}
            <section className="rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-blue-600">
                    Account
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-slate-900">
                    Staff Details
                  </h2>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    accountStatus === 'Active'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {accountStatus}
                </span>
              </div>

              <div className="mt-6 space-y-4">
                <div className="rounded-2xl bg-blue-50 p-4">
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    Employee ID
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {employeeId}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-blue-50 p-4">
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Department
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {department}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-blue-50 p-4">
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Role
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {displayRole}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-blue-50 p-4">
                  <p className="text-xs font-semibold uppercase text-slate-500">
                    Designation
                  </p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {designation}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Bottom stats */}
          <section className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-blue-100">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Account Role
              </p>
              <p className="mt-2 text-2xl font-black text-blue-700">
                {displayRole}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Current permission group
              </p>
            </div>

            <div className="rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-blue-100">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Verification
              </p>
              <p className="mt-2 text-2xl font-black text-blue-700">
                {isVerified ? 'Completed' : 'Required'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Email verification status
              </p>
            </div>

            <div className="rounded-[24px] bg-white p-5 shadow-sm ring-1 ring-blue-100">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Profile
              </p>
              <p className="mt-2 text-2xl font-black text-blue-700">
                {loadingProfile ? 'Loading...' : 'Ready'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Latest profile sync
              </p>
            </div>
          </section>

          {/* Mobile logout */}
          <button
            type="button"
            onClick={handleLogout}
            className="mt-6 w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 lg:hidden"
          >
            Logout
          </button>
        </section>
      </div>
    </main>
  )
}

export default Dashboard