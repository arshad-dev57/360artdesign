const Testimonial = require('../models/Testimonial');

// ==================== TESTIMONIAL CRUD OPERATIONS ====================

// @desc    Get all testimonials
// @route   GET /api/testimonials
// @access  Public
exports.getAllTestimonials = async (req, res) => {
  try {
    const { isActive, limit = 100, page = 1, project } = req.query;
    
    let filter = {};
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (project) filter.project = project;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const testimonials = await Testimonial.find(filter)
      .sort({ order: 1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Testimonial.countDocuments(filter);
    
    // Calculate statistics
    const totalReviews = await Testimonial.countDocuments({ isActive: true });
    const avgRating = await Testimonial.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, avg: { $avg: "$rating" } } }
    ]);
    
    const totalProjects = await Testimonial.distinct('project', { isActive: true });
    
    res.status(200).json({
      success: true,
      count: testimonials.length,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      stats: {
        totalReviews,
        averageRating: avgRating.length > 0 ? avgRating[0].avg.toFixed(1) : 0,
        totalProjects: totalProjects.length
      },
      data: testimonials
    });
  } catch (error) {
    console.error('Get testimonials error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching testimonials'
    });
  }
};

// @desc    Get testimonial by ID
// @route   GET /api/testimonials/:id
// @access  Public
exports.getTestimonialById = async (req, res) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    
    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: 'Testimonial not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: testimonial
    });
  } catch (error) {
    console.error('Get testimonial by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching testimonial'
    });
  }
};

// @desc    Get all unique projects
// @route   GET /api/testimonials/projects
// @access  Public
exports.getAllProjects = async (req, res) => {
  try {
    const projects = await Testimonial.distinct('project', { isActive: true });
    
    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching projects'
    });
  }
};

// @desc    Create testimonial (Admin only)
// @route   POST /api/testimonials
// @access  Private/Admin
exports.createTestimonial = async (req, res) => {
  try {
    const { name, role, rating, text, avatar, project, date, order, isActive } = req.body;
    
    if (!name || !role || !text || !project) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, role, text, and project'
      });
    }
    
    // Generate avatar from name if not provided
    let avatarValue = avatar;
    if (!avatarValue && name) {
      const nameParts = name.split(' ');
      avatarValue = nameParts.map(part => part[0]).join('').toUpperCase().substring(0, 2);
    }
    
    const testimonial = new Testimonial({
      name,
      role,
      rating: rating || 5,
      text,
      avatar: avatarValue,
      project,
      date: date || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      order: order || 0,
      isActive: isActive !== undefined ? isActive : true
    });
    
    await testimonial.save();
    
    res.status(201).json({
      success: true,
      message: 'Testimonial created successfully',
      data: testimonial
    });
  } catch (error) {
    console.error('Create testimonial error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while creating testimonial'
    });
  }
};

// @desc    Update testimonial (Admin only)
// @route   PUT /api/testimonials/:id
// @access  Private/Admin
exports.updateTestimonial = async (req, res) => {
  try {
    const { name, role, rating, text, avatar, project, date, order, isActive } = req.body;
    const testimonial = await Testimonial.findById(req.params.id);
    
    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: 'Testimonial not found'
      });
    }
    
    if (name) testimonial.name = name;
    if (role) testimonial.role = role;
    if (rating !== undefined) testimonial.rating = rating;
    if (text) testimonial.text = text;
    if (avatar) testimonial.avatar = avatar;
    if (project) testimonial.project = project;
    if (date) testimonial.date = date;
    if (order !== undefined) testimonial.order = order;
    if (isActive !== undefined) testimonial.isActive = isActive;
    
    testimonial.updatedAt = Date.now();
    await testimonial.save();
    
    res.status(200).json({
      success: true,
      message: 'Testimonial updated successfully',
      data: testimonial
    });
  } catch (error) {
    console.error('Update testimonial error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while updating testimonial'
    });
  }
};

// @desc    Delete testimonial (Admin only)
// @route   DELETE /api/testimonials/:id
// @access  Private/Admin
exports.deleteTestimonial = async (req, res) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    
    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: 'Testimonial not found'
      });
    }
    
    await testimonial.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Testimonial deleted successfully'
    });
  } catch (error) {
    console.error('Delete testimonial error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting testimonial'
    });
  }
};

// @desc    Bulk upload testimonials (Admin only)
// @route   POST /api/testimonials/bulk
// @access  Private/Admin
exports.bulkUploadTestimonials = async (req, res) => {
  try {
    const { testimonials } = req.body;
    
    if (!testimonials || !Array.isArray(testimonials)) {
      return res.status(400).json({
        success: false,
        message: 'Testimonials array is required'
      });
    }
    
    const results = {
      success: [],
      failed: []
    };
    
    for (const testi of testimonials) {
      try {
        // Generate avatar from name if not provided
        let avatarValue = testi.avatar;
        if (!avatarValue && testi.name) {
          const nameParts = testi.name.split(' ');
          avatarValue = nameParts.map(part => part[0]).join('').toUpperCase().substring(0, 2);
        }
        
        const newTestimonial = new Testimonial({
          name: testi.name,
          role: testi.role,
          rating: testi.rating || 5,
          text: testi.text,
          avatar: avatarValue,
          project: testi.project,
          date: testi.date || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
          order: testi.order || 0,
          isActive: testi.isActive !== undefined ? testi.isActive : true
        });
        
        await newTestimonial.save();
        results.success.push(newTestimonial);
      } catch (error) {
        results.failed.push({ testimonial: testi, error: error.message });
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