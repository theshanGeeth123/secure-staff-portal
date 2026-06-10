import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const RegisterForm = () => {
  const initialFormState = {
    // Base User Fields
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'Employee',
    address: '',
    city: '',
    district: '',

    // Admin Specific
    adminLevel: 'Admin',
    permissions: '',

    // Manager / Employee Specific
    employeeId: '',
    department: '',
    designation: '',
    salary: '',
    joiningDate: '',
    status: 'Active',
  };

  const [formValues, setFormValues] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const demoProfile = {
    fullName: 'Demo Employee',
    email: 'demo.employee@company.lk',
    password: 'DemoPass123!',
    confirmPassword: 'DemoPass123!',
    phone: '0712345678',
    role: 'Employee',
    address: '123 Demo Road',
    city: 'Colombo',
    district: 'Colombo',

    adminLevel: 'Admin',
    permissions: '',

    employeeId: 'EMP001',
    department: 'Operations',
    designation: 'Operations Assistant',
    salary: '50000',
    joiningDate: '',
    status: 'Active',
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formValues.fullName.trim()) return 'Full name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email)) return 'Enter a valid email address.';
    if (formValues.password.length < 8) return 'Password must be at least 8 characters.';
    if (!/[A-Z]/.test(formValues.password)) return 'Password needs at least one uppercase letter.';
    if (!/\d/.test(formValues.password)) return 'Password needs at least one number.';
    if (formValues.password !== formValues.confirmPassword) return 'Passwords do not match.';
    if (!/^0\d{9}$/.test(formValues.phone)) return 'Phone must be 10 digits starting with 0.';

    if (!['Admin', 'Manager', 'Employee'].includes(formValues.role)) {
      return 'Please select a valid role.';
    }

    if (formValues.role === 'Admin') {
      if (!formValues.adminLevel.trim()) return 'Admin level is required.';
      if (!formValues.department.trim()) return 'Department is required for admins.';
    }

    if (formValues.role === 'Manager' || formValues.role === 'Employee') {
      if (!formValues.employeeId.trim()) return 'Employee ID is required.';
      if (!formValues.department.trim()) return 'Department is required.';
      if (!formValues.designation.trim()) return 'Designation is required.';
      if (formValues.salary && Number(formValues.salary) < 0) return 'Salary cannot be negative.';
    }

    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationMessage = validateForm();

    if (validationMessage) {
      setStatus({ type: 'error', message: validationMessage });
      toast.error(validationMessage);
      return;
    }

    setStatus({ type: '', message: '' });
    setIsSubmitting(true);

    const payload = {
      fullName: formValues.fullName.trim(),
      email: formValues.email.trim().toLowerCase(),
      password: formValues.password,
      phone: formValues.phone,
      role: formValues.role,
      location: {
        address: formValues.address,
        city: formValues.city,
        district: formValues.district,
      },
    };

    if (formValues.role === 'Admin') {
      payload.adminLevel = formValues.adminLevel;
      payload.department = formValues.department;
      payload.permissions = formValues.permissions
        .split(',')
        .map((permission) => permission.trim())
        .filter(Boolean);
    }

    if (formValues.role === 'Manager' || formValues.role === 'Employee') {
      payload.employeeId = formValues.employeeId;
      payload.department = formValues.department;
      payload.designation = formValues.designation;
      payload.salary = Number(formValues.salary || 0);
      payload.joiningDate = formValues.joiningDate || undefined;
      payload.status = formValues.status;
    }

    try {
      const response = await fetch('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        const message = errorBody?.message || 'Registration failed. Please try again.';
        throw new Error(message);
      }

      await response.json();

      setStatus({
        type: 'success',
        message: 'Registration successful. Redirecting to home...',
      });

      toast.success('Registration successful');
      setFormValues(initialFormState);
      navigate('/', { replace: true });
    } catch (error) {
      const message = error?.message || 'Registration failed. Please try again.';
      setStatus({ type: 'error', message });
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoFill = () => {
    setFormValues(demoProfile);
    setStatus({ type: '', message: '' });
  };

  const passwordChecks = {
    length: formValues.password.length >= 8,
    upper: /[A-Z]/.test(formValues.password),
    number: /\d/.test(formValues.password),
  };

  return (
    <form className="flex flex-col gap-6 w-full max-w-md mx-auto" onSubmit={handleSubmit}>
      {/* --- 1. Basic Information --- */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 pb-2">Basic Info</h3>

        <div className="space-y-1">
          <label className="text-sm font-semibold text-slate-800" htmlFor="fullName">
            Full name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            value={formValues.fullName}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
            placeholder="John Doe"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-semibold text-slate-800" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={formValues.email}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
            placeholder="you@example.com"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-semibold text-slate-800" htmlFor="password">
              Password
            </label>

            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formValues.password}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 pr-12 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                placeholder="••••••••"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-3 flex items-center text-slate-500 transition hover:text-slate-700 focus:outline-none"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 3l18 18" />
                    <path d="M10.73 10.73a2 2 0 0 0 2.54 2.54" />
                    <path d="M9.88 5.12A9.53 9.53 0 0 1 12 5c5 0 9 4 9 7 0 1.22-.55 2.57-1.5 3.82" />
                    <path d="M6.61 6.61C4.06 7.9 2 10.36 2 12c0 1.18.57 2.46 1.57 3.65" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            <div className="mt-2 space-y-1 text-xs text-slate-600">
              <div className={`flex items-center gap-2 ${passwordChecks.length ? 'text-emerald-700' : 'text-slate-500'}`}>
                <span className={`h-2 w-2 rounded-full ${passwordChecks.length ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                <span>At least 8 characters</span>
              </div>

              <div className={`flex items-center gap-2 ${passwordChecks.upper ? 'text-emerald-700' : 'text-slate-500'}`}>
                <span className={`h-2 w-2 rounded-full ${passwordChecks.upper ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                <span>At least one uppercase letter</span>
              </div>

              <div className={`flex items-center gap-2 ${passwordChecks.number ? 'text-emerald-700' : 'text-slate-500'}`}>
                <span className={`h-2 w-2 rounded-full ${passwordChecks.number ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                <span>At least one number</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-800" htmlFor="confirmPassword">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                value={formValues.confirmPassword}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                placeholder="Re-enter your password"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-800" htmlFor="phone">
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formValues.phone}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                placeholder="07X XXX XXXX"
              />
            </div>
          </div>
        </div>
      </div>

      {/* --- 2. Location Details --- */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 pb-2">Location</h3>

        <div className="space-y-1">
          <label className="text-sm font-semibold text-slate-800" htmlFor="address">
            Address
          </label>
          <input
            id="address"
            name="address"
            type="text"
            value={formValues.address}
            onChange={handleChange}
            className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
            placeholder="123 Main Street"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-semibold text-slate-800" htmlFor="city">
              City
            </label>
            <input
              id="city"
              name="city"
              type="text"
              value={formValues.city}
              onChange={handleChange}
              className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              placeholder="Colombo"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-semibold text-slate-800" htmlFor="district">
              District
            </label>
            <input
              id="district"
              name="district"
              type="text"
              value={formValues.district}
              onChange={handleChange}
              className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              placeholder="Colombo"
            />
          </div>
        </div>
      </div>

      {/* --- 3. Role Selection & Specific Details --- */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 pb-2">Account Type</h3>

        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-800" htmlFor="role">
            User Role
          </label>

          <div className="relative">
            <select
              id="role"
              name="role"
              value={formValues.role}
              onChange={handleChange}
              className="w-full appearance-none rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
            >
              <option value="Admin">Admin</option>
              <option value="Manager">Manager</option>
              <option value="Employee">Employee</option>
            </select>

            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">
              ▾
            </span>
          </div>
        </div>

        {/* Dynamic Fields: Admin */}
        {formValues.role === 'Admin' && (
          <div className="grid grid-cols-1 gap-4 animate-fade-in-up">
            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-800" htmlFor="adminLevel">
                Admin Level
              </label>
              <select
                id="adminLevel"
                name="adminLevel"
                value={formValues.adminLevel}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              >
                <option value="Admin">Admin</option>
                <option value="SuperAdmin">SuperAdmin</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-800" htmlFor="department">
                Department
              </label>
              <input
                id="department"
                name="department"
                type="text"
                value={formValues.department}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                placeholder="Administration"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-800" htmlFor="permissions">
                Permissions
              </label>
              <input
                id="permissions"
                name="permissions"
                type="text"
                value={formValues.permissions}
                onChange={handleChange}
                className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                placeholder="users, reports, settings"
              />
            </div>
          </div>
        )}

        {/* Dynamic Fields: Manager / Employee */}
        {(formValues.role === 'Manager' || formValues.role === 'Employee') && (
          <div className="grid grid-cols-1 gap-4 animate-fade-in-up">
            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-800" htmlFor="employeeId">
                Employee ID
              </label>
              <input
                id="employeeId"
                name="employeeId"
                type="text"
                value={formValues.employeeId}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                placeholder={formValues.role === 'Manager' ? 'MNG001' : 'EMP001'}
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-800" htmlFor="department">
                Department
              </label>
              <input
                id="department"
                name="department"
                type="text"
                value={formValues.department}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                placeholder="HR / Operations / Sales"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-800" htmlFor="designation">
                Designation
              </label>
              <input
                id="designation"
                name="designation"
                type="text"
                value={formValues.designation}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                placeholder={formValues.role === 'Manager' ? 'Operations Manager' : 'Sales Executive'}
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-800" htmlFor="salary">
                Salary
              </label>
              <input
                id="salary"
                name="salary"
                type="number"
                value={formValues.salary}
                onChange={handleChange}
                className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                placeholder="50000"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-800" htmlFor="joiningDate">
                Joining Date
              </label>
              <input
                id="joiningDate"
                name="joiningDate"
                type="date"
                value={formValues.joiningDate}
                onChange={handleChange}
                className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold text-slate-800" htmlFor="status">
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formValues.status}
                onChange={handleChange}
                className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {status.message && (
        <div
          className={`rounded-lg px-4 py-3 text-sm ${
            status.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {status.message}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full mt-4 rounded-xl bg-green-500 px-4 py-4 text-base font-bold text-white shadow-lg shadow-green-500/30 transition hover:bg-green-600 focus:ring-2 focus:ring-green-400 focus:ring-offset-2 active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? 'Creating Account...' : 'Create Account'}
      </button>

      <button
        type="button"
        onClick={handleDemoFill}
        disabled={isSubmitting}
        className="w-full rounded-xl border border-emerald-200 px-4 py-3 text-base font-semibold text-emerald-800 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 focus:ring-2 focus:ring-emerald-200 focus:ring-offset-2 active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
      >
        Fill demo details
      </button>
    </form>
  );
};

export default RegisterForm;