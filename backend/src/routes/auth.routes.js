const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/user.model');
const { auth } = require('../middleware/auth.middleware');
const { sendEmail } = require('../utils/emailService');
const mongoose = require('mongoose');
const { OAuth2Client } = require('google-auth-library');

// Initialize Google OAuth client
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Register new user (Step 1: Create unverified user)
router.post('/register', [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('name').notEmpty().withMessage('Name is required')
], async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, name } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      // If user exists but isn't verified, allow them to try again
      if (!existingUser.isVerified) {
        // Generate new verification code
        const verificationCode = existingUser.generateVerificationCode();
        await existingUser.save();
        
        // Send verification email
        await sendEmail(email, 'verification', verificationCode);
        
        return res.status(200).json({
          message: 'A new verification code has been sent to your email.',
          isNewUser: false,
          email: existingUser.email
        });
      } else {
        // User exists and is verified
        return res.status(400).json({ message: 'User already exists with this email' });
      }
    }

    // Create new user (unverified)
    const user = new User({
      email,
      password,
      name,
      isVerified: false
    });

    // Save user
    await user.save();

    // Generate verification code
    const verificationCode = user.generateVerificationCode();
    await user.save();

    // Send verification email
    await sendEmail(email, 'verification', verificationCode);

    res.status(201).json({
      message: 'Registration initiated. Please verify your email with the code we sent you.',
      isNewUser: true,
      email: user.email
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Error registering user' });
  }
});

// Verify email with code (Step 2: Verify user and complete registration)
router.post('/verify-email', [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('code').isLength({ min: 6, max: 6 }).withMessage('Verification code must be 6 digits')
], async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, code, isBotanist } = req.body;

    // Find user by email and verification code
    const user = await User.findOne({
      email,
      'emailVerification.code': code,
      'emailVerification.expires': { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired verification code' });
    }

    // Debug the user role
    console.log('User being verified:', {
      email: user.email,
      role: user.role,
      isAdmin: user.role === 'admin',
      isBotanist: user.role === 'botanist',
      isBotanistFlag: isBotanist
    });

    // Double-check role based on the isBotanist flag
    // This ensures botanist users who registered with the botanist signup
    // still have the correct role even if there was a database issue
    if (isBotanist === true && user.role !== 'botanist') {
      console.log(`Correcting user role from ${user.role} to botanist based on signup path`);
      user.role = 'botanist';
    }

    // Mark email as verified
    user.isVerified = true;
    user.emailVerification.code = undefined;
    user.emailVerification.expires = undefined;
    await user.save();

    // Generate JWT token for authentication after verification
    const jwtToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ 
      message: 'Email verified successfully. Your account is now active.',
      token: jwtToken,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        isVerified: true,
        // Add these flags to match what the frontend expects
        isAdmin: user.role === 'admin',
        isBotanist: user.role === 'botanist'
      }
    });
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({ message: 'Error verifying email' });
  }
});

// Resend verification code
router.post('/resend-verification', [
  body('email').isEmail().withMessage('Please enter a valid email')
], async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already verified
    if (user.isVerified) {
      return res.status(400).json({ message: 'Email already verified' });
    }

    // Generate new verification code
    const verificationCode = user.generateVerificationCode();
    await user.save();

    // Send verification email
    await sendEmail(email, 'verification', verificationCode);

    res.json({ message: 'Verification code sent successfully' });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ message: 'Error sending verification code' });
  }
});

// Register botanist (Only accessible for admins or using special invite code)
router.post('/register-botanist', [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('name').notEmpty().withMessage('Name is required'),
  body('inviteCode').notEmpty().withMessage('Invite code is required')
], async (req, res) => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, name, inviteCode } = req.body;

    // Verify invite code (this should be a secure approach in production)
    // In a real app, you would store invite codes in the database with expiration
    if (inviteCode !== process.env.BOTANIST_INVITE_CODE) {
      return res.status(403).json({ message: 'Invalid invite code' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      // If user exists but isn't verified, allow them to try again
      if (!existingUser.isVerified) {
        // Generate new verification code
        const verificationCode = existingUser.generateVerificationCode();
        await existingUser.save();
        
        // Send verification email
        await sendEmail(email, 'verification', verificationCode);
        
        return res.status(200).json({
          message: 'A new verification code has been sent to your email.',
          isNewUser: false,
          email: existingUser.email
        });
      } else {
        // User exists and is verified
        return res.status(400).json({ message: 'User already exists with this email' });
      }
    }

    // Create new botanist user (unverified)
    const user = new User({
      email,
      password,
      name,
      role: 'botanist', // Set role to botanist
      isVerified: false
    });

    // Debug the user role before saving
    console.log('New botanist user before save:', {
      email: user.email,
      role: user.role,
      isVerified: user.isVerified
    });

    // Save user
    await user.save();

    // Debug after save to confirm role is saved
    console.log('New botanist user after save:', {
      email: user.email,
      role: user.role,
      _id: user._id
    });

    // Generate verification code
    const verificationCode = user.generateVerificationCode();
    await user.save();

    // Send verification email
    await sendEmail(email, 'verification', verificationCode);

    res.status(201).json({
      message: 'Botanist registration initiated. Please verify your email with the code we sent you.',
      isNewUser: true,
      email: user.email,
      role: 'botanist',
      isBotanist: true
    });
  } catch (error) {
    console.error('Botanist registration error:', error);
    res.status(500).json({ message: 'Error registering botanist' });
  }
});

// Function to create admin user if it doesn't exist
async function ensureAdminExists() {
  try {
    // Admin credentials from environment variables
    const adminEmail = process.env.ADMIN_EMAIL || 'fallennflora@gmail.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'fallenflora';
    
    // Check if admin exists
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (!existingAdmin) {
      console.log('Creating default admin user...');
      
      // Create admin user
      const adminUser = new User({
        email: adminEmail,
        password: adminPassword,
        name: 'Fallen Flora Admin',
        role: 'admin',
        isVerified: true // Admin is pre-verified
      });
      
      await adminUser.save();
      console.log('Default admin user created successfully.');
    } else {
      console.log('Admin user already exists.');
    }
  } catch (error) {
    console.error('Error ensuring admin exists:', error);
  }
}

// Call this function when the server starts
mongoose.connection.once('connected', async () => {
  await ensureAdminExists();
});

// Login (require verified account)
router.post('/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').exists()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;

      // Find user
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Check if user is verified
      if (!user.isVerified) {
        // Generate new verification code
        const verificationCode = user.generateVerificationCode();
        await user.save();
        
        // Send verification email
        await sendEmail(email, 'verification', verificationCode);
        
        return res.status(403).json({ 
          message: 'Email not verified. We have sent a new verification code to your email.',
          needsVerification: true,
          email: user.email
        });
      }

      // Check password
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      // Generate JWT token
      const token = jwt.sign(
        { userId: user._id },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      // Prepare role flags for frontend
      const userData = {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        isVerified: user.isVerified,
        // Add these flags to match what the frontend expects
        isAdmin: user.role === 'admin',
        isBotanist: user.role === 'botanist'
      };

      res.json({
        token,
        user: userData
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Error logging in' });
    }
  }
);

// Request Password Reset
router.post('/forgot-password',
  [
    body('email').isEmail().normalizeEmail()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email } = req.body;
      const user = await User.findOne({ email });

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Only verified users can reset password
      if (!user.isVerified) {
        return res.status(403).json({ 
          message: 'Account not verified. Please verify your email first.',
          needsVerification: true,
          email: user.email
        });
      }

      // Generate reset token
      const resetToken = user.generatePasswordResetToken();
      await user.save();

      // Send reset email
      await sendEmail(email, 'passwordReset', resetToken);

      res.json({ message: 'Password reset instructions sent to your email' });
    } catch (error) {
      console.error('Forgot password error:', error);
      res.status(500).json({ message: 'Error processing password reset request' });
    }
  }
);

// Reset Password
router.post('/reset-password',
  [
    body('token').notEmpty(),
    body('password').isLength({ min: 6 })
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { token, password } = req.body;
      const user = await User.findOne({
        'passwordReset.token': token,
        'passwordReset.expires': { $gt: Date.now() }
      });

      if (!user) {
        return res.status(400).json({ message: 'Invalid or expired reset token' });
      }

      // Update password
      user.password = password;
      user.passwordReset.token = undefined;
      user.passwordReset.expires = undefined;
      await user.save();

      res.json({ message: 'Password reset successful' });
    } catch (error) {
      console.error('Password reset error:', error);
      res.status(500).json({ message: 'Error resetting password' });
    }
  }
);

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ 
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        isVerified: user.isVerified,
        // Add these flags to match what the frontend expects
        isAdmin: user.role === 'admin',
        isBotanist: user.role === 'botanist'
      }
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ message: 'Error retrieving user profile' });
  }
});

// Google OAuth callback route
router.post('/google', async (req, res) => {
  try {
    const { token } = req.body;
    
    // Verify the Google token
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    
    const payload = ticket.getPayload();
    const { email, name, sub: googleId } = payload;

    // Check if user exists
    let user = await User.findOne({ email });

    if (!user) {
      // Create new user if doesn't exist
      user = new User({
        email,
        name,
        googleId,
        isVerified: true, // Google accounts are pre-verified
        password: undefined // No password for Google users
      });
      await user.save();
    } else if (!user.googleId) {
      // Link Google account to existing email account
      user.googleId = googleId;
      user.isVerified = true;
      await user.save();
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT token
    const jwtToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Prepare user data for response
    const userData = {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      isVerified: user.isVerified,
      isAdmin: user.role === 'admin',
      isBotanist: user.role === 'botanist'
    };

    res.json({
      token: jwtToken,
      user: userData
    });
  } catch (error) {
    console.error('Google authentication error:', error);
    res.status(500).json({ message: 'Error authenticating with Google' });
  }
});

module.exports = router; 