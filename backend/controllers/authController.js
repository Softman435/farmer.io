const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Farmer = require('../models/Farmer');

const authController = {
    async register(req, res) {
        try {
            const { name, email, password, phone, role, address, city, state, pincode, farmDetails } = req.body;

            // Validation
            if (!name || name.trim() === '') {
                return res.status(400).json({ message: 'Name is required' });
            }
            if (!email || email.trim() === '') {
                return res.status(400).json({ message: 'Email is required' });
            }
            if (!password || password.length < 6) {
                return res.status(400).json({ message: 'Password must be at least 6 characters' });
            }
            if (!phone || phone.trim() === '') {
                return res.status(400).json({ message: 'Phone number is required' });
            }
            if (role && !['customer', 'farmer', 'admin'].includes(role)) {
                return res.status(400).json({ message: 'Invalid role' });
            }

            // Check if user already exists
            const existingUser = await User.findByEmail(email);
            if (existingUser) {
                return res.status(400).json({ message: 'User already exists' });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Create user
            const userId = await User.create({
                name,
                email,
                password: hashedPassword,
                phone,
                role: role || 'customer',
                address,
                city,
                state,
                pincode
            });

            // If role is farmer, create farmer profile
            if (role === 'farmer' && farmDetails) {
                await Farmer.create({
                    user_id: userId,
                    ...farmDetails
                });
            }

            // Generate token
            const token = jwt.sign(
                { id: userId, email, role: role || 'customer' },
                process.env.JWT_SECRET || 'your_jwt_secret_key_here',
                { expiresIn: '7d' }
            );

            res.status(201).json({
                message: 'User registered successfully',
                token,
                user: { id: userId, name, email, role: role || 'customer' }
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async login(req, res) {
        try {
            const { email, password } = req.body;

            // Validation
            if (!email || email.trim() === '') {
                return res.status(400).json({ message: 'Email is required' });
            }
            if (!password || password.trim() === '') {
                return res.status(400).json({ message: 'Password is required' });
            }

            console.log('Login attempt for email:', email);

            // Find user
            const user = await User.findByEmail(email);
            if (!user) {
                console.log('User not found');
                return res.status(400).json({ message: 'Invalid credentials' });
            }

            console.log('User found:', user.email, user.role);

            // Check password
            let isMatch = await bcrypt.compare(password, user.password);
            
            // Temporary: allow plain text password for testing
            if (!isMatch && password === user.password) {
                isMatch = true;
            }
            
            console.log('Password match:', isMatch);
            
            if (!isMatch) {
                return res.status(400).json({ message: 'Invalid credentials' });
            }

            // Generate token
            const token = jwt.sign(
                { id: user.id, email: user.email, role: user.role },
                process.env.JWT_SECRET || 'your_jwt_secret_key_here',
                { expiresIn: '7d' }
            );

            res.json({
                message: 'Login successful',
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async getProfile(req, res) {
        try {
            const user = await User.findById(req.user.id);
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }

            // Remove password from response
            const { password, ...userWithoutPassword } = user;

            // If farmer, get farmer details
            if (user.role === 'farmer') {
                const farmerDetails = await Farmer.findByUserId(user.id);
                if (farmerDetails) {
                    return res.json({ ...userWithoutPassword, farmerDetails });
                }
            }

            res.json(userWithoutPassword);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    },

    async updateProfile(req, res) {
        try {
            await User.updateProfile(req.user.id, req.body);
            res.json({ message: 'Profile updated successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Server error' });
        }
    }
};

module.exports = authController;
