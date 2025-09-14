const express = require('express');
const router = express.Router();
const User = require('../models/user.model');
const { auth, checkRole } = require('../middleware/auth.middleware');

// Get all users
router.get('/users', auth, checkRole(['admin']), async (req, res) => {
  try {
    const users = await User.find({})
      .select('-password -emailVerification -passwordReset')
      .sort({ createdAt: -1 });
    
    // Add isAdmin and isBotanist flags to each user for frontend consistency
    const usersWithFlags = users.map(user => {
      const userObj = user.toObject();
      return {
        ...userObj,
        isAdmin: user.role === 'admin',
        isBotanist: user.role === 'botanist'
      };
    });
    
    res.status(200).json({ data: usersWithFlags, count: users.length });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
});

// Get user by ID
router.get('/users/:id', auth, checkRole(['admin']), async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -emailVerification -passwordReset');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Add isAdmin and isBotanist flags
    const userWithFlags = user.toObject();
    userWithFlags.isAdmin = user.role === 'admin';
    userWithFlags.isBotanist = user.role === 'botanist';
    
    res.status(200).json(userWithFlags);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error: error.message });
  }
});

// Create new user
router.post('/users', auth, checkRole(['admin']), async (req, res) => {
  try {
    const { name, email, password, isAdmin, isBotanist, isVerified } = req.body;
    
    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }
    
    // Determine the role based on flags
    let role = 'user';
    if (isAdmin) {
      role = 'admin';
    } else if (isBotanist) {
      role = 'botanist';
    }
    
    const user = new User({
      name,
      email,
      password,
      role,
      isVerified: isVerified || true, // Admin-created accounts are auto-verified
    });
    
    await user.save();
    
    // Return user without sensitive data
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isAdmin: user.role === 'admin',
      isBotanist: user.role === 'botanist',
      isVerified: user.isVerified,
      createdAt: user.createdAt
    };
    
    res.status(201).json({ 
      message: 'User created successfully',
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error: error.message });
  }
});

// Update user
router.put('/users/:id', auth, checkRole(['admin']), async (req, res) => {
  try {
    const { name, email, isAdmin, isBotanist, isVerified } = req.body;
    
    // Check if user exists
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Update fields
    if (name) user.name = name;
    if (email) user.email = email;
    
    // Determine role based on flags
    if (isAdmin !== undefined || isBotanist !== undefined) {
      if (isAdmin) {
        user.role = 'admin';
      } else if (isBotanist) {
        user.role = 'botanist';
      } else {
        user.role = 'user';
      }
    }
    
    if (isVerified !== undefined) user.isVerified = isVerified;
    
    await user.save();
    
    // Return updated user without sensitive data
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isAdmin: user.role === 'admin',
      isBotanist: user.role === 'botanist',
      isVerified: user.isVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
    
    res.status(200).json({ 
      message: 'User updated successfully',
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
});

// Delete user
router.delete('/users/:id', auth, checkRole(['admin']), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deleting the last admin
    if (user.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return res.status(400).json({ message: 'Cannot delete the last admin user' });
      }
    }

    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
});

// Approve botanist status
router.patch('/users/:id/approve-botanist', auth, checkRole(['admin']), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    user.role = 'botanist';
    user.isVerified = true;
    await user.save();
    
    // Return updated user without sensitive data
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified
    };
    
    res.status(200).json({ 
      message: 'User promoted to botanist successfully',
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({ message: 'Error approving botanist status', error: error.message });
  }
});

// Toggle user active status
router.patch('/users/:id/toggle-status', auth, checkRole(['admin']), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent deactivating the last admin
    if (user.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return res.status(400).json({ message: 'Cannot deactivate the last admin user' });
      }
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isActive: user.isActive
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error toggling user status', error: error.message });
  }
});

module.exports = router; 