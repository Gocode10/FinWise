const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true, 
        ref: 'User'
    },

    name: {
        type: String,
        required: true,
    },

    category: {
        type: String,
        enum: ['House', 'Car', 'Education', 'Retirement', 'Wedding', 'Vacation', 'Emergency Fund', 'Other'],
        required: true
    },

    targetAmount: {
        type: Number,
        required: true
    },

    currentAmount: {
        type: Number,
        default: 0
    },

    targetDate: {
        type: Date,
        required: true
    },
    monthlyInvestment: {
        type: Number,
        default: 0
    },
    expectedReturn: {
        type: Number,
        default: 10
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High'],
        default: 'Medium'
    },
    status: {
        type: String,
        enum: ['Active', 'Completed', 'Paused'],
        default: 'Active'
    },
    progress: {
        type: Number,
        default: 0 
    },

    aiRecommendations: [{
    fundName: String,
    category: String,
    allocation: Number,
    expectedReturn: Number,
    reasoning: String
    }],
  
    monthlyAllocation: {
        type: Map,              // Can use type: Object also
        of: Number
    },
  
    aiExplanation: {
        type: String,
        default: 'Ai reccomendation'
    },
},
    {timestamps: true}
);

module.exports = mongoose.model('Goal',goalSchema);
