const express = require('express');
const router = express.Router();
const {
  getAllTestimonials,
  getTestimonialById,
  getAllProjects,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  bulkUploadTestimonials
} = require('../controllers/testimonialController');

// ==================== PUBLIC ROUTES ====================
router.get('/', getAllTestimonials);
router.get('/projects', getAllProjects);
router.get('/:id', getTestimonialById);

// ==================== ADMIN ROUTES ====================
// For testing without auth (remove in production)
router.post('/', createTestimonial);
router.post('/bulk', bulkUploadTestimonials);
router.put('/:id', updateTestimonial);
router.delete('/:id', deleteTestimonial);

module.exports = router;