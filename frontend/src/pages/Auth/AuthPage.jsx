import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

const AuthPage = ({ initialMode }) => {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const location = useLocation();

  useEffect(() => {
    setIsLogin(initialMode === 'login');
  }, [initialMode, location]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-700/40 via-slate-950 to-blue-950" />
        <div className="absolute -right-24 top-10 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="absolute -left-24 bottom-10 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-indigo-400/10 blur-3xl" />
      </div>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-6xl overflow-hidden rounded-[32px] border border-white/10 bg-white/10 shadow-2xl shadow-blue-950/40 backdrop-blur-xl">
          <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.15fr]">
            {/* Left Panel */}
            <div className="relative flex min-h-[260px] flex-col justify-between bg-gradient-to-br from-blue-800 via-blue-700 to-sky-500 p-7 text-white sm:p-8 lg:min-h-[720px] lg:p-10">
              <div className="absolute inset-0 bg-black/10" />
              <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
              <div className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-sky-300/20 blur-3xl" />

              <div className="relative z-10 space-y-8">
                <Link
                  to="/"
                  className="inline-flex items-center rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-blue-50 transition hover:bg-white/20 hover:text-white sm:text-sm"
                >
                  ← Back to Home
                </Link>

                <div>
                  <p className="inline-flex items-center rounded-full bg-white/20 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-white">
                    Staff Portal
                  </p>

                  <h1 className="mt-5 text-4xl font-black leading-tight sm:text-5xl">
                    Manage your workspace
                  </h1>

                  <p className="mt-5 max-w-md text-base leading-7 text-blue-50/90 sm:text-lg">
                    Secure access for admins, managers, and employees with modern user management.
                  </p>
                </div>
              </div>

              <div className="relative z-10 mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-4 shadow-inner backdrop-blur">
                  <p className="text-xs font-semibold uppercase tracking-wide text-blue-50/70">
                    Availability
                  </p>
                  <p className="mt-1 text-lg font-bold text-white">
                    24/7 secure login
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-4 shadow-inner backdrop-blur">
                  <p className="text-xs font-semibold uppercase tracking-wide text-blue-50/70">
                    Roles
                  </p>
                  <p className="mt-1 text-lg font-bold text-white">
                    Admin · Manager · Employee
                  </p>
                </div>
              </div>
            </div>

            {/* Right Panel */}
            <div className="bg-white px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
              <div className="mx-auto max-w-md">
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
                      {isLogin ? 'Welcome back' : 'Create access'}
                    </p>

                    <h2 className="mt-2 text-3xl font-black text-slate-900">
                      {isLogin ? 'Sign in' : 'Create your account'}
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Access your workspace with modern, secure authentication.
                    </p>
                  </div>

                  <Link
                    to="/"
                    className="text-sm font-semibold text-blue-700 transition hover:text-blue-900 lg:hidden"
                  >
                    Home
                  </Link>
                </div>

                <div className="space-y-6">
                  {isLogin ? <LoginForm /> : <RegisterForm />}

                  <div className="rounded-2xl border border-blue-100 bg-blue-50/60 px-4 py-4 text-center text-sm text-slate-600">
                    {isLogin ? "Don't have an account? " : 'Already have an account? '}

                    <button
                      type="button"
                      onClick={() => setIsLogin(!isLogin)}
                      className="font-bold text-blue-700 transition hover:text-blue-900"
                    >
                      {isLogin ? 'Create one' : 'Login'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;