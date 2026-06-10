import User from '../models/User.js';
import Admin from '../models/Admin.js';
import Manager from '../models/Manager.js';
import Employee from '../models/Employee.js';

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import sendEmail from '../utils/sendEmail.js';
import { OAuth2Client } from 'google-auth-library';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const createToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET || 'super_secret_agri_key',
    {
      expiresIn: '1d',
    }
  );
};

const formatAuthUser = (user) => {
  return {
    id: user._id,
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isVerified: user.isVerified,

    employeeId: user.employeeId || null,
    department: user.department || null,
    designation: user.designation || null,
    salary: user.salary || null,
    joiningDate: user.joiningDate || null,
    status: user.status || null,

    adminLevel: user.adminLevel || null,
    permissions: user.permissions || [],

    location: user.location || {
      address: '',
      city: '',
      district: '',
    },

    googleId: user.googleId || null,
    authProvider: user.authProvider || 'local',
    profilePicture: user.profilePicture || '',
  };
};

// ===============================
// REGISTER USER
// ===============================
export const register = async (req, res) => {
  try {
    const {
      role,
      email,
      password,
      fullName,
      phone,
      ...roleSpecificData
    } = req.body;

    if (!role || !email || !password || !fullName) {
      return res.status(400).json({
        message: 'Role, full name, email and password are required'
      });
    }

    const allowedRoles = ['Admin', 'Manager', 'Employee'];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: 'Invalid role provided'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({
        message: 'User already exists with this email'
      });
    }

    // Required field validation for Manager and Employee
    if (['Manager', 'Employee'].includes(role)) {
      if (!roleSpecificData.employeeId) {
        return res.status(400).json({
          message: 'Employee ID is required'
        });
      }

      if (!roleSpecificData.department) {
        return res.status(400).json({
          message: 'Department is required'
        });
      }

      if (!roleSpecificData.designation) {
        return res.status(400).json({
          message: 'Designation is required'
        });
      }
    }

    // Required field validation for Admin
    if (role === 'Admin') {
      roleSpecificData.adminLevel = roleSpecificData.adminLevel || 'Admin';
      roleSpecificData.department = roleSpecificData.department || 'Administration';
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userData = {
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      ...roleSpecificData
    };

    let newUser;

    switch (role) {
      case 'Admin':
        newUser = new Admin(userData);
        break;

      case 'Manager':
        newUser = new Manager(userData);
        break;

      case 'Employee':
        newUser = new Employee(userData);
        break;

      default:
        return res.status(400).json({
          message: 'Invalid role provided'
        });
    }

    await newUser.save();

    res.status(201).json({
      success: true,
      message: `${role} registered successfully`,
      user: {
        id: newUser._id,
        fullName: newUser.fullName,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        isVerified: newUser.isVerified,

        employeeId: newUser.employeeId || null,
        department: newUser.department || null,
        designation: newUser.designation || null,
        salary: newUser.salary || null,
        status: newUser.status || null,

        adminLevel: newUser.adminLevel || null,
        permissions: newUser.permissions || []
      }
    });
  } catch (error) {
    console.error('Register error:', error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: 'Duplicate value found',
        error: error.keyValue
      });
    }

    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

// ===============================
// LOGIN USER
// ===============================
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return res.status(400).json({
        message: 'Invalid email or password'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: 'Invalid email or password'
      });
    }

    // const token = jwt.sign(
    //   {
    //     id: user._id,
    //     role: user.role
    //   },
    //   process.env.JWT_SECRET || 'super_secret_agri_key',
    //   {
    //     expiresIn: '1d'
    //   }
    // );

    const token = createToken(user);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: formatAuthUser(user)
    });
  } catch (error) {
    console.error('Login error:', error);

    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

// ===============================
// GOOGLE LOGIN USER
// ===============================
export const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        message: 'Google credential is required',
      });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).json({
        message: 'Google Client ID is missing in backend .env',
      });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload?.email) {
      return res.status(400).json({
        message: 'Google account email not found',
      });
    }

    const normalizedEmail = payload.email.toLowerCase().trim();

    let user = await User.findOne({
      $or: [{ email: normalizedEmail }, { googleId: payload.sub }],
    });

    if (!user) {
      user = await Employee.create({
        fullName: payload.name || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        googleId: payload.sub,
        authProvider: 'google',
        profilePicture: payload.picture || '',
        isVerified: true,

        role: 'Employee',
        phone: '',

        employeeId: `GOOGLE-${Date.now()}`,
        department: 'General',
        designation: 'Employee',
        salary: 0,
        status: 'Active',

        location: {
          address: '',
          city: '',
          district: '',
        },
      });
    } else {
      user.googleId = user.googleId || payload.sub;
      user.authProvider = user.authProvider || 'google';
      user.profilePicture = user.profilePicture || payload.picture || '';
      user.isVerified = true;

      await user.save();
    }

    const token = createToken(user);

    return res.status(200).json({
      success: true,
      message: 'Google login successful',
      token,
      user: formatAuthUser(user),
    });
  } catch (error) {
    console.error('Google login error:', error);

    return res.status(500).json({
      message: 'Google login failed',
      error: error.message,
    });
  }
};

// ===============================
// GET ALL USERS
// ===============================
export const getAllUsers = async (req, res) => {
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
    console.error('Get all users error:', error);

    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

// ===============================
// GET USER BY ID
// ===============================
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id)
      .select('-password -otp -otpExpires -resetPasswordOtp -resetPasswordExpires');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get user by id error:', error);

    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

// ===============================
// UPDATE USER
// ===============================
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const {
      password,
      email,
      role,
      ...updateData
    } = req.body;

    // Do not allow role change from this method
    // Do not allow password update from this method

    if (email) {
      const normalizedEmail = email.toLowerCase().trim();

      const emailExists = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: id }
      });

      if (emailExists) {
        return res.status(400).json({
          message: 'Email already used by another user'
        });
      }

      updateData.email = normalizedEmail;
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    ).select('-password -otp -otpExpires -resetPasswordOtp -resetPasswordExpires');

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update user error:', error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: 'Duplicate value found',
        error: error.keyValue
      });
    }

    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

// ===============================
// DELETE USER
// ===============================
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        message: 'User id is required'
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    await User.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'User removed successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);

    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

// ===============================
// TEST EMAIL
// ===============================
export const testEmail = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: 'Email is required'
      });
    }

    await sendEmail({
      email,
      subject: 'AUTH Test Email',
      message: 'Hello! If you are reading this, your Nodemailer is working perfectly!'
    });

    res.status(200).json({
      success: true,
      message: 'Test email sent successfully!'
    });
  } catch (error) {
    console.error('Test email error:', error);

    res.status(500).json({
      message: 'Email failed to send',
      error: error.message
    });
  }
};

// ===============================
// REQUEST VERIFICATION OTP
// ===============================
export const requestVerificationOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: 'Email is required'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        message: 'Account is already verified'
      });
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    user.otp = otpCode;
    user.otpExpires = Date.now() + 10 * 60 * 1000;

    await user.save();

    const emailMessage = `Hello ${user.fullName},

You requested an account verification code.

Your OTP is: ${otpCode}

This code will expire in 10 minutes.`;

    await sendEmail({
      email: user.email,
      subject: 'AUTH - Your Verification Code',
      message: emailMessage
    });

    res.status(200).json({
      success: true,
      message: 'OTP sent successfully to your email!'
    });
  } catch (error) {
    console.error('Request OTP error:', error);

    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

// ===============================
// VERIFY EMAIL OTP
// ===============================
export const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        message: 'Email and OTP are required'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        message: 'User is already verified'
      });
    }

    if (user.otp !== otp) {
      return res.status(400).json({
        message: 'Invalid OTP code'
      });
    }

    if (!user.otpExpires || user.otpExpires < Date.now()) {
      return res.status(400).json({
        message: 'OTP has expired. Please request a new one.'
      });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Email verified successfully! You can now log in.'
    });
  } catch (error) {
    console.error('Verify email error:', error);

    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

// ===============================
// FORGOT PASSWORD
// ===============================
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: 'Email is required'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const resetOtp = Math.floor(100000 + Math.random() * 900000).toString();

    user.resetPasswordOtp = resetOtp;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    const emailMessage = `Hello ${user.fullName},

You requested a password reset.

Your OTP is: ${resetOtp}

This code will expire in 15 minutes.

If you did not request this, please ignore this email.`;

    await sendEmail({
      email: user.email,
      subject: 'AUTH - Password Reset Code',
      message: emailMessage
    });

    res.status(200).json({
      success: true,
      message: 'Password reset OTP sent to your email'
    });
  } catch (error) {
    console.error('Forgot password error:', error);

    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};

// ===============================
// RESET PASSWORD
// ===============================
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        message: 'Email, OTP and new password are required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    if (user.resetPasswordOtp !== otp) {
      return res.status(400).json({
        message: 'Invalid OTP'
      });
    }

    if (!user.resetPasswordExpires || user.resetPasswordExpires < Date.now()) {
      return res.status(400).json({
        message: 'OTP has expired. Please request a new one.'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    user.resetPasswordOtp = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successfully! You can now log in with your new password.'
    });
  } catch (error) {
    console.error('Reset password error:', error);

    res.status(500).json({
      message: 'Server error',
      error: error.message
    });
  }
};