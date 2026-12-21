const express = require('express');
const router = express.Router();
const { verifyToken, authorizeRole } = require('../middlewares/authMiddleware');
const {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');

router.get('/', getAllCategories);
router.get('/:id', getCategoryById);
router.post('/', verifyToken, authorizeRole('admin'), createCategory);
router.put('/:id', verifyToken, authorizeRole('admin'), updateCategory);
router.delete('/:id', verifyToken, authorizeRole('admin'), deleteCategory);

module.exports = router;