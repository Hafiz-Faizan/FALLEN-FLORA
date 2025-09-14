const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    // Make password optional since Google OAuth users won't have a password
    required: function() {
      return !this.googleId; // Only required if not using Google OAuth
    }
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true // Allows null values while maintaining uniqueness
  },
  role: {
    type: String,
    enum: ['user', 'botanist', 'admin'],
    default: 'user'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  emailVerification: {
    token: String,
    code: String,
    expires: Date
  },
  passwordReset: {
    token: String,
    expires: Date
  },
  lastLogin: {
    type: Date
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Generate verification token
userSchema.methods.generateVerificationToken = function() {
  const token = crypto.randomBytes(32).toString('hex');
  this.emailVerification = {
    token,
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
  };
  return token;
};

// Generate verification code
userSchema.methods.generateVerificationCode = function() {
  // Generate a random 6-digit code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  this.emailVerification = {
    code,
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
  };
  return code;
};

// Generate password reset token
userSchema.methods.generatePasswordResetToken = function() {
  const token = crypto.randomBytes(32).toString('hex');
  this.passwordReset = {
    token,
    expires: new Date(Date.now() + 60 * 60 * 1000) // 1 hour
  };
  return token;
};

// Drop existing indexes before creating the model
mongoose.connection.on('connected', async () => {
  try {
    await mongoose.connection.db.collection('users').dropIndexes();
  } catch (error) {
    console.log('No indexes to drop or error dropping indexes:', error.message);
  }
});

const User = mongoose.model('User', userSchema);

module.exports = User; 