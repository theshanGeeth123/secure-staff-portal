import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import ProfileNav from '../../components/ProfileNav'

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
          headers: { Authorization: `Bearer ${token}` },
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
        headers: { 'Content-Type': 'application/json' },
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

  return (
    <>
      <ProfileNav active="dashboard" links={[{ key: 'profile', label: 'Profile', to: '/profile' }]} />
      <main className="min-h-screen bg-linear-to-br from-slate-50 via-white to-emerald-50 px-4 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
          <section className="rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-700">
                  {initial}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-semibold text-slate-900">{displayName}</h1>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-700">{displayRole}</span>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${isVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {isVerified ? 'Verified' : 'Pending Verification'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">Manage your account, login security, email verification, and profile details.</p>
                  <p className="mt-1 text-xs text-slate-500">{displayEmail}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link to="/profile" className="rounded-xl border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50">
                  Edit Profile
                </Link>
                {!isVerified && (
                  <button
                    onClick={handleVerify}
                    disabled={loadingProfile || requestingOtp}
                    className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700 shadow-sm transition hover:bg-amber-100 disabled:opacity-60"
                  >
                    {requestingOtp ? 'Sending OTP...' : 'Verify Email'}
                  </button>
                )}
                <button onClick={handleLogout} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800">
                  Logout
                </button>
              </div>
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Account Role</p>
              <p className="mt-2 text-xl font-bold text-slate-900">{displayRole}</p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Verification</p>
              <p className="mt-2 text-xl font-bold text-slate-900">{isVerified ? 'Completed' : 'Required'}</p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Profile</p>
              <p className="mt-2 text-xl font-bold text-slate-900">{loadingProfile ? 'Loading...' : 'Ready'}</p>
            </div>
          </section>
        </div>
      </main>
    </>
  )
}

export default Dashboard
