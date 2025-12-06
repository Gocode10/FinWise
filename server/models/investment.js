const mongoose = require('mongoose');

const InvestmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }, 

  name: { type: String, required: true },

  category: { type: String, required: true },

  expectedReturn: { type: Number, required: true },
  
  riskLevel: { type: String, enum: ['Low', 'Medium', 'High'], required: true },

  explanation: { type: String, required: true },

  isInWatchlist: { type: Boolean, default: false },

  goal: { type: String },

  amount: { type: Number },

  timeline: { type: Number }
  },
  {timestamps: true}
);

module.exports = mongoose.model('Investment', InvestmentSchema);