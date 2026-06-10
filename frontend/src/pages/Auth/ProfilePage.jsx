import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import ProfileNav from '../../components/ProfileNav'

const ProfilePage = () => {
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [status, setStatus] = useState({ type: '', message: '' })

  const [formValues, setFormValues] = useState({
    fullName: '',
    phone: '',
    location: {
      address: '',
      city: '',
      district: '',
    },
    email: '',
    role: '',
    isVerified: false,

    // Admin fields
    adminLevel: 'Admin',
    permissions: '',

    // Manager / Employee fields
    employeeId: '',
    department: '',
    designation: '',
    salary: '',
    joiningDate: '',
    status: 'Active',
  })

  const handleLocationChange = (field, value) => {
    setFormValues((prev) => ({
      ...prev,
      location: {
        ...prev.location,
        [field]: value,
      },
    }))
  }

  useEffect(() => {
    if (!token) return

    const fetchProfile = async () => {
      setLoading(true)

      try {
        const res = await fetch('http://localhost:3000/api/users/profile', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!res.ok) {
          const body = await res.json().catch(() => ({}))
          throw new Error(body?.message || 'Failed to load profile')
        }

        const data = await res.json()
        const u = data?.user || {}

        setFormValues({
          fullName: u.fullName || '',
          phone: u.phone || '',
          location: {
            address: u.location?.address || '',
            city: u.location?.city || '',
            district: u.location?.district || '',
          },
          email: u.email || '',
          role: u.role || '',
          isVerified: Boolean(u.isVerified),

          adminLevel: u.adminLevel || 'Admin',
          permissions: Array.isArray(u.permissions)
            ? u.permissions.join(', ')
            : u.permissions || '',

          employeeId: u.employeeId || '',
          department: u.department || '',
          designation: u.designation || '',
          salary: u.salary ?? '',
          joiningDate: u.joiningDate
            ? new Date(u.joiningDate).toISOString().split('T')[0]
            : '',
          status: u.status || 'Active',
        })
      } catch (error) {
        toast.error(error?.message || 'Failed to load profile')
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [token])

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormValues((prev) => ({ ...prev, [name]: value }))
  }

  const validateProfile = () => {
    if (!formValues.fullName.trim()) return 'Full name is required.'
    if (!formValues.phone.trim()) return 'Phone is required.'
    if (!formValues.location.address.trim()) return 'Address is required.'
    if (!formValues.location.city.trim()) return 'City is required.'
    if (!formValues.location.district.trim()) return 'District is required.'

    if (!['Admin', 'Manager', 'Employee'].includes(formValues.role)) {
      return 'Invalid user role.'
    }

    if (formValues.role === 'Admin') {
      if (!formValues.adminLevel.trim()) return 'Admin level is required.'
      if (!formValues.department.trim()) return 'Department is required for admins.'
    }

    if (formValues.role === 'Manager' || formValues.role === 'Employee') {
      if (!formValues.employeeId.trim()) return 'Employee ID is required.'
      if (!formValues.department.trim()) return 'Department is required.'
      if (!formValues.designation.trim()) return 'Designation is required.'
      if (formValues.salary && Number(formValues.salary) < 0) {
        return 'Salary cannot be negative.'
      }
    }

    return ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const validationMessage = validateProfile()

    if (validationMessage) {
      setStatus({ type: 'error', message: validationMessage })
      toast.error(validationMessage)
      return
    }

    if (!token) {
      toast.error('Not authenticated')
      return
    }

    setStatus({ type: '', message: '' })
    setSaving(true)

    try {
      const base = {
        fullName: formValues.fullName,
        phone: formValues.phone,
        location: formValues.location,
      }

      let payload = base

      if (formValues.role === 'Admin') {
        payload = {
          ...base,
          adminLevel: formValues.adminLevel,
          department: formValues.department,
          permissions: formValues.permissions
            ? formValues.permissions
                .split(',')
                .map((permission) => permission.trim())
                .filter(Boolean)
            : [],
        }
      }

      if (formValues.role === 'Manager' || formValues.role === 'Employee') {
        payload = {
          ...base,
          employeeId: formValues.employeeId,
          department: formValues.department,
          designation: formValues.designation,
          salary: formValues.salary === '' ? undefined : Number(formValues.salary),
          joiningDate: formValues.joiningDate || undefined,
          status: formValues.status,
        }
      }

      const res = await fetch('http://localhost:3000/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.message || 'Failed to update profile')
      }

      const body = await res.json().catch(() => ({}))

      setStatus({
        type: 'success',
        message: body?.message || 'Profile updated successfully.',
      })

      toast.success(body?.message || 'Profile updated successfully')
    } catch (error) {
      const message = error?.message || 'Failed to update profile'
      setStatus({ type: 'error', message })
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!token) {
      toast.error('Not authenticated')
      return
    }

    const confirmed = window.confirm(
      'Are you sure? This will delete your account permanently.'
    )

    if (!confirmed) return

    setRemoving(true)

    try {
      const res = await fetch('http://localhost:3000/api/users/profile', {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.message || 'Failed to delete account')
      }

      const body = await res.json().catch(() => ({}))
      toast.success(body?.message || 'Account deleted')
      logout()
      navigate('/', { replace: true })
    } catch (error) {
      toast.error(error?.message || 'Failed to delete account')
    } finally {
      setRemoving(false)
    }
  }

  return (
    <>
      <ProfileNav active="profile" />

      <div className="min-h-screen px-4 py-10 bg-blue-50/40">
        <div className="mx-auto flex max-w-4xl flex-col gap-8">
          <div className="flex flex-col gap-2 text-left">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              Profile management
            </p>
            <h1 className="text-3xl font-semibold text-slate-900">
              Manage your account
            </h1>
            <p className="text-sm text-slate-600">
              View, update your contact details, or delete your account securely.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-[1.5fr_1fr]">
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Profile details
                  </p>
                  <p className="text-lg font-semibold text-slate-900">
                    Update your info
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    formValues.isVerified
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {formValues.isVerified ? 'Verified' : 'Pending Verification'}
                </span>
              </div>

              <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-1">
                  <label
                    className="text-sm font-semibold text-slate-800"
                    htmlFor="fullName"
                  >
                    Full name
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={formValues.fullName}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    placeholder="John Doe"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    className="text-sm font-semibold text-slate-800"
                    htmlFor="phone"
                  >
                    Phone
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formValues.phone}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    placeholder="07X XXX XXXX"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label
                      className="text-sm font-semibold text-slate-800"
                      htmlFor="address"
                    >
                      Address
                    </label>
                    <input
                      id="address"
                      name="address"
                      type="text"
                      value={formValues.location.address}
                      onChange={(e) =>
                        handleLocationChange('address', e.target.value)
                      }
                      className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                      placeholder="123 Main Street"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      className="text-sm font-semibold text-slate-800"
                      htmlFor="city"
                    >
                      City
                    </label>
                    <input
                      id="city"
                      name="city"
                      type="text"
                      value={formValues.location.city}
                      onChange={(e) =>
                        handleLocationChange('city', e.target.value)
                      }
                      className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                      placeholder="Colombo"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    className="text-sm font-semibold text-slate-800"
                    htmlFor="district"
                  >
                    District
                  </label>
                  <input
                    id="district"
                    name="district"
                    type="text"
                    value={formValues.location.district}
                    onChange={(e) =>
                      handleLocationChange('district', e.target.value)
                    }
                    className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    placeholder="Gampaha"
                  />
                </div>

                {/* Admin Fields */}
                {formValues.role === 'Admin' && (
                  <div className="grid gap-4 sm:grid-cols-2 rounded-2xl border border-blue-100 bg-blue-50/40 p-4">
                    <div className="space-y-1">
                      <label
                        className="text-sm font-semibold text-slate-800"
                        htmlFor="adminLevel"
                      >
                        Admin Level
                      </label>
                      <select
                        id="adminLevel"
                        name="adminLevel"
                        value={formValues.adminLevel}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                      >
                        <option value="Admin">Admin</option>
                        <option value="SuperAdmin">SuperAdmin</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label
                        className="text-sm font-semibold text-slate-800"
                        htmlFor="department"
                      >
                        Department
                      </label>
                      <input
                        id="department"
                        name="department"
                        type="text"
                        value={formValues.department}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        placeholder="Administration"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label
                        className="text-sm font-semibold text-slate-800"
                        htmlFor="permissions"
                      >
                        Permissions
                      </label>
                      <input
                        id="permissions"
                        name="permissions"
                        type="text"
                        value={formValues.permissions}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        placeholder="users, reports, settings"
                      />
                    </div>
                  </div>
                )}

                {/* Manager / Employee Fields */}
                {(formValues.role === 'Manager' ||
                  formValues.role === 'Employee') && (
                  <div className="grid gap-4 sm:grid-cols-2 rounded-2xl border border-blue-100 bg-blue-50/40 p-4">
                    <div className="space-y-1">
                      <label
                        className="text-sm font-semibold text-slate-800"
                        htmlFor="employeeId"
                      >
                        Employee ID
                      </label>
                      <input
                        id="employeeId"
                        name="employeeId"
                        type="text"
                        value={formValues.employeeId}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        placeholder="EMP001"
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        className="text-sm font-semibold text-slate-800"
                        htmlFor="department"
                      >
                        Department
                      </label>
                      <input
                        id="department"
                        name="department"
                        type="text"
                        value={formValues.department}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        placeholder="HR / Operations / Sales"
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        className="text-sm font-semibold text-slate-800"
                        htmlFor="designation"
                      >
                        Designation
                      </label>
                      <input
                        id="designation"
                        name="designation"
                        type="text"
                        value={formValues.designation}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        placeholder={
                          formValues.role === 'Manager'
                            ? 'Operations Manager'
                            : 'Sales Executive'
                        }
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        className="text-sm font-semibold text-slate-800"
                        htmlFor="salary"
                      >
                        Salary
                      </label>
                      <input
                        id="salary"
                        name="salary"
                        type="number"
                        value={formValues.salary}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                        placeholder="50000"
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        className="text-sm font-semibold text-slate-800"
                        htmlFor="joiningDate"
                      >
                        Joining Date
                      </label>
                      <input
                        id="joiningDate"
                        name="joiningDate"
                        type="date"
                        value={formValues.joiningDate}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                      />
                    </div>

                    <div className="space-y-1">
                      <label
                        className="text-sm font-semibold text-slate-800"
                        htmlFor="status"
                      >
                        Status
                      </label>
                      <select
                        id="status"
                        name="status"
                        value={formValues.status}
                        onChange={handleChange}
                        className="w-full rounded-xl border border-blue-200 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                )}

                {status.message && (
                  <div
                    className={`rounded-lg px-4 py-3 text-sm ${
                      status.type === 'success'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    {status.message}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={saving || loading}
                  className="w-full rounded-xl bg-blue-600 px-4 py-3 text-base font-bold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {saving ? 'Saving...' : 'Save changes'}
                </button>
              </form>
            </div>

            <div className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-blue-100">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Account summary
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  Basics
                </p>

                <div className="mt-3 space-y-2 text-sm text-slate-700">
                  <div className="flex justify-between gap-4">
                    <span>Email</span>
                    <span className="font-semibold text-slate-900 text-right">
                      {formValues.email || '—'}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Role</span>
                    <span className="font-semibold text-slate-900">
                      {formValues.role || '—'}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Department</span>
                    <span className="font-semibold text-slate-900">
                      {formValues.department || '—'}
                    </span>
                  </div>

                  {(formValues.role === 'Manager' ||
                    formValues.role === 'Employee') && (
                    <>
                      <div className="flex justify-between">
                        <span>Employee ID</span>
                        <span className="font-semibold text-slate-900">
                          {formValues.employeeId || '—'}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span>Designation</span>
                        <span className="font-semibold text-slate-900">
                          {formValues.designation || '—'}
                        </span>
                      </div>
                    </>
                  )}

                  <div className="flex justify-between">
                    <span>Status</span>
                    <span
                      className={`font-semibold ${
                        formValues.isVerified
                          ? 'text-blue-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {formValues.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-red-100 bg-red-50 p-4">
                <p className="text-sm font-semibold text-red-700">
                  Delete account
                </p>
                <p className="mt-1 text-xs text-red-600">
                  This action is permanent and cannot be undone.
                </p>

                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={removing}
                  className="mt-3 w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus:ring-2 focus:ring-red-400 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {removing ? 'Deleting...' : 'Delete my account'}
                </button>
              </div>
            </div>
          </div>

          {loading && (
            <div className="text-sm text-slate-500">Loading profile...</div>
          )}
        </div>
      </div>
    </>
  )
}

export default ProfilePage