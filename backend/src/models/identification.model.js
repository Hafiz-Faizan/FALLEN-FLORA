const mongoose = require('mongoose');

const plantIdentificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  plant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Plant',
    required: true
  },
  image: {
    url: {
      type: String,
      required: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  aiPrediction: {
    confidence: {
      type: Number,
      required: true
    },
    topMatches: [{
      plantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Plant'
      },
      confidence: Number
    }]
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  notes: String,
  status: {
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
plantIdentificationSchema.index({ location: '2dsphere' });
plantIdentificationSchema.index({ user: 1, createdAt: -1 });
plantIdentificationSchema.index({ status: 1 });

module.exports = mongoose.model('PlantIdentification', plantIdentificationSchema); 