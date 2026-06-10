import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AuthContext = createContext(null);

const AUTH_USER_KEY = 'authUser';
const AUTH_TOKEN_KEY = 'authToken';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem(AUTH_USER_KEY);
    const storedToken = localStorage.getItem(AUTH_TOKEN_KEY);

    if (storedUser && storedToken) {
      try {
        const parsedUser = JSON.parse(storedUser);

        setUser(parsedUser);
        setToken(storedToken);
      } catch (error) {
        localStorage.removeItem(AUTH_USER_KEY);
        localStorage.removeItem(AUTH_TOKEN_KEY);
      }
    }

    setIsAuthReady(true);
  }, []);

  const login = (userData, authToken) => {
    if (!userData || !authToken) return;

    const safeUser = {
      id: userData.id || userData._id || '',
      _id: userData._id || userData.id || '',
      fullName: userData.fullName || '',
      email: userData.email || '',
      phone: userData.phone || '',
      role: userData.role || 'Employee',
      isVerified: Boolean(userData.isVerified),

      employeeId: userData.employeeId || '',
      department: userData.department || '',
      designation: userData.designation || '',
      salary: userData.salary ?? '',
      joiningDate: userData.joiningDate || '',
      status: userData.status || 'Active',

      adminLevel: userData.adminLevel || '',
      permissions: Array.isArray(userData.permissions) ? userData.permissions : [],

      location: userData.location || {
        address: '',
        city: '',
        district: '',
      },
    };

    setUser(safeUser);
    setToken(authToken);

    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(safeUser));
    localStorage.setItem(AUTH_TOKEN_KEY, authToken);

    setIsAuthReady(true);
  };

  const updateUser = (updatedUserData) => {
    setUser((prevUser) => {
      const nextUser = {
        ...(prevUser || {}),
        ...(updatedUserData || {}),
      };

      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
      return nextUser;
    });
  };

  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem(AUTH_TOKEN_KEY);

    setIsAuthReady(true);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthReady,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
      updateUser,
    }),
    [user, token, isAuthReady]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
};