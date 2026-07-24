const Shopify = require('../models/Shopify');

// @desc    Submit Shopify inquiry form
// @route   POST /api/shopify
// @access  Public
exports.submitShopifyInquiry = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, company, role, revenue, service } = req.body;

    // Validation
    if (!firstName || !lastName || !email || !phone || !company || !role || !revenue || !service) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: firstName, lastName, email, phone, company, role, revenue, service'
      });
    }

    // Create new Shopify inquiry entry
    const shopifyInquiry = new Shopify({
      firstName,
      lastName,
      email,
      phone,
      company,
      role,
      revenue,
      service,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    await shopifyInquiry.save();

    res.status(201).json({
      success: true,
      message: 'Shopify inquiry submitted successfully',
      data: {
        id: shopifyInquiry._id,
        firstName: shopifyInquiry.firstName,
        lastName: shopifyInquiry.lastName,
        email: shopifyInquiry.email,
        company: shopifyInquiry.company,
        service: shopifyInquiry.service,
        submittedAt: shopifyInquiry.submittedAt
      }
    });
  } catch (error) {
    console.error('Shopify inquiry error:', error);
    
    // Handle duplicate key or validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while submitting Shopify inquiry'
    });
  }
};

// @desc    Get all Shopify inquiries (Admin only)
// @route   GET /api/shopify
// @access  Private/Admin
exports.getAllShopifyInquiries = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status;

    let filter = {};
    if (status && ['pending', 'contacted', 'in-progress', 'completed', 'spam'].includes(status)) {
      filter.status = status;
    }

    const inquiries = await Shopify.find(filter)
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Shopify.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: inquiries.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: inquiries
    });
  } catch (error) {
    console.error('Error fetching Shopify inquiries:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching Shopify inquiries'
    });
  }
};

// @desc    Get single Shopify inquiry by ID (Admin only)
// @route   GET /api/shopify/:id
// @access  Private/Admin
exports.getShopifyInquiryById = async (req, res) => {
  try {
    const inquiry = await Shopify.findById(req.params.id);
    
    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Shopify inquiry not found'
      });
    }

    // Mark as contacted if it was pending
    if (inquiry.status === 'pending') {
      inquiry.status = 'contacted';
      await inquiry.save();
    }

    res.status(200).json({
      success: true,
      data: inquiry
    });
  } catch (error) {
    console.error('Error fetching Shopify inquiry:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching Shopify inquiry'
    });
  }
};

// @desc    Update Shopify inquiry status (Admin only)
// @route   PUT /api/shopify/:id/status
// @access  Private/Admin
exports.updateShopifyInquiryStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['pending', 'contacted', 'in-progress', 'completed', 'spam'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    const inquiry = await Shopify.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Shopify inquiry not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Shopify inquiry status updated successfully',
      data: inquiry
    });
  } catch (error) {
    console.error('Error updating Shopify inquiry status:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating Shopify inquiry status'
    });
  }
};

// @desc    Delete Shopify inquiry (Admin only)
// @route   DELETE /api/shopify/:id
// @access  Private/Admin
exports.deleteShopifyInquiry = async (req, res) => {
  try {
    const inquiry = await Shopify.findByIdAndDelete(req.params.id);
    
    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Shopify inquiry not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Shopify inquiry deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting Shopify inquiry:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting Shopify inquiry'
    });
  }
};
