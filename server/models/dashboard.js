const mongoose = require('mongoose');

const dashboardSchema = new mongoose.Schema({

    userId:{type: mongoose.Schema.Types.ObjectId, required: true,  ref: 'User'},

    safetyNetScore: {type: Number,default: 0},

    emergencyFundCoverage: { type: Number, default: 0 },
    insuranceAdequacy: {type: Number, default: 0},
    survivalMonths: { type: Number, default: 0 },

    insights: [{
        type: { type: String, enum: ['tax', 'emergency', 'opportunity', 'goal', 'investment'] },
        title: String,
        message: String,
        priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
        actionable: { type: Boolean, default: true },
        potentialSavings: Number,
        createdAt: { type: Date, default: Date.now }
    }],

    totalMonthlyIncome: { type: Number, default: 0 },
    totalMonthlyExpenses: { type: Number, default: 0 },
    totalSavings: { type: Number, default: 0 },
    totalInvestments: { type: Number, default: 0 },
    opportunityLoss: { type: Number, default: 0 },
    taxSaved: { type: Number, default: 0 },

    userBehavior: {
        totalIncome: { type: Number, default: 0 },
        avgIncome: { type: Number, default: 0 },
        incomeGrowth: { type: Number, default: 0 },
        activeGoals: { type: Number, default: 0 },
        completedGoals: { type: Number, default: 0 },
        goalCompletionRate: { type: Number, default: 0 },
        totalOpportunityLoss: { type: Number, default: 0 },
        taxEfficiency: { type: Number, default: 0 },
        disciplineScore: { type: Number, default: 0 },
        incomeSources: { type: Number, default: 0 },
        opportunitiesCount: { type: Number, default: 0 }
    },

    lastUpdated: { type: Date, default: Date.now }
},
{timestamps: true});

module.exports = mongoose.model('Dashboard', dashboardSchema);