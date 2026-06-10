import './App.css'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { GoogleOAuthProvider } from '@react-oauth/google'

import Homepage from './pages/homePage.jsx'
import AuthPage from './pages/Auth/AuthPage.jsx'
import Dashboard from './pages/Auth/Dashboard.jsx'
import AdminDashboard from './pages/Auth/AdminDashboard.jsx'
import AdminUsers from './pages/Auth/AdminUsers.jsx'
import VerifyEmail from './pages/Auth/VerifyEmail.jsx'
import ForgotPassword from './pages/Auth/ForgotPassword.jsx'
import ResetPassword from './pages/Auth/ResetPassword.jsx'
import ProfilePage from './pages/Auth/ProfilePage.jsx'

import { AuthProvider, useAuth } from './context/AuthContext.jsx'

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, token, isAuthReady } = useAuth()

  if (!isAuthReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blue-50">
        <div className="rounded-2xl bg-white px-6 py-4 text-sm font-bold text-blue-700 shadow-lg shadow-blue-100 ring-1 ring-blue-100">
          Loading...
        </div>
      </div>
    )
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'Admin') {
      return <Navigate to="/admin-dashboard" replace />
    }

    return <Navigate to="/dashboard" replace />
  }

  return children
}

const PublicOnlyRoute = ({ children }) => {
  const { user, token, isAuthReady } = useAuth()

  if (!isAuthReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blue-50">
        <div className="rounded-2xl bg-white px-6 py-4 text-sm font-bold text-blue-700 shadow-lg shadow-blue-100 ring-1 ring-blue-100">
          Loading...
        </div>
      </div>
    )
  }

  if (token && user) {
    if (user.role === 'Admin') {
      return <Navigate to="/admin-dashboard" replace />
    }

    return <Navigate to="/dashboard" replace />
  }

  return children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Homepage />} />

      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <AuthPage initialMode="login" />
          </PublicOnlyRoute>
        }
      />

      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <AuthPage initialMode="register" />
          </PublicOnlyRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={['Manager', 'Employee']}>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin-dashboard"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminUsers />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute allowedRoles={['Admin', 'Manager', 'Employee']}>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/verify-email"
        element={
          <ProtectedRoute allowedRoles={['Admin', 'Manager', 'Employee']}>
            <VerifyEmail />
          </ProtectedRoute>
        }
      />

      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" />
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </GoogleOAuthProvider>
  )
}

export default App