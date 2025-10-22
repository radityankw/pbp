// routes/adminRoutes.js
const express = require('express');
const { getAllOrdersForAdmin } = require('../controllers/orderController');
const auth = require('../middleware/auth'); // middleware JWT
const isAdmin = require('../middleware/isAdmin');

const router = express.Router();

// Hanya admin yang boleh akses (bisa tambahkan cek role nanti)
router.get('/orders', auth, isAdmin, getAllOrdersForAdmin);

module.exports = router;
