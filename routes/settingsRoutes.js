const express = require('express');
const router = express.Router();
const multer = require('multer');
const {
  getLogo,
  updateLogo,
  uploadLogoImage,
  deleteLogoImage
} = require('../controllers/settingsController');

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|svg/;
    const extname = allowedTypes.test(file.originalname.toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// ==================== PUBLIC ROUTES ====================
router.get('/logo', getLogo);

// ==================== ADMIN ROUTES ====================
router.put('/logo', updateLogo);
router.post('/logo/upload', upload.single('image'), uploadLogoImage);
router.delete('/logo/image', deleteLogoImage);

module.exports = router;