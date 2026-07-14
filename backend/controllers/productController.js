const Product = require('../models/Product');

const productController = {
    async getAllProducts(req, res) {
        try {
            const filters = {
                category_id: req.query.category_id,
                search: req.query.search,
                min_price: req.query.min_price,
                max_price: req.query.max_price
            };
            const products = await Product.getAll(filters);
            res.json(products);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async getProductById(req, res) {
        try {
            const product = await Product.findById(req.params.id);
            if (!product) {
                return res.status(404).json({ message: 'Product not found' });
            }
            res.json(product);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async createProduct(req, res) {
        try {
            const { name, category_id, price, quantity, unit } = req.body;

            // Validation
            if (!name || name.trim() === '') {
                return res.status(400).json({ message: 'Product name is required' });
            }
            if (!price || price <= 0) {
                return res.status(400).json({ message: 'Price must be greater than 0' });
            }
            if (!quantity || quantity <= 0) {
                return res.status(400).json({ message: 'Quantity must be greater than 0' });
            }
            if (!unit || unit.trim() === '') {
                return res.status(400).json({ message: 'Unit is required' });
            }

            const farmerData = await require('../models/Farmer').findByUserId(req.user.id);
            if (!farmerData) {
                return res.status(403).json({ message: 'Farmer profile not found' });
            }

            const productData = {
                ...req.body,
                farmer_id: farmerData.id
            };

            const productId = await Product.create(productData);
            res.status(201).json({ message: 'Product created successfully', id: productId });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async updateProduct(req, res) {
        try {
            const product = await Product.findById(req.params.id);
            if (!product) {
                return res.status(404).json({ message: 'Product not found' });
            }

            const farmerData = await require('../models/Farmer').findByUserId(req.user.id);
            if (product.farmer_id !== farmerData.id && req.user.role !== 'admin') {
                return res.status(403).json({ message: 'Access denied' });
            }

            await Product.update(req.params.id, req.body);
            res.json({ message: 'Product updated successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async deleteProduct(req, res) {
        try {
            const product = await Product.findById(req.params.id);
            if (!product) {
                return res.status(404).json({ message: 'Product not found' });
            }

            const farmerData = await require('../models/Farmer').findByUserId(req.user.id);
            if (product.farmer_id !== farmerData.id && req.user.role !== 'admin') {
                return res.status(403).json({ message: 'Access denied' });
            }

            await Product.delete(req.params.id);
            res.json({ message: 'Product deleted successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async getCategories(req, res) {
        try {
            const categories = await Product.getCategories();
            res.json(categories);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async getFarmerProducts(req, res) {
        try {
            const farmerData = await require('../models/Farmer').findByUserId(req.user.id);
            if (!farmerData) {
                return res.status(403).json({ message: 'Farmer profile not found' });
            }

            const products = await Product.getProducts(farmerData.id);
            res.json(products);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    }
};

module.exports = productController;
