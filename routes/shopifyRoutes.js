const express = require('express');
const router = express.Router();
const {
  submitShopifyInquiry,
  getAllShopifyInquiries,
  getShopifyInquiryById,
  updateShopifyInquiryStatus,
  deleteShopifyInquiry
} = require('../controllers/shopifyController');

// Import your auth middleware (if you have one)
// const { protect, admin } = require('../middleware/authMiddleware');

// Public routes
router.post('/', submitShopifyInquiry);

// Admin only routes (uncomment when auth is ready)
// router.get('/', protect, admin, getAllShopifyInquiries);
// router.get('/:id', protect, admin, getShopifyInquiryById);
// router.put('/:id/status', protect, admin, updateShopifyInquiryStatus);
// router.delete('/:id', protect, admin, deleteShopifyInquiry);

// For testing without auth (remove this in production)
router.get('/', getAllShopifyInquiries);
router.get('/:id', getShopifyInquiryById);
router.put('/:id/status', updateShopifyInquiryStatus);
router.delete('/:id', deleteShopifyInquiry);

module.exports = router;
