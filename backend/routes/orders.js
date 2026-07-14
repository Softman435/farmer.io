const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { auth, farmerAuth } = require('../middleware/auth');

router.post('/', auth, orderController.createOrder);
router.get('/my-orders', auth, orderController.getUserOrders);
router.get('/farmer/orders', auth, farmerAuth, orderController.getFarmerOrders);
router.get('/:id', auth, orderController.getOrderById);
router.put('/:id/cancel', auth, orderController.cancelOrder);

module.exports = router;
