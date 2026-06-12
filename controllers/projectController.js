const Project = require('../models/Project');
const { uploadToCloudinary, deleteFromCloudinary } = require('../utils/cloudinaryUpload');

// ==================== HELPER FUNCTIONS ====================

/**
 * Map display category to folder name
 */
const getFolderName = (category) => {
  const folderMap = {
    'logo-branding': 'logo-branding',
    'website-design': 'website-design',
    'mobile-apps': 'mobile-apps',
    'branding': 'branding',
    'video-animation': 'video-animation',
    'seo': 'seo'
  };
  return folderMap[category] || category;
};

/**
 * Validate and sanitize category
 */
const validateCategory = (category) => {
  const validCategories = ['logo-branding', 'website-design', 'mobile-apps', 'branding', 'video-animation', 'seo'];
  if (validCategories.includes(category)) {
    return category;
  }
  // If category is like 'Logo & Branding', convert to 'logo-branding'
  const categoryMap = {
    'Logo & Branding': 'logo-branding',
    'Website Design': 'website-design',
    'Mobile Apps': 'mobile-apps',
    'Branding': 'branding',
    'Video Animation': 'video-animation',
    'SEO': 'seo'
  };
  return categoryMap[category] || category;
};

// ==================== PROJECT CRUD OPERATIONS ====================

// @desc    Create new project with image upload
// @route   POST /api/projects
// @access  Private/Admin
exports.createProject = async (req, res) => {
  try {
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);
    
    let { category, title, order } = req.body;
    
    // Validate and sanitize category
    category = validateCategory(category);
    
    // Validation
    if (!category || !title ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide category, title, and subTitle',
        received: { category, title, subTitle }
      });
    }
    
    let imageData;
    const folderName = getFolderName(category);
    console.log('Using folder:', folderName);
    
    // Case 1: File upload (form-data se)
    if (req.file) {
      console.log('Uploading file to Cloudinary...');
      // Convert buffer to base64
      const base64Image = req.file.buffer.toString('base64');
      const dataUri = `data:${req.file.mimetype};base64,${base64Image}`;
      imageData = await uploadToCloudinary(dataUri, `projects/${folderName}`);
    } 
    // Case 2: Base64 image (JSON se)
    else if (req.body.image) {
      console.log('Uploading base64 image to Cloudinary...');
      imageData = await uploadToCloudinary(req.body.image, `projects/${folderName}`);
    } 
    else {
      return res.status(400).json({
        success: false,
        message: 'Image is required (file upload or base64)'
      });
    }
    
    // Create project
    const project = new Project({
      category,
      title,
      image: imageData,
      order: order || 0
    });
    
    await project.save();
    
    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while creating project'
    });
  }
};

// @desc    Get all projects (with filters)
// @route   GET /api/projects
// @access  Public
exports.getAllProjects = async (req, res) => {
  try {
    const { category, isActive, limit = 50, page = 1 } = req.query;
    
    let filter = {};
    if (category) filter.category = validateCategory(category);
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const projects = await Project.find(filter)
      .sort({ order: 1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Project.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: projects.length,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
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

// @desc    Get projects by category
// @route   GET /api/projects/category/:category
// @access  Public
exports.getProjectsByCategory = async (req, res) => {
  try {
    let { category } = req.params;
    category = validateCategory(category);
    const { limit = 50 } = req.query;
    
    const projects = await Project.find({ 
      category, 
      isActive: true 
    })
      .sort({ order: 1, createdAt: -1 })
      .limit(parseInt(limit));
    
    res.status(200).json({
      success: true,
      count: projects.length,
      category,
      data: projects
    });
  } catch (error) {
    console.error('Get projects by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching projects by category'
    });
  }
};

// @desc    Get single project by ID
// @route   GET /api/projects/:id
// @access  Public
exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: project
    });
  } catch (error) {
    console.error('Get project by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching project'
    });
  }
};

// @desc    Update project (with optional image update)
// @route   PUT /api/projects/:id
// @access  Private/Admin
exports.updateProject = async (req, res) => {
  try {
    let { category, title, subTitle, order, isActive } = req.body;
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }
    
    // Validate and update category
    if (category) category = validateCategory(category);
    if (category) project.category = category;
    if (title) project.title = title;
    if (subTitle) project.subTitle = subTitle;
    if (order !== undefined) project.order = order;
    if (isActive !== undefined) project.isActive = isActive;
    
    // If new image is provided (file upload or base64)
    let hasNewImage = false;
    let newImageData;
    const newCategory = category || project.category;
    const folderName = getFolderName(newCategory);
    
    if (req.file) {
      // File upload
      const base64Image = req.file.buffer.toString('base64');
      const dataUri = `data:${req.file.mimetype};base64,${base64Image}`;
      newImageData = await uploadToCloudinary(dataUri, `projects/${folderName}`);
      hasNewImage = true;
    } else if (req.body.image && req.body.image !== project.image.secureUrl) {
      // Base64 image
      newImageData = await uploadToCloudinary(req.body.image, `projects/${folderName}`);
      hasNewImage = true;
    }
    
    if (hasNewImage) {
      // Delete old image from Cloudinary
      await deleteFromCloudinary(project.image.publicId);
      project.image = newImageData;
    }
    
    project.updatedAt = Date.now();
    await project.save();
    
    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: project
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while updating project'
    });
  }
};

// @desc    Delete project (and remove image from Cloudinary)
// @route   DELETE /api/projects/:id
// @access  Private/Admin
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }
    
    // Delete image from Cloudinary
    await deleteFromCloudinary(project.image.publicId);
    
    // Delete project from database
    await project.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting project'
    });
  }
};

// ==================== CATEGORY OPERATIONS ====================

// @desc    Get all categories with project counts
// @route   GET /api/projects/categories/all
// @access  Public
exports.getAllCategories = async (req, res) => {
  try {
    const categories = [
      { key: 'logo-branding', label: 'Logo & Branding', icon: '🎨' },
      { key: 'website-design', label: 'Website Design', icon: '💻' },
      { key: 'mobile-apps', label: 'Mobile Apps', icon: '📱' },
      { key: 'branding', label: 'Branding', icon: '🏷️' },
      { key: 'video-animation', label: 'Video Animation', icon: '🎬' },
      { key: 'seo', label: 'SEO', icon: '🔍' }
    ];
    
    // Get project counts for each category
    const categoriesWithCounts = await Promise.all(
      categories.map(async (cat) => {
        const count = await Project.countDocuments({ 
          category: cat.key, 
          isActive: true 
        });
        return { ...cat, projectCount: count };
      })
    );
    
    res.status(200).json({
      success: true,
      data: categoriesWithCounts
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching categories'
    });
  }
};

// @desc    Bulk upload projects (for migration)
// @route   POST /api/projects/bulk
// @access  Private/Admin
exports.bulkUploadProjects = async (req, res) => {
  try {
    const { projects } = req.body;
    
    if (!projects || !Array.isArray(projects)) {
      return res.status(400).json({
        success: false,
        message: 'Projects array is required'
      });
    }
    
    const results = {
      success: [],
      failed: []
    };
    
    for (const project of projects) {
      try {
        let category = validateCategory(project.category);
        let folderName = getFolderName(category);
        
        // Upload image to Cloudinary if provided
        let imageData = null;
        if (project.image) {
          imageData = await uploadToCloudinary(project.image, `projects/${folderName}`);
        } else if (project.imageUrl) {
          imageData = {
            publicId: `migration/${Date.now()}`,
            url: project.imageUrl,
            secureUrl: project.imageUrl
          };
        }
        
        const newProject = new Project({
          category: category,
          title: project.title,
          subTitle: project.subTitle,
          image: imageData,
          order: project.order || 0,
          isActive: project.isActive !== undefined ? project.isActive : true
        });
        
        await newProject.save();
        results.success.push(newProject);
      } catch (error) {
        results.failed.push({ project, error: error.message });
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

// @desc    Get projects by multiple categories (for portfolio page)
// @route   POST /api/projects/filter/multiple
// @access  Public
exports.getProjectsByMultipleCategories = async (req, res) => {
  try {
    let { categories, limit = 100 } = req.body;
    
    if (!categories || !Array.isArray(categories) || categories.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Categories array is required'
      });
    }
    
    // Validate each category
    categories = categories.map(cat => validateCategory(cat));
    
    const projects = await Project.find({
      category: { $in: categories },
      isActive: true
    })
      .sort({ order: 1, createdAt: -1 })
      .limit(parseInt(limit));
    
    // Group projects by category
    const groupedProjects = {};
    categories.forEach(cat => {
      groupedProjects[cat] = projects.filter(p => p.category === cat);
    });
    
    res.status(200).json({
      success: true,
      total: projects.length,
      data: groupedProjects
    });
  } catch (error) {
    console.error('Get projects by multiple categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching projects'
    });
  }
};

// @desc    Update project order (reorder projects)
// @route   PUT /api/projects/reorder
// @access  Private/Admin
exports.reorderProjects = async (req, res) => {
  try {
    const { projects } = req.body;
    
    if (!projects || !Array.isArray(projects)) {
      return res.status(400).json({
        success: false,
        message: 'Projects array with id and order is required'
      });
    }
    
    const bulkOperations = projects.map(project => ({
      updateOne: {
        filter: { _id: project.id },
        update: { order: project.order }
      }
    }));
    
    await Project.bulkWrite(bulkOperations);
    
    res.status(200).json({
      success: true,
      message: 'Projects reordered successfully'
    });
  } catch (error) {
    console.error('Reorder projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while reordering projects'
    });
  }
};