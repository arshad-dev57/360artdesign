const mongoose = require('mongoose');

const comboPackageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Package name is required'],
    trim: true,
    maxlength: [200, 'Name cannot exceed 200 characters']
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  services: [{
    type: String,
    required: true,
    trim: true
  }],
  price: {
    type: String,
    required: [true, 'Price is required'],
    trim: true
  },
  originalPrice: {
    type: String,
    required: [true, 'Original price is required'],
    trim: true
  },
  savings: {
    type: String,
    default: '',
    trim: true
  },
  badge: {
    type: String,
    default: '',
    trim: true
  },
  isPopular: {
    type: Boolean,
    default: false
  },
  features: [{
    type: String,
    required: true
  }],
  phone: {
    type: String,
    default: '1-877-280-0258',
    trim: true
  },
  order: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create slug from name before saving
comboPackageSchema.pre('save', function() {
  this.updatedAt = Date.now();
  if (this.name && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
});

// Index for faster queries
comboPackageSchema.index({ order: 1, createdAt: -1 });
comboPackageSchema.index({ isActive: 1 });
comboPackageSchema.index({ slug: 1 });

module.exports = mongoose.model('ComboPackage', comboPackageSchema);