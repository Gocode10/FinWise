const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema({
    userId:{type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User'},

    idleAmount:{type: Number, required: true},

    startDate:{type: Date, required: true},

    endDate:{type: Date, required: true},

    missedReturns:{
        fd:{
            sbi: { type: Number, default: 0 },
            hdfc: { type: Number, default: 0 },
            icici: { type: Number, default: 0 },
            axis: { type: Number, default: 0 },
            kotak: { type: Number, default: 0 }
        },
        mutualFunds:{
            axisBluechip: { type: Number, default: 0 },
            hdfcMidCap: { type: Number, default: 0 },
            iciciBalanced: { type: Number, default: 0 },
            sbiSmallCap: { type: Number, default: 0 },
            nipponLargeCap: { type: Number, default: 0 },
            kotakEmerging: { type: Number, default: 0 },
            miraeLargeCap: { type: Number, default: 0 },
            paragParikh: { type: Number, default: 0 },
            axisMidCap: { type: Number, default: 0 },
            hdfcBalanced: { type: Number, default: 0 }
        },
        nifty:{type: Number, defualt: 0}
    },

    aiSuggestions:[{
        type: String
    }],
    },
    {timestamps: true}
);

const opportunity = mongoose.model('Opportunity',opportunitySchema);

module.exports = opportunity;