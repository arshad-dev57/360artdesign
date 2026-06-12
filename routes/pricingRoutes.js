const express = require('express');
const router = express.Router();
const {
  getAllPricing,
  getPricingByCategory,
  getPricingById,
  createPricing,
  updatePricing,
  deletePricing,
  bulkUploadPricing
} = require('../controllers/pricingController');

// ==================== PUBLIC ROUTES ====================
router.get('/', getAllPricing);
router.get('/category/:category', getPricingByCategory);
router.get('/:id', getPricingById);

// ==================== ADMIN ROUTES ====================
// For testing without auth (remove in production)
router.post('/', createPricing);
router.post('/bulk', bulkUploadPricing);
router.put('/:id', updatePricing);
router.delete('/:id', deletePricing);

module.exports = router;    