const mongoose = require('mongoose');

const plantSchema = new mongoose.Schema({
  scientificName: {
    type: String,
    required: true,
    trim: true
  },
  commonNames: [{
    type: String,
    trim: true
  }],
  description: {
    type: String,
    required: true
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    isVerified: {
      type: Boolean,
      default: false
    }
  }],
  characteristics: {
    type: String,
    enum: ['herb', 'shrub', 'tree', 'grass', 'vine', 'other'],
    required: true
  },
  height: Number,
  spread: Number,
  leafType: String,
  flowerColor: String,
  season: [{
    type: String,
    enum: ['spring', 'summer', 'fall', 'winter']
  }],
  uses: {
    medicinal: [String],
    culinary: [String],
    other: [String]
  },
  toxicity: {
    isToxic: {
      type: Boolean,
      default: false
    },
    toxicityLevel: {
      type: String,
      enum: ['none', 'low', 'moderate', 'high', 'extreme']
    },
    symptoms: [String],
    precautions: [String]
  },
  foragingTips: [String],
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: Date
}, {
  timestamps: true
});

// Indexes
plantSchema.index({ scientificName: 1 });
plantSchema.index({ commonNames: 1 });
plantSchema.index({ verificationStatus: 1 });

module.exports = mongoose.model('Plant', plantSchema); 