const Settings = require('../models/Settings');

// @desc    Get logo settings
// @route   GET /api/settings/logo
// @access  Public
exports.getLogo = async (req, res) => {
  try {
    let logo = await Settings.findOne({ key: 'logo' });
    
    if (!logo) {
      // Return default logo if not set
      return res.status(200).json({
        success: true,
        data: {
          type: 'default',
          text: '360 ARTDESIGN',
          icon: '🐺',
          color: '#e22222'
        }
      });
    }
    
    res.status(200).json({
      success: true,
      data: logo.value
    });
  } catch (error) {
    console.error('Get logo error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching logo'
    });
  }
};

// @desc    Update logo settings
// @route   PUT /api/settings/logo
// @access  Private/Admin
exports.updateLogo = async (req, res) => {
  try {
    const { type, text, icon, imageUrl, imagePublicId, color } = req.body;
    
    let logoValue = {};
    
    if (type === 'text') {
      logoValue = {
        type: 'text',
        text: text || '360 ARTDESIGN',
        icon: icon || '🐺',
        color: color || '#e22222'
      };
    } else if (type === 'image') {
      logoValue = {
        type: 'image',
        imageUrl: imageUrl,
        imagePublicId: imagePublicId,
        alt: text || 'Logo'
      };
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid logo type. Use "text" or "image"'
      });
    }
    
    const logo = await Settings.findOneAndUpdate(
      { key: 'logo' },
      { key: 'logo', value: logoValue },
      { upsert: true, new: true }
    );
    
    res.status(200).json({
      success: true,
      message: 'Logo updated successfully',
      data: logo.value
    });
  } catch (error) {
    console.error('Update logo error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while updating logo'
    });
  }
};

// @desc    Upload logo image to Cloudinary
// @route   POST /api/settings/logo/upload
// @access  Private/Admin
exports.uploadLogoImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }
    
    // Convert buffer to base64
    const base64Image = req.file.buffer.toString('base64');
    const dataUri = `data:${req.file.mimetype};base64,${base64Image}`;
    
    // Upload to Cloudinary
    const cloudinary = require('../config/cloudinary');
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: 'settings/logo',
      transformation: [
        { width: 200, height: 200, crop: 'limit' },
        { quality: 'auto' }
      ]
    });
    
    res.status(200).json({
      success: true,
      message: 'Logo uploaded successfully',
      data: {
        url: result.secure_url,
        publicId: result.public_id
      }
    });
  } catch (error) {
    console.error('Upload logo error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading logo image'
    });
  }
};

// @desc    Delete logo image from Cloudinary
// @route   DELETE /api/settings/logo/image
// @access  Private/Admin
exports.deleteLogoImage = async (req, res) => {
  try {
    const { publicId } = req.body;
    
    if (!publicId) {
      return res.status(400).json({
        success: false,
        message: 'Public ID is required'
      });
    }
    
    const cloudinary = require('../config/cloudinary');
    await cloudinary.uploader.destroy(publicId);
    
    // Reset to text logo
    const logo = await Settings.findOneAndUpdate(
      { key: 'logo' },
      { 
        key: 'logo', 
        value: {
          type: 'text',
          text: '360 ARTDESIGN',
          icon: '🐺',
          color: '#e22222'
        }
      },
      { upsert: true, new: true }
    );
    
    res.status(200).json({
      success: true,
      message: 'Logo image deleted, reset to text logo',
      data: logo.value
    });
  } catch (error) {
    console.error('Delete logo error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting logo image'
    });
  }
};