import mongoose from 'mongoose';

const baseOptions = {
  discriminatorKey: 'role',
  collection: 'users',
  timestamps: true,
};

const UserSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      select: false,
      required: function () {
        return !this.googleId;
      },
    },

    phone: {
      type: String,
      required: function () {
        return !this.googleId;
      },
      default: '',
    },

    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },

    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },

    profilePicture: {
      type: String,
      default: '',
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    otp: {
      type: String,
    },

    otpExpires: {
      type: Date,
    },

    resetPasswordOtp: {
      type: String,
    },

    resetPasswordExpires: {
      type: Date,
    },

    location: {
      address: { type: String, default: '' },
      city: { type: String, default: '' },
      district: { type: String, default: '' },
    },
  },
  baseOptions
);

const User = mongoose.model('User', UserSchema);

export default User;