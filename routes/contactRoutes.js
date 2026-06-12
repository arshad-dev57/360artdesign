const express = require('express');
const router = express.Router();
const {
  submitContactForm,
  getAllContacts,
  getContactById,
  updateContactStatus,
  deleteContact
} = require('../controllers/contactController');

// Import your auth middleware (if you have one)
// const { protect, admin } = require('../middleware/authMiddleware');

// Public routes
router.post('/', submitContactForm);

// Admin only routes (uncomment when auth is ready)
// router.get('/', protect, admin, getAllContacts);
// router.get('/:id', protect, admin, getContactById);
// router.put('/:id/status', protect, admin, updateContactStatus);
// router.delete('/:id', protect, admin, deleteContact);

// For testing without auth (remove this in production)
router.get('/', getAllContacts);
router.get('/:id', getContactById);
router.put('/:id/status', updateContactStatus);
router.delete('/:id', deleteContact);

module.exports = router;