const Pricing = require('../models/Pricing');

// @desc    Get all pricing plans
// @route   GET /api/pricing
// @access  Public
exports.getAllPricing = async (req, res) => {
  try {
    const { category, isActive, limit = 100, page = 1 } = req.query;
    
    let filter = {};
    if (category) filter.category = category;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const pricing = await Pricing.find(filter)
      .sort({ order: 1, createdAt: 1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Pricing.countDocuments(filter);
    
    // Group by category for easier frontend consumption
    const groupedByCategory = {
      estore: [],
      website: [],
      shopify: [],
      branding: [],
      video: [],
      seo: []
    };
    
    pricing.forEach(plan => {
      if (groupedByCategory[plan.category]) {
        groupedByCategory[plan.category].push(plan);
      }
    });
    
    res.status(200).json({
      success: true,
      count: pricing.length,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      data: pricing,
      grouped: groupedByCategory
    });
  } catch (error) {
    console.error('Get pricing error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching pricing'
    });
  }
};

// @desc    Get pricing by category
// @route   GET /api/pricing/category/:category
// @access  Public
exports.getPricingByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 50 } = req.query;
    
    const pricing = await Pricing.find({ 
      category, 
      isActive: true 
    })
      .sort({ order: 1 })
      .limit(parseInt(limit));
    
    res.status(200).json({
      success: true,
      count: pricing.length,
      category,
      data: pricing
    });
  } catch (error) {
    console.error('Get pricing by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching pricing'
    });
  }
};

// @desc    Get single pricing plan
// @route   GET /api/pricing/:id
// @access  Public
exports.getPricingById = async (req, res) => {
  try {
    const pricing = await Pricing.findById(req.params.id);
    
    if (!pricing) {
      return res.status(404).json({
        success: false,
        message: 'Pricing plan not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: pricing
    });
  } catch (error) {
    console.error('Get pricing by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching pricing plan'
    });
  }
};

// @desc    Create pricing plan (Admin only)
// @route   POST /api/pricing
// @access  Private/Admin
exports.createPricing = async (req, res) => {
  try {
    const { name, category, price, originalPrice, addOn, features, phone, order, isActive } = req.body;
    
    if (!name || !category || !price || !originalPrice || !features || !Array.isArray(features)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, category, price, originalPrice, and features array'
      });
    }
    
    const pricing = new Pricing({
      name,
      category,
      price,
      originalPrice,
      addOn: addOn || '',
      features,
      phone: phone || '1-877-280-0258',
      order: order || 0,
      isActive: isActive !== undefined ? isActive : true
    });
    
    await pricing.save();
    
    res.status(201).json({
      success: true,
      message: 'Pricing plan created successfully',
      data: pricing
    });
  } catch (error) {
    console.error('Create pricing error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while creating pricing plan'
    });
  }
};

// @desc    Update pricing plan (Admin only)
// @route   PUT /api/pricing/:id
// @access  Private/Admin
exports.updatePricing = async (req, res) => {
  try {
    const { name, category, price, originalPrice, addOn, features, phone, order, isActive } = req.body;
    const pricing = await Pricing.findById(req.params.id);
    
    if (!pricing) {
      return res.status(404).json({
        success: false,
        message: 'Pricing plan not found'
      });
    }
    
    if (name) pricing.name = name;
    if (category) pricing.category = category;
    if (price) pricing.price = price;
    if (originalPrice) pricing.originalPrice = originalPrice;
    if (addOn !== undefined) pricing.addOn = addOn;
    if (features && Array.isArray(features)) pricing.features = features;
    if (phone) pricing.phone = phone;
    if (order !== undefined) pricing.order = order;
    if (isActive !== undefined) pricing.isActive = isActive;
    
    pricing.updatedAt = Date.now();
    await pricing.save();
    
    res.status(200).json({
      success: true,
      message: 'Pricing plan updated successfully',
      data: pricing
    });
  } catch (error) {
    console.error('Update pricing error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while updating pricing plan'
    });
  }
};

// @desc    Delete pricing plan (Admin only)
// @route   DELETE /api/pricing/:id
// @access  Private/Admin
exports.deletePricing = async (req, res) => {
  try {
    const pricing = await Pricing.findById(req.params.id);
    
    if (!pricing) {
      return res.status(404).json({
        success: false,
        message: 'Pricing plan not found'
      });
    }
    
    await pricing.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Pricing plan deleted successfully'
    });
  } catch (error) {
    console.error('Delete pricing error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting pricing plan'
    });
  }
};

// @desc    Bulk upload pricing plans (Admin only)
// @route   POST /api/pricing/bulk
// @access  Private/Admin
exports.bulkUploadPricing = async (req, res) => {
  try {
    const { plans } = req.body;
    
    if (!plans || !Array.isArray(plans)) {
      return res.status(400).json({
        success: false,
        message: 'Plans array is required'
      });
    }
    
    const results = {
      success: [],
      failed: []
    };
    
    for (const plan of plans) {
      try {
        const newPlan = new Pricing({
          name: plan.name,
          category: plan.category,
          price: plan.price,
          originalPrice: plan.originalPrice,
          addOn: plan.addOn || '',
          features: plan.features,
          phone: plan.phone || '1-877-280-0258',
          order: plan.order || 0,
          isActive: plan.isActive !== undefined ? plan.isActive : true
        });
        
        await newPlan.save();
        results.success.push(newPlan);
      } catch (error) {
        results.failed.push({ plan, error: error.message });
      }
    }
    
    res.status(201).json({
      success: true,
      message: `Bulk upload completed: ${results.success.length} success, ${results.failed.length} failed`,
      data: results
    });
  } catch (error) {
    console.error('Bulk upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during bulk upload'
    });
  }
};