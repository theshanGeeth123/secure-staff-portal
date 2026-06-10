import express from 'express';

import {
  register,
  login,
  googleLogin,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  testEmail,
  verifyEmail,
  requestVerificationOTP,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';

import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public auth routes
router.post('/register', register);
router.post('/login', login);
router.post('/google-login', googleLogin);

// Email / OTP routes
router.post('/test-email', testEmail);
router.post('/verify-email', verifyEmail);
router.post('/request-otp', requestVerificationOTP);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Admin user management routes
router.get('/users', protect, authorizeRoles('Admin'), getAllUsers);
router.get('/users/:id', protect, authorizeRoles('Admin'), getUserById);
router.put('/users/:id', protect, authorizeRoles('Admin'), updateUser);
router.delete('/users/:id', protect, authorizeRoles('Admin'), deleteUser);

export default router;