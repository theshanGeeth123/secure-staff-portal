import User from '../models/User.js';

// ===============================
// USER FUNCTIONS - OWN PROFILE
// ===============================

// 1. Get Logged-in User's Profile
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password -otp -otpExpires -resetPasswordOtp -resetPasswordExpires');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get user profile error:', error);

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// 2. Update Logged-in User's Profile
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (req.body.password) {
      return res.status(400).json({
        success: false,
        message: 'You cannot update your password here. Please use the reset password flow.'
      });
    }

    if (req.body.role) {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your role from profile update.'
      });
    }

    if (req.body.email) {
      const normalizedEmail = req.body.email.toLowerCase().trim();

      const emailExists = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id }
      });

      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'Email already used by another user'
        });
      }

      user.email = normalizedEmail;
    }

    // Common fields
    if (req.body.fullName !== undefined) user.fullName = req.body.fullName;
    if (req.body.phone !== undefined) user.phone = req.body.phone;
    if (req.body.location !== undefined) user.location = req.body.location;

    // Role-specific updates
    switch (user.role) {
      case 'Admin':
        if (req.body.adminLevel !== undefined) user.adminLevel = req.body.adminLevel;
        if (req.body.department !== undefined) user.department = req.body.department;
        if (req.body.permissions !== undefined) {
          user.permissions = Array.isArray(req.body.permissions)
            ? req.body.permissions
            : String(req.body.permissions)
                .split(',')
                .map(permission => permission.trim())
                .filter(Boolean);
        }
        break;

      case 'Manager':
        if (req.body.employeeId !== undefined) user.employeeId = req.body.employeeId;
        if (req.body.department !== undefined) user.department = req.body.department;
        if (req.body.designation !== undefined) user.designation = req.body.designation;
        if (req.body.salary !== undefined) user.salary = Number(req.body.salary);
        if (req.body.joiningDate !== undefined) user.joiningDate = req.body.joiningDate;
        if (req.body.status !== undefined) user.status = req.body.status;
        break;

      case 'Employee':
        if (req.body.employeeId !== undefined) user.employeeId = req.body.employeeId;
        if (req.body.department !== undefined) user.department = req.body.department;
        if (req.body.designation !== undefined) user.designation = req.body.designation;
        if (req.body.salary !== undefined) user.salary = Number(req.body.salary);
        if (req.body.joiningDate !== undefined) user.joiningDate = req.body.joiningDate;
        if (req.body.status !== undefined) user.status = req.body.status;
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid user role'
        });
    }

    const updatedUser = await user.save();

    const safeUser = await User.findById(updatedUser._id)
      .select('-password -otp -otpExpires -resetPasswordOtp -resetPasswordExpires');

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: safeUser
    });
  } catch (error) {
    console.error('Update user profile error:', error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate value found',
        error: error.keyValue
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// 3. Delete Logged-in User's Account
export const deleteUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Your account has been deleted successfully.'
    });
  } catch (error) {
    console.error('Delete user profile error:', error);

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// ===============================
// ADMIN FUNCTIONS
// ===============================

// 4. Admin Get All Users
export const getAllUsersAdmin = async (req, res) => {
  try {
    const users = await User.find({})
      .select('-password -otp -otpExpires -resetPasswordOtp -resetPasswordExpires')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    console.error('Admin get all users error:', error);

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// 5. Admin Get User By ID
export const getUserByIdAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -otp -otpExpires -resetPasswordOtp -resetPasswordExpires');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Admin get user by id error:', error);

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// 6. Admin Update Any User
export const updateUserAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const {
      password,
      role,
      email,
      ...updateData
    } = req.body;

    // Do not allow password update here
    if (password) {
      return res.status(400).json({
        success: false,
        message: 'Password cannot be updated here. Use reset password flow.'
      });
    }

    // Safer: do not allow role change from this update method
    if (role && role !== user.role) {
      return res.status(400).json({
        success: false,
        message: 'Role cannot be changed from this method.'
      });
    }

    if (email) {
      const normalizedEmail = email.toLowerCase().trim();

      const emailExists = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: id }
      });

      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'Email already used by another user'
        });
      }

      user.email = normalizedEmail;
    }

    // Common fields
    if (updateData.fullName !== undefined) user.fullName = updateData.fullName;
    if (updateData.phone !== undefined) user.phone = updateData.phone;
    if (updateData.location !== undefined) user.location = updateData.location;
    if (updateData.isVerified !== undefined) user.isVerified = updateData.isVerified;

    // Role-specific fields
    switch (user.role) {
      case 'Admin':
        if (updateData.adminLevel !== undefined) user.adminLevel = updateData.adminLevel;
        if (updateData.department !== undefined) user.department = updateData.department;
        if (updateData.permissions !== undefined) {
          user.permissions = Array.isArray(updateData.permissions)
            ? updateData.permissions
            : String(updateData.permissions)
                .split(',')
                .map(permission => permission.trim())
                .filter(Boolean);
        }
        break;

      case 'Manager':
      case 'Employee':
        if (updateData.employeeId !== undefined) user.employeeId = updateData.employeeId;
        if (updateData.department !== undefined) user.department = updateData.department;
        if (updateData.designation !== undefined) user.designation = updateData.designation;
        if (updateData.salary !== undefined) user.salary = Number(updateData.salary);
        if (updateData.joiningDate !== undefined) user.joiningDate = updateData.joiningDate;
        if (updateData.status !== undefined) user.status = updateData.status;
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid user role'
        });
    }

    const updatedUser = await user.save();

    const safeUser = await User.findById(updatedUser._id)
      .select('-password -otp -otpExpires -resetPasswordOtp -resetPasswordExpires');

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      user: safeUser
    });
  } catch (error) {
    console.error('Admin update user error:', error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate value found',
        error: error.keyValue
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// 7. Admin Delete Any User By ID
export const deleteUserAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own admin account from here.'
      });
    }

    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: `User ${user.fullName} has been removed by Admin.`
    });
  } catch (error) {
    console.error('Admin delete user error:', error);

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// ===============================
// FILTERED USER LISTS
// ===============================

// 8. Get Admin Users
export const getAdmins = async (req, res) => {
  try {
    const admins = await User.find({ role: 'Admin' })
      .select('-password -otp -otpExpires -resetPasswordOtp -resetPasswordExpires')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: admins.length,
      data: admins
    });
  } catch (error) {
    console.error('Get admins error:', error);

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// 9. Get Manager Users
export const getManagers = async (req, res) => {
  try {
    const managers = await User.find({ role: 'Manager' })
      .select('-password -otp -otpExpires -resetPasswordOtp -resetPasswordExpires')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: managers.length,
      data: managers
    });
  } catch (error) {
    console.error('Get managers error:', error);

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// 10. Get Employee Users
export const getEmployees = async (req, res) => {
  try {
    const employees = await User.find({ role: 'Employee' })
      .select('-password -otp -otpExpires -resetPasswordOtp -resetPasswordExpires')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: employees.length,
      data: employees
    });
  } catch (error) {
    console.error('Get employees error:', error);

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// 11. Get Staff Users: Admin + Manager + Employee
export const getStaffUsers = async (req, res) => {
  try {
    const staff = await User.find({
      role: { $in: ['Admin', 'Manager', 'Employee'] }
    })
      .select('-password -otp -otpExpires -resetPasswordOtp -resetPasswordExpires')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: staff.length,
      data: staff
    });
  } catch (error) {
    console.error('Get staff users error:', error);

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// ===============================
// REMOVED OLD LOGO FUNCTIONS
// ===============================
// These old functions are no longer needed because
// Farmer, Distributor, Transporter and Cloudinary logo handling were removed.
// Keeping safe responses here prevents route import errors if old routes still exist.

export const removeLogo = async (req, res) => {
  return res.status(410).json({
    success: false,
    message: 'Logo feature has been removed from this user management system.'
  });
};

export const getUserLogo = async (req, res) => {
  return res.status(410).json({
    success: false,
    message: 'Logo feature has been removed from this user management system.'
  });
};

export const updateLogoOnly = async (req, res) => {
  return res.status(410).json({
    success: false,
    message: 'Logo feature has been removed from this user management system.'
  });
};

export const getAllDistributorLogos = async (req, res) => {
  return res.status(410).json({
    success: false,
    message: 'Distributor logo feature has been removed from this user management system.'
  });
};

export const getAllTransporterLogos = async (req, res) => {
  return res.status(410).json({
    success: false,
    message: 'Transporter logo feature has been removed from this user management system.'
  });
};