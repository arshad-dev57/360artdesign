const cloudinary = require('../config/cloudinary');

const sanitizeFolderName = (folder) => {
  if (!folder) return 'projects';
  
  return folder
    .toLowerCase()
    .replace(/&/g, 'and')           // Replace & with 'and'
    .replace(/\s+/g, '-')           // Replace spaces with hyphens
    .replace(/[^a-z0-9-]/g, '')     // Remove any other special characters
    .replace(/-+/g, '-')            // Replace multiple hyphens with single
    .replace(/^-|-$/g, '');         // Remove leading/trailing hyphens
};

/**
 * Upload image to Cloudinary
 * @param {string} filePath - Base64 or file path
 * @param {string} folder - Folder name in cloudinary
 * @returns {Promise<object>} - Cloudinary response
 */
const uploadToCloudinary = async (filePath, folder = 'projects') => {
  try {
    // Sanitize folder name
    const sanitizedFolder = sanitizeFolderName(folder);
    console.log('Original folder:', folder);
    console.log('Sanitized folder:', sanitizedFolder);
    
    const result = await cloudinary.uploader.upload(filePath, {
      folder: sanitizedFolder,
      resource_type: 'auto',
      transformation: [
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    });
    
    return {
      publicId: result.public_id,
      url: result.url,
      secureUrl: result.secure_url
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error('Image upload failed: ' + error.message);
  }
};

/**
 * Delete image from Cloudinary
 * @param {string} publicId - Cloudinary public ID
 * @returns {Promise<boolean>} - Success status
 */
const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result.result === 'ok';
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    return false;
  }
};

module.exports = { uploadToCloudinary, deleteFromCloudinary, sanitizeFolderName };