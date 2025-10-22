const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getCategories, addCategory, deleteCategory } = require('../controllers/categoryController');

router.get('/', getCategories);
router.post('/', authMiddleware, addCategory);
router.delete('/:name', authMiddleware, deleteCategory);

module.exports = router;