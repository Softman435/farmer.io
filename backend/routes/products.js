const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { auth, farmerAuth } = require('../middleware/auth');

router.get('/', productController.getAllProducts);
router.get('/categories', productController.getCategories);
router.get('/farmer/my-products', auth, farmerAuth, productController.getFarmerProducts);
router.get('/:id', productController.getProductById);
router.post('/', auth, farmerAuth, productController.createProduct);
router.put('/:id', auth, farmerAuth, productController.updateProduct);
router.delete('/:id', auth, farmerAuth, productController.deleteProduct);

module.exports = router;
