const express = require('express');
const router = express.Router();
const {
  getAllComboPackages,
  getComboPackageBySlug,
  getComboPackageById,
  createComboPackage,
  updateComboPackage,
  deleteComboPackage,
  bulkUploadComboPackages
} = require('../controllers/comboPackageController');

// ==================== PUBLIC ROUTES ====================
router.get('/', getAllComboPackages);
router.get('/slug/:slug', getComboPackageBySlug);
router.get('/:id', getComboPackageById);

// ==================== ADMIN ROUTES ====================
// For testing without auth (remove in production)
router.post('/', createComboPackage);
router.post('/bulk', bulkUploadComboPackages);
router.put('/:id', updateComboPackage);
router.delete('/:id', deleteComboPackage);

module.exports = router;