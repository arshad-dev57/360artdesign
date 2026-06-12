const mongoose = require('mongoose');

const pricingFeatureSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true
  }
});

const pricingPlanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Plan name is required'],
    trim: true,

  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['estore', 'website', 'shopify', 'branding', 'video', 'seo'],
    trim: true
  },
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
  addOn: {
    type: String,
    default: '',
    trim: true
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

pricingPlanSchema.pre('save', function() {
  this.updatedAt = Date.now();
});

pricingPlanSchema.index({ category: 1, order: 1 });
pricingPlanSchema.index({ isActive: 1 });

module.exports = mongoose.model('Pricing', pricingPlanSchema);