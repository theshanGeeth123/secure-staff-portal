import express from 'express';

import {
  getUserProfile,
  updateUserProfile,
  deleteUserProfile,

  getAllUsersAdmin,
  getUserByIdAdmin,
  updateUserAdmin,
  deleteUserAdmin,

  getAdmins,
  getManagers,
  getEmployees,
  getStaffUsers
} from '../controllers/userController.js';

import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Logged-in user's own profile
router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);
router.delete('/profile', protect, deleteUserProfile);

// Admin user management
router.get('/admin/users', protect, authorizeRoles('Admin'), getAllUsersAdmin);
router.get('/admin/users/:id', protect, authorizeRoles('Admin'), getUserByIdAdmin);
router.put('/admin/users/:id', protect, authorizeRoles('Admin'), updateUserAdmin);
router.delete('/admin/users/:id', protect, authorizeRoles('Admin'), deleteUserAdmin);

// Filtered user lists
router.get('/admins', protect, authorizeRoles('Admin'), getAdmins);
router.get('/managers', protect, authorizeRoles('Admin', 'Manager'), getManagers);
router.get('/employees', protect, authorizeRoles('Admin', 'Manager'), getEmployees);
router.get('/staff', protect, authorizeRoles('Admin', 'Manager'), getStaffUsers);

export default router;