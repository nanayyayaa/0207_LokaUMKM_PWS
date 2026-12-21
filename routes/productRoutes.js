const express = require('express');
const router = express.Router();
const { verifyToken, authorizeRole } = require('../middlewares/authMiddleware');
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

router.get('/', getAllProducts);
router.get('/:id', getProductById);
router.post('/', verifyToken, authorizeRole('admin'), createProduct);
router.put('/:id', verifyToken, authorizeRole('admin'), updateProduct);
router.delete('/:id', verifyToken, authorizeRole('admin'), deleteProduct);

module.exports = router;