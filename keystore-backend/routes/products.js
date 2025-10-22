// routes/products.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getProducts, addProduct, updateProductStock, deleteProduct } = require('../controllers/productController');

router.get('/', getProducts);
router.post('/', authMiddleware, addProduct);
router.put('/:id', authMiddleware, updateProductStock);
router.delete('/:id', authMiddleware, deleteProduct);

module.exports = router;
