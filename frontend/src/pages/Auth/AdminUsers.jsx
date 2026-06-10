import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import AdminNav from '../../components/AdminNav'

function AdminUsers() {
  const { token, user, isAuthReady } = useAuth()
  const navigate = useNavigate()

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    if (!isAuthReady) return

    if (!token) {
      navigate('/login')
      return
    }

    if (user?.role && user.role !== 'Admin') {
      navigate('/dashboard')
    }
  }, [token, user?.role, navigate, isAuthReady])

  const fetchUsers = async () => {
    if (!token) return

    setLoading(true)

    try {
      const res = await fetch('http://localhost:3000/api/users/admin/users', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.message || 'Failed to load users')
      }

      const data = await res.json()
      setUsers(data?.users || [])
    } catch (err) {
      toast.error(err?.message || 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token && isAuthReady && user?.role === 'Admin') {
      fetchUsers()
    }
  }, [token, isAuthReady, user?.role])

  const handleDelete = async (id) => {
    if (!id) return

    const confirmed = window.confirm('Are you sure you want to delete this user?')
    if (!confirmed) return

    setDeletingId(id)

    try {
      const res = await fetch(`http://localhost:3000/api/users/admin/users/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.message || 'Failed to delete user')
      }

      toast.success('User removed successfully')
      setUsers((prev) => prev.filter((u) => u._id !== id))
    } catch (err) {
      toast.error(err?.message || 'Failed to delete user')
    } finally {
      setDeletingId(null)
    }
  }

  const getRoleBadgeClass = (role) => {
    if (role === 'Admin') return 'bg-blue-100 text-blue-700'
    if (role === 'Manager') return 'bg-indigo-100 text-indigo-700'
    if (role === 'Employee') return 'bg-sky-100 text-sky-700'
    return 'bg-slate-100 text-slate-700'
  }

  const getStatusBadgeClass = (status) => {
    if (status === 'Active') return 'bg-blue-100 text-blue-700'
    if (status === 'Inactive') return 'bg-red-100 text-red-700'
    return 'bg-slate-100 text-slate-700'
  }

  return (
    <>
      <AdminNav />

      <div className="min-h-screen bg-blue-50/40 px-4 py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-6">
          <div className="flex flex-col gap-3 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-blue-100 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                Admin
              </p>
              <h1 className="text-2xl font-bold text-slate-900">
                User Management
              </h1>
              <p className="text-sm text-slate-600">
                View and remove Admin, Manager, and Employee users.
              </p>
            </div>

            <button
              onClick={fetchUsers}
              disabled={loading}
              className="rounded-xl border border-blue-200 bg-white px-4 py-3 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Refreshing...' : 'Refresh Users'}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-blue-100">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Total Users
              </p>
              <p className="mt-2 text-3xl font-bold text-blue-700">
                {users.length}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-blue-100">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Active Staff
              </p>
              <p className="mt-2 text-3xl font-bold text-blue-700">
                {users.filter((u) => u.status === 'Active').length}
              </p>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-blue-100">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Admins
              </p>
              <p className="mt-2 text-3xl font-bold text-blue-700">
                {users.filter((u) => u.role === 'Admin').length}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-blue-100">
            <div className="flex items-center justify-between border-b border-blue-100 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">All Users</p>
                <p className="text-xs text-slate-500">
                  Admin, Manager, and Employee list
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm text-slate-700">
                <thead className="bg-blue-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Employee ID</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Designation</th>
                    <th className="px-4 py-3">Salary</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Verified</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {users.length === 0 && !loading && (
                    <tr>
                      <td
                        colSpan="10"
                        className="px-4 py-6 text-center text-slate-500"
                      >
                        No users found.
                      </td>
                    </tr>
                  )}

                  {loading && (
                    <tr>
                      <td
                        colSpan="10"
                        className="px-4 py-6 text-center text-slate-500"
                      >
                        Loading users...
                      </td>
                    </tr>
                  )}

                  {!loading &&
                    users.map((u) => (
                      <tr
                        key={u._id}
                        className="border-t border-blue-50 transition hover:bg-blue-50/50"
                      >
                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                          {u.fullName || '—'}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3">
                          {u.email || '—'}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getRoleBadgeClass(
                              u.role
                            )}`}
                          >
                            {u.role || '—'}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3">
                          {u.employeeId || '—'}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3">
                          {u.department || '—'}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3">
                          {u.designation || '—'}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3">
                          {u.salary !== undefined && u.salary !== null
                            ? `Rs. ${Number(u.salary).toLocaleString()}`
                            : '—'}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadgeClass(
                              u.status
                            )}`}
                          >
                            {u.status || '—'}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              u.isVerified
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {u.isVerified ? 'Yes' : 'No'}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3">
                          <button
                            onClick={() => handleDelete(u._id)}
                            disabled={deletingId === u._id}
                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 shadow-sm transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {deletingId === u._id ? 'Removing...' : 'Remove'}
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default AdminUsers