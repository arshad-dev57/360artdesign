const ComboPackage = require('../models/ComboPackage');

// ==================== COMBO PACKAGE CRUD OPERATIONS ====================

// @desc    Get all combo packages
// @route   GET /api/combo-packages
// @access  Public
exports.getAllComboPackages = async (req, res) => {
  try {
    const { isActive, limit = 50, page = 1 } = req.query;
    
    let filter = {};
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const packages = await ComboPackage.find(filter)
      .sort({ order: 1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await ComboPackage.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: packages.length,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      data: packages
    });
  } catch (error) {
    console.error('Get combo packages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching combo packages'
    });
  }
};

// @desc    Get combo package by slug
// @route   GET /api/combo-packages/slug/:slug
// @access  Public
exports.getComboPackageBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const comboPackage = await ComboPackage.findOne({ slug, isActive: true });
    
    if (!comboPackage) {
      return res.status(404).json({
        success: false,
        message: 'Combo package not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: comboPackage
    });
  } catch (error) {
    console.error('Get combo package by slug error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching combo package'
    });
  }
};

// @desc    Get combo package by ID
// @route   GET /api/combo-packages/:id
// @access  Public
exports.getComboPackageById = async (req, res) => {
  try {
    const comboPackage = await ComboPackage.findById(req.params.id);
    
    if (!comboPackage) {
      return res.status(404).json({
        success: false,
        message: 'Combo package not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: comboPackage
    });
  } catch (error) {
    console.error('Get combo package by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching combo package'
    });
  }
};

// @desc    Create combo package (Admin only)
// @route   POST /api/combo-packages
// @access  Private/Admin
exports.createComboPackage = async (req, res) => {
  try {
    const { name, description, services, price, originalPrice, savings, badge, isPopular, features, phone, order, isActive } = req.body;
    
    // Validation
    if (!name || !description || !services || !price || !originalPrice || !features || !Array.isArray(features)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, description, services, price, originalPrice, and features array'
      });
    }
    
    // Create slug from name
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    
    const comboPackage = new ComboPackage({
      name,
      slug,
      description,
      services: Array.isArray(services) ? services : [services],
      price,
      originalPrice,
      savings: savings || '',
      badge: badge || '',
      isPopular: isPopular || false,
      features,
      phone: phone || '1-877-280-0258',
      order: order || 0,
      isActive: isActive !== undefined ? isActive : true
    });
    
    await comboPackage.save();
    
    res.status(201).json({
      success: true,
      message: 'Combo package created successfully',
      data: comboPackage
    });
  } catch (error) {
    console.error('Create combo package error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while creating combo package'
    });
  }
};

// @desc    Update combo package (Admin only)
// @route   PUT /api/combo-packages/:id
// @access  Private/Admin
exports.updateComboPackage = async (req, res) => {
  try {
    const { name, description, services, price, originalPrice, savings, badge, isPopular, features, phone, order, isActive } = req.body;
    const comboPackage = await ComboPackage.findById(req.params.id);
    
    if (!comboPackage) {
      return res.status(404).json({
        success: false,
        message: 'Combo package not found'
      });
    }
    
    // Update fields
    if (name) {
      comboPackage.name = name;
      comboPackage.slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }
    if (description) comboPackage.description = description;
    if (services) comboPackage.services = Array.isArray(services) ? services : [services];
    if (price) comboPackage.price = price;
    if (originalPrice) comboPackage.originalPrice = originalPrice;
    if (savings !== undefined) comboPackage.savings = savings;
    if (badge !== undefined) comboPackage.badge = badge;
    if (isPopular !== undefined) comboPackage.isPopular = isPopular;
    if (features && Array.isArray(features)) comboPackage.features = features;
    if (phone) comboPackage.phone = phone;
    if (order !== undefined) comboPackage.order = order;
    if (isActive !== undefined) comboPackage.isActive = isActive;
    
    comboPackage.updatedAt = Date.now();
    await comboPackage.save();
    
    res.status(200).json({
      success: true,
      message: 'Combo package updated successfully',
      data: comboPackage
    });
  } catch (error) {
    console.error('Update combo package error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while updating combo package'
    });
  }
};

// @desc    Delete combo package (Admin only)
// @route   DELETE /api/combo-packages/:id
// @access  Private/Admin
exports.deleteComboPackage = async (req, res) => {
  try {
    const comboPackage = await ComboPackage.findById(req.params.id);
    
    if (!comboPackage) {
      return res.status(404).json({
        success: false,
        message: 'Combo package not found'
      });
    }
    
    await comboPackage.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Combo package deleted successfully'
    });
  } catch (error) {
    console.error('Delete combo package error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting combo package'
    });
  }
};

// @desc    Bulk upload combo packages (Admin only)
// @route   POST /api/combo-packages/bulk
// @access  Private/Admin
exports.bulkUploadComboPackages = async (req, res) => {
  try {
    const { packages } = req.body;
    
    if (!packages || !Array.isArray(packages)) {
      return res.status(400).json({
        success: false,
        message: 'Packages array is required'
      });
    }
    
    const results = {
      success: [],
      failed: []
    };
    
    for (const pkg of packages) {
      try {
        const slug = pkg.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        
        const newPackage = new ComboPackage({
          name: pkg.name,
          slug,
          description: pkg.description,
          services: Array.isArray(pkg.services) ? pkg.services : [pkg.services],
          price: pkg.price,
          originalPrice: pkg.originalPrice,
          savings: pkg.savings || '',
          badge: pkg.badge || '',
          isPopular: pkg.isPopular || false,
          features: pkg.features,
          phone: pkg.phone || '1-877-280-0258',
          order: pkg.order || 0,
          isActive: pkg.isActive !== undefined ? pkg.isActive : true
        });
        
        await newPackage.save();
        results.success.push(newPackage);
      } catch (error) {
        results.failed.push({ package: pkg, error: error.message });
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