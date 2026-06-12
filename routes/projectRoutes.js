const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');  // ← Import multer
const {
  createProject,
  getAllProjects,
  getProjectsByCategory,
  getProjectById,
  updateProject,
  deleteProject,
  getAllCategories,
  bulkUploadProjects
} = require('../controllers/projectController');

// ==================== PUBLIC ROUTES ====================
router.get('/categories/all', getAllCategories);
router.get('/category/:category', getProjectsByCategory);
router.get('/', getAllProjects);
router.get('/:id', getProjectById);

// ==================== ADMIN ROUTES ====================
// 👇 Yahan 'upload.single('image')' add karo
router.post('/', upload.single('image'), createProject);
router.post('/bulk', bulkUploadProjects);
router.put('/:id', upload.single('image'), updateProject);
router.delete('/:id', deleteProject);

module.exports = router;