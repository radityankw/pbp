const express = require('express'); 
const router = express.Router(); 
const authMiddleware = require('../middleware/auth'); 
const { createOrder, getUserOrders, getAllOrdersForAdmin, updateOrderStatus } = require('../controllers/orderController'); 
router.post('/', authMiddleware, createOrder); 
router.get('/my-orders', authMiddleware, getUserOrders); 
router.get('/admin/orders', authMiddleware, getAllOrdersForAdmin); 
router.put('/admin/:id', authMiddleware, updateOrderStatus); 

module.exports = router;