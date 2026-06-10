import mongoose from 'mongoose';
import User from './User.js';

const AdminSchema = new mongoose.Schema({
  adminLevel: {
    type: String,
    enum: ['SuperAdmin', 'Admin'],
    default: 'Admin'
  },
  department: {
    type: String,
    default: 'Administration'
  },
  permissions: [{
    type: String
  }]
});

const Admin = User.discriminator('Admin', AdminSchema);

export default Admin;