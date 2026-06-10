import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const LoginForm = () => {
  const initialFormState = {
    email: '',
    password: '',
  };

  const [formValues, setFormValues] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const demoProfiles = {
    Admin: {
      email: 'admin@company.lk',
      password: 'Password@123',
    },
    Manager: {
      email: 'manager@company.lk',
      password: 'Password@123',
    },
    Employee: {
      email: 'employee@company.lk',
      password: 'Password@123',
    },
  };

  const redirectByRole = (user) => {
    const targetRoute = user?.role === 'Admin' ? '/admin-dashboard' : '/dashboard';
    navigate(targetRoute, { replace: true });
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setStatus({ type: '', message: '' });
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formValues),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.message || 'Login failed. Please try again.');
      }

      login(data.user, data.token);

      setStatus({
        type: 'success',
        message: 'Login successful. Redirecting...',
      });

      toast.success('Login successful');
      setFormValues(initialFormState);
      redirectByRole(data.user);
    } catch (error) {
      const message = error?.message || 'Login failed. Please try again.';
      setStatus({ type: 'error', message });
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setStatus({ type: '', message: '' });
    setIsGoogleSubmitting(true);

    try {
      if (!credentialResponse?.credential) {
        throw new Error('Google credential not received');
      }

      const response = await fetch(`${API_BASE_URL}/auth/google-login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          credential: credentialResponse.credential,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.message || 'Google login failed');
      }

      login(data.user, data.token);

      setStatus({
        type: 'success',
        message: 'Google login successful. Redirecting...',
      });

      toast.success('Google login successful');
      redirectByRole(data.user);
    } catch (error) {
      const message = error?.message || 'Google login failed';
      setStatus({ type: 'error', message });
      toast.error(message);
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  const handleGoogleError = () => {
    setStatus({
      type: 'error',
      message: 'Google login failed. Please try again.',
    });

    toast.error('Google login failed');
  };

  const handleDemoFill = (profileKey) => {
    const profile = demoProfiles[profileKey];
    if (!profile) return;

    setFormValues(profile);
    setStatus({ type: '', message: '' });
  };

  return (
    <form
      className="flex w-full max-w-md flex-col gap-6 rounded-3xl bg-white/95 p-6 shadow-xl shadow-blue-100 ring-1 ring-blue-100"
      onSubmit={handleSubmit}
    >
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
          Welcome Back
        </p>

        <h2 className="mt-2 text-2xl font-bold text-slate-900">
          Login to your account
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Access your Admin, Manager, or Employee dashboard.
        </p>
      </div>

      <div className="flex justify-center">
        <div className={isGoogleSubmitting ? 'pointer-events-none opacity-60' : ''}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
            theme="outline"
            size="large"
            text="signin_with"
            shape="pill"
            width="320"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-blue-100" />
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
          Or login with email
        </span>
        <div className="h-px flex-1 bg-blue-100" />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-semibold text-slate-800" htmlFor="email">
          Email
        </label>

        <input
          id="email"
          name="email"
          type="email"
          className="w-full rounded-xl border border-blue-200 bg-blue-50/30 px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-200"
          placeholder="you@example.com"
          value={formValues.email}
          onChange={handleChange}
          required
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-semibold text-slate-800" htmlFor="password">
          Password
        </label>

        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            className="w-full rounded-xl border border-blue-200 bg-blue-50/30 px-4 py-3 pr-12 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-200"
            placeholder="••••••••"
            value={formValues.password}
            onChange={handleChange}
            required
          />

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute inset-y-0 right-3 flex items-center text-blue-500 transition hover:text-blue-700 focus:outline-none"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 3l18 18" />
                <path d="M10.73 10.73a2 2 0 0 0 2.54 2.54" />
                <path d="M9.88 5.12A9.53 9.53 0 0 1 12 5c5 0 9 4 9 7 0 1.22-.55 2.57-1.5 3.82" />
                <path d="M6.61 6.61C4.06 7.9 2 10.36 2 12c0 1.18.57 2.46 1.57 3.65" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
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
        disabled={isSubmitting || isGoogleSubmitting}
        className="mt-2 w-full rounded-xl bg-blue-600 px-4 py-4 text-base font-bold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? 'Logging in...' : 'Login'}
      </button>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {Object.keys(demoProfiles).map((role) => (
          <button
            key={role}
            type="button"
            onClick={() => handleDemoFill(role)}
            disabled={isSubmitting || isGoogleSubmitting}
            className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-sm font-semibold text-blue-800 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 focus:ring-2 focus:ring-blue-200 focus:ring-offset-2 active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
          >
            Use {role}
          </button>
        ))}
      </div>

      <div className="text-right text-sm font-semibold text-blue-700">
        <button
          type="button"
          onClick={() => navigate('/forgot-password')}
          className="underline transition hover:text-blue-900"
        >
          Forgot password?
        </button>
      </div>
    </form>
  );
};

export default LoginForm;