const mongoose = require('mongoose');

const expertReviewSchema = new mongoose.Schema({
  expert: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  submission: {
    type: {
      type: String,
      enum: ['plant', 'location', 'identification'],
      required: true
    },
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: 'submission.type'
    }
  },
  decision: {
    type: String,
    enum: ['approved', 'rejected'],
    required: true
  },
  comments: String
}, {
  timestamps: true
});

// Indexes
expertReviewSchema.index({ expert: 1, createdAt: -1 });
expertReviewSchema.index({ 'submission.submissionId': 1 });

module.exports = mongoose.model('ExpertReview', expertReviewSchema); 