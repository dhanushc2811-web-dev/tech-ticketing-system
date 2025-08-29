const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// Get all users (admin only)
router.get('/', [
    authenticateToken,
    authorizeRoles('admin')
], async (req, res) => {
    try {
        const users = await User.getAll();
        res.json(users);
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ message: 'Server error while fetching users' });
    }
});

// Get resolvers (admin only) - for ticket assignment
router.get('/resolvers', [
    authenticateToken,
    authorizeRoles('admin')
], async (req, res) => {
    try {
        const resolvers = await User.getResolvers();
        res.json(resolvers);
    } catch (error) {
        console.error('Get resolvers error:', error);
        res.status(500).json({ message: 'Server error while fetching resolvers' });
    }
});

// Get current user profile
router.get('/profile', authenticateToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
            created_at: user.created_at
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ message: 'Server error while fetching profile' });
    }
});

module.exports = router;
