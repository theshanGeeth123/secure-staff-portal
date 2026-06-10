import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import AuthNav from '../../components/AuthNav'

const ResetPassword = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const initialEmail = location.state?.email || ''

  const [formValues, setFormValues] = useState({
    email: initialEmail,
    otp: '',
    newPassword: '',
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState({ type: '', message: '' })

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormValues((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setStatus({ type: '', message: '' })
    setIsSubmitting(true)

    try {
      const res = await fetch('http://localhost:3000/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formValues),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.message || 'Password reset failed')
      }

      const body = await res.json().catch(() => ({}))

      setStatus({
        type: 'success',
        message: body?.message || 'Password reset successfully.',
      })

      toast.success(body?.message || 'Password reset successfully')
      navigate('/login', { replace: true })
    } catch (error) {
      const message = error?.message || 'Password reset failed'
      setStatus({ type: 'error', message })
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <AuthNav />

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 px-4 py-20">
        <div className="mx-auto flex max-w-md flex-col gap-6 rounded-3xl bg-white/95 p-8 shadow-xl shadow-blue-100 ring-1 ring-blue-100">
          <div className="space-y-2 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              Password reset
            </p>

            <h1 className="text-2xl font-bold text-slate-900">
              Enter OTP and new password
            </h1>

            <p className="text-sm text-slate-600">
              Check your email for the 6-digit code. Enter it with your new password.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1">
              <label
                className="text-sm font-semibold text-slate-800"
                htmlFor="email"
              >
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={formValues.email}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-blue-200 bg-blue-50/30 px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-200"
                placeholder="you@example.com"
              />
            </div>

            <div className="space-y-1">
              <label
                className="text-sm font-semibold text-slate-800"
                htmlFor="otp"
              >
                OTP Code
              </label>

              <input
                id="otp"
                name="otp"
                type="text"
                value={formValues.otp}
                onChange={handleChange}
                required
                maxLength="6"
                className="w-full rounded-xl border border-blue-200 bg-blue-50/30 px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-200"
                placeholder="Enter 6-digit code"
              />
            </div>

            <div className="space-y-1">
              <label
                className="text-sm font-semibold text-slate-800"
                htmlFor="newPassword"
              >
                New Password
              </label>

              <input
                id="newPassword"
                name="newPassword"
                type="password"
                value={formValues.newPassword}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-blue-200 bg-blue-50/30 px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-200"
                placeholder="Choose a strong password"
              />
            </div>

            {status.message && (
              <div
                className={`rounded-xl px-4 py-3 text-sm font-medium ${
                  status.type === 'success'
                    ? 'border border-blue-200 bg-blue-50 text-blue-700'
                    : 'border border-red-200 bg-red-50 text-red-700'
                }`}
              >
                {status.message}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-blue-600 px-4 py-3 text-base font-bold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? 'Resetting...' : 'Reset Password'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-sm font-semibold text-blue-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 focus:ring-2 focus:ring-blue-200 focus:ring-offset-2"
            >
              Back to login
            </button>
          </form>
        </div>
      </div>
    </>
  )
}

export default ResetPassword