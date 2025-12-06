const express = require('express');
const router = express.Router();
const opportunity = require('../models/opportunity');
const authMiddleware = require('../middleware/auth');
const { route } = require('./auth');

const currentRates = {
    fd: {
        sbi: 6.9,
        hdfc: 7.1,
        icici: 7.0,
        axis: 7.05,
        kotak: 7.0
    },
    mutualFunds: {
        axisBluechip: 13.2,
        hdfcMidCap: 16.1,
        iciciBalanced: 11.4,
        sbiSmallCap: 19.3,
        nipponLargeCap: 13.0,
        kotakEmerging: 15.2,
        miraeLargeCap: 13.8,
        paragParikh: 17.0,
        axisMidCap: 15.5,
        hdfcBalanced: 12.0
    },
    nifty: 12.5
};

function getYears(startDate,endDate){
    const msIn1Year = 31557600000;
    return ( new Date(endDate) - new Date(startDate) )/msIn1Year ;
}


router.post('/calculate',authMiddleware, async (req,res) => {
    try{
        const {idleAmount, startDate, endDate} = req.body;
        const years = getYears(startDate,endDate);

        const fdReturns = {};
        for (const bank in currentRates.fd) {
            const rate = currentRates.fd[bank] / 100;
            const total = idleAmount * Math.pow(1 + rate, years);
            fdReturns[bank] = (total - idleAmount).toFixed(2);
        }

        const mfReturns = {};
        for (const fund in currentRates.mutualFunds) {
            const rate = currentRates.mutualFunds[fund] / 100;
            const total = idleAmount * Math.pow(1 + rate, years);
            mfReturns[fund] = (total - idleAmount).toFixed(2);
        }

        const niftyTotal = idleAmount * Math.pow(1 + (currentRates.nifty / 100), years);
        const niftyReturn = (niftyTotal - idleAmount).toFixed(2);

        // Integrate AI suggestions service for opportunity module
        const { fetchAIOpportunitySuggestions } = require('../service/aiOpportunitySuggestions');
        const aiSuggestions = await fetchAIOpportunitySuggestions({
            idleAmount,
            years,
            fdReturns,
            mfReturns,
            niftyReturn
        });
        
        const opp = new opportunity({
            userId: req.userId,
            idleAmount,
            startDate,
            endDate,
            missedReturns: {
                fd: fdReturns,
                mutualFunds: mfReturns,
                nifty: niftyReturn
            },
            aiSuggestions
        });
        await opp.save();
        res.json(opp);
    } catch (error) {
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
})

router.get('/', authMiddleware, async (req,res) => {
    try {
        const opportunities = await opportunity.find({userId: req.userId}).sort({createdAt: -1});
        
        res.json(opportunities);
    } catch (error) {
        res.status(500).json({ msg: 'Server error' });
    }
});

router.get('/summary', authMiddleware, async(req,res) => {
    try {
        const opportunities = await opportunity.find({userId: req.userId}).lean();
       
        const summary = {
        fd: {},
        mutualFunds: {},
        nifty: 0
        };

        opportunities.forEach(opp => {

            for (const bank in opp.missedReturns.fd) {
            summary.fd[bank] = (summary.fd[bank] || 0) + (opp.missedReturns.fd[bank] || 0);
            }
            
            for (const fund in opp.missedReturns.mutualFunds) {
                summary.mutualFunds[fund] = (summary.mutualFunds[fund] || 0) + (opp.missedReturns.mutualFunds[fund] || 0);
            }
            
            summary.nifty += opp.missedReturns.nifty || 0;
        });

        res.json(summary);


    } catch (error) {
        res.status(500).json({msg: 'Server error'});
    }
});

router.delete('/:id',authMiddleware, async(req,res) => {

    try {
        const opp = await opportunity.findOneAndDelete({_id: req.params.id, userId: req.userId});
    
        if(!opp){
            return res.status(404).json({msg: 'No opportunity found for this id'});
        }
    
        res.json({msg:'Deleted data!'});
        
    } catch (error) {
        res.status(500).json({msg:'Server error'});
    }
});

module.exports = router;