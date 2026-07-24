const mongoose = require('mongoose');

const shopifySchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email address']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    match: [/^\+?[\d\s-]{10,}$/, 'Please enter a valid phone number']
  },
  company: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxlength: [100, 'Company name cannot exceed 100 characters']
  },
  role: {
    type: String,
    required: [true, 'Role is required'],
    trim: true,
    enum: ['Owner / Founder', 'CEO / Director', 'Manager', 'Marketing Lead', 'Other']
  },
  revenue: {
    type: String,
    required: [true, 'Annual revenue is required'],
    trim: true,
    enum: ['Under $100K', '$100K – $500K', '$500K – $1M', '$1M – $5M', '$5M+']
  },
  service: {
    type: String,
    required: [true, 'Service type is required'],
    trim: true,
    enum: ['Store Setup & Launch', 'Theme Customization', 'App Integration', 'Store Optimization', 'Full Management']
  },
  status: {
    type: String,
    enum: ['pending', 'contacted', 'in-progress', 'completed', 'spam'],
    default: 'pending'
  },
  ipAddress: {
    type: String,
    default: null
  },
  userAgent: {
    type: String,
    default: null
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
shopifySchema.index({ email: 1 });
shopifySchema.index({ status: 1 });
shopifySchema.index({ submittedAt: -1 });

module.exports = mongoose.model('Shopify', shopifySchema);
