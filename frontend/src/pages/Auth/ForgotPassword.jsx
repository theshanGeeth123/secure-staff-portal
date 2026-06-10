import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import AuthNav from '../../components/AuthNav'

const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState({ type: '', message: '' })
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()

    setStatus({ type: '', message: '' })
    setIsSubmitting(true)

    try {
      const res = await fetch('http://localhost:3000/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.message || 'Failed to send reset code')
      }

      const body = await res.json().catch(() => ({}))

      setStatus({
        type: 'success',
        message: body?.message || 'Reset code sent to your email.',
      })

      toast.success(body?.message || 'Reset code sent to your email')
      navigate('/reset-password', { state: { email } })
    } catch (error) {
      const message = error?.message || 'Failed to send reset code'
      setStatus({ type: 'error', message })
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50">
      <AuthNav />

      <div className="px-4 py-10 mt-20">
        <div className="mx-auto flex max-w-md flex-col gap-6 rounded-3xl bg-white/95 p-8 shadow-xl shadow-blue-100 ring-1 ring-blue-100">
          <div className="space-y-2 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              Password reset
            </p>

            <h1 className="text-2xl font-bold text-slate-900">
              Request a reset code
            </h1>

            <p className="text-sm text-slate-600">
              Enter your account email. We'll send a 6-digit OTP to reset your password.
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-blue-200 bg-blue-50/30 px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-200"
                placeholder="you@example.com"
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
              {isSubmitting ? 'Sending code...' : 'Send reset code'}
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
    </div>
  )
}

export default ForgotPassword