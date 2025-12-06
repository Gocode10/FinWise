const express = require('express');
const router = express.Router();
const Goal = require('../models/goal');
const authMiddleware = require('../middleware/auth');
const {fetchAIRecommendations} = require('../service/aiGoalRecommendations');

function calculateRequiredReturn(targetAmount, currentAmount, timeline, monthlyInvestment) {
  // Calculate what return rate is needed to reach the goal
  const months = timeline * 12;
  const remainingAmount = targetAmount - currentAmount;
  
  // Using compound interest formula: FV = PMT * ((1+r)^n - 1) / r
  // Solving for r (monthly rate) using Binary Search
  let lowRate = 0;        // Start with 0% annual return
  let highRate = 0.5;     // End with 50% annual return (upper bound)
  
  // Binary search
  for (let i = 0; i < 100; i++) {
    const midRate = (lowRate + highRate) / 2;  // Try the middle rate
    const monthlyRate = midRate / 12;          // Convert annual to monthly
    
    if (monthlyRate === 0) continue;  // Avoid division by zero
    
    // Calculate future value with this rate
    const futureValue = monthlyInvestment * (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate;
    
    // If we're close enough (within ₹100), we found our rate
    if (Math.abs(futureValue - remainingAmount) < 100) {
      return midRate * 100; // Return as percentage 
    } else if (futureValue < remainingAmount) {
      // If future value is too low, we need a higher rate
      lowRate = midRate;
    } else {
      // If future value is too high, we need a lower rate
      highRate = midRate;
    }
  }
  
  return 12; // Default 12% if calculation fails
}

router.post('/create', authMiddleware, async (req,res) => {
    try {
        const {name, category, targetAmount, currentAmount, targetDate, priority} = req.body;
        
        if(targetAmount <= currentAmount){
            return res.status(400).json({msg: 'Target amount should be greater than the current amount'});
        }
        const currentDate = new Date();
        const userDate = new Date(targetDate);
    
        if(userDate < currentDate){
            return res.status(400).json({msg: 'Target date must be in the future'});
        }
    
        const timeline = (userDate - currentDate) / (1000 * 60 * 60 * 24 * 365.25);
    
        if (timeline < 0.1) { 
        return res.status(400).json({msg: 'Timeline too short'});
        }
        if (timeline > 50) { 
        return res.status(400).json({ msg: 'Timeline too long'});
        }
    
        const months = timeline*12;
        const remainingAmount = targetAmount - currentAmount;
        
        // Calculate monthly investment based on user's capacity (30% of monthly income)
        const Income = require('../models/income');
        const userIncomes = await Income.find({ userId: req.userId });
        const totalMonthlyIncome = userIncomes.reduce((sum, income) => {
            if (income.frequency === 'monthly') return sum + income.netAmount;
            if (income.frequency === 'yearly') return sum + (income.netAmount / 12);
            if (income.frequency === 'quarterly') return sum + (income.netAmount / 3);
            return sum + income.netAmount;
        }, 0);
        const maxMonthlyInvestment = totalMonthlyIncome * 0.3; // 30% of income
        
        // Calculate required return to reach goal with this monthly investment
        let requiredReturn = calculateRequiredReturn(targetAmount, currentAmount, timeline, maxMonthlyInvestment);
        
        // Calculate actual monthly investment needed with the required return
        const monthlyRate = requiredReturn/12/100;
        let monthlyInvestment = monthlyRate > 0
          ? (remainingAmount * monthlyRate) / (Math.pow(1 + monthlyRate,months) - 1)
          : remainingAmount / months;
        
        // If monthly investment is too high, cap it and recalculate required return
        if (monthlyInvestment > maxMonthlyInvestment) {
            monthlyInvestment = maxMonthlyInvestment;
            // Recalculate required return with capped monthly investment
            requiredReturn = calculateRequiredReturn(targetAmount, currentAmount, timeline, monthlyInvestment);
        }
        
        const progress = ((currentAmount / targetAmount) * 100).toFixed(2);
        
        let aiRecommendations = await fetchAIRecommendations({ category, timeline, priority, requiredReturn });

      /*  console.log("Type of aiRecommendations:", typeof aiRecommendations);
        console.log("Is array?", Array.isArray(aiRecommendations));
        console.log("aiRecommendations:", aiRecommendations); 

       if (!aiRecommendations.length) {
          aiRecommendations = [
            {
              fundName: "Axis Bluechip Fund",
              category: "Large Cap",
              allocation: 100,
              expectedReturn: 12,
              reasoning: "Fallback safe recommendation"
            }
          ];
        }*/

        const monthlyAllocation = {};
        aiRecommendations.forEach(fund => {
            monthlyAllocation[fund.fundName] = Math.round((monthlyInvestment * fund.allocation) / 100);
        });
    
        const fundNames = aiRecommendations.map(fund => fund.fundName).join(', ');
    
        const goal = new Goal({
          userId: req.userId,
          name,
          category,
          targetAmount,
          currentAmount,
          targetDate,
          monthlyInvestment: Math.round(monthlyInvestment),
          expectedReturn: Math.round(requiredReturn),
          priority,
          progress: Math.round(progress),
          aiRecommendations,
          monthlyAllocation,
          aiExplanation:`For your ${category} goal, invest ₹${Math.round(monthlyInvestment).toLocaleString()} monthly in ${fundNames}. This approach considers your ${timeline.toFixed(1)} year timeline and ${priority} priority.`
        });
        await goal.save();
        res.json(goal);
    } catch (error) {
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
});

router.get('/', authMiddleware, async(req,res) => {
    try {
        const goals = await Goal.find({ userId: req.userId }).sort({ createdAt: -1 }).lean();
        res.json(goals);
    } catch (error) {
        res.status(500).json({ msg: 'Server error' });
    }
});

router.put('/:id', authMiddleware, async (req,res) => {
    try {
        const {name, category, targetAmount, currentAmount, targetDate, priority} = req.body;
        const goal = await Goal.findOne({ _id: req.params.id, userId: req.userId });
        if (!goal) {
        return res.status(404).json({ msg: 'Goal not found' });
        }

        const materialChanged = (
            (category !== undefined && category !== goal.category) ||
            (priority !== undefined && priority !== goal.priority) ||
            (targetDate !== undefined && new Date(targetDate).toISOString() !== new Date(goal.targetDate).toISOString()) ||
            (targetAmount !== undefined && Number(targetAmount) !== Number(goal.targetAmount))
        );

        if (name !== undefined) goal.name = name;
        if (category !== undefined) goal.category = category;
        if (targetAmount !== undefined) goal.targetAmount = targetAmount;
        if (currentAmount !== undefined) goal.currentAmount = currentAmount;
        if (targetDate !== undefined) goal.targetDate = targetDate;
        if (priority !== undefined) goal.priority = priority;

        if(targetAmount !== undefined || currentAmount !== undefined || targetDate !== undefined){

             if(goal.targetAmount <= goal.currentAmount){
            return res.status(400).json({msg: 'Target amount should be greater than the current amount'});
            }
            const currentDate = new Date();
            const userDate = new Date(goal.targetDate);
        
            if(userDate < currentDate){
                return res.status(400).json({msg: 'Target date must be in the future'});
            }
        
            const timeline = (userDate - currentDate) / (1000 * 60 * 60 * 24 * 365.25);
        
            if (timeline < 0.1) { 
            return res.status(400).json({msg: 'Timeline too short'});
            }
            if (timeline > 50) { 
            return res.status(400).json({ msg: 'Timeline too long'});
            }
        
            const months = timeline*12;
            const remainingAmount = goal.targetAmount - goal.currentAmount;
            
            // Calculate monthly investment based on user's capacity (30% of monthly income)
            const Income = require('../models/income');
            const userIncomes = await Income.find({ userId: req.userId });
            const totalMonthlyIncome = userIncomes.reduce((sum, income) => {
                if (income.frequency === 'monthly') return sum + income.netAmount;
                if (income.frequency === 'yearly') return sum + (income.netAmount / 12);
                if (income.frequency === 'quarterly') return sum + (income.netAmount / 3);
                return sum + income.netAmount;
            }, 0);
            const maxMonthlyInvestment = totalMonthlyIncome * 0.3; // 30% of income
            
            // Calculate required return to reach goal with this monthly investment
            let requiredReturn = calculateRequiredReturn(goal.targetAmount, goal.currentAmount, timeline, maxMonthlyInvestment);
            
            // Calculate actual monthly investment needed with the required return
            const monthlyRate = requiredReturn/12/100;
            let monthlyInvestment = monthlyRate > 0
              ? (remainingAmount * monthlyRate) / (Math.pow(1 + monthlyRate,months) - 1)
              : remainingAmount / months;
            
            // If monthly investment is too high, cap it and recalculate required return
            if (monthlyInvestment > maxMonthlyInvestment) {
                monthlyInvestment = maxMonthlyInvestment;
                // Recalculate required return with capped monthly investment
                 requiredReturn = calculateRequiredReturn(goal.targetAmount, goal.currentAmount, timeline, monthlyInvestment);
            }
            
            goal.monthlyInvestment = Math.round(monthlyInvestment);
            goal.expectedReturn = Math.round(requiredReturn);
            goal.progress = (((goal.currentAmount) / (goal.targetAmount)) * 100).toFixed(2);
            
            if (materialChanged || !Array.isArray(goal.aiRecommendations) || goal.aiRecommendations.length === 0) {
                goal.aiRecommendations = fetchAIRecommendations(goal.category, timeline, goal.priority, requiredReturn);
            }
            
            const nextMonthlyAllocation = {};
            goal.aiRecommendations.forEach(fund => {
                nextMonthlyAllocation[fund.fundName] = Math.round((goal.monthlyInvestment * fund.allocation) / 100);
            });
            goal.monthlyAllocation = nextMonthlyAllocation;
        
            const fundNames = goal.aiRecommendations.map(fund => fund.fundName).join(', ');
            goal.aiExplanation = `For your ${goal.category} goal, invest ₹${Math.round(goal.monthlyInvestment).toLocaleString()} monthly in ${fundNames}. This balanced approach considers your ${timeline.toFixed(1)} year timeline and ${goal.priority} priority.`
        }
        
        await goal.save();
        res.json(goal);
    } catch (error) {
        res.status(500).json({ msg: 'Server error', error: error.message });
    }
});

router.delete('/:id',authMiddleware, async (req,res) => {
  try {
    const goal = await Goal.findOneAndDelete({userId: req.userId, _id: req.params.id});
    if(!goal){
      res.status(404).json({msg: 'Goal not found'});
    }
  
    res.json({ msg: 'Goal deleted successfully' });
  } catch (error) {
    res.status(500).json({msg: 'Server error'});
  }
});

router.get('/summary', authMiddleware, async (req,res) => {
  try {
    const goals = await Goal.find({userId: req.userId});
  
    const summary = {
      totalGoals: goals.length,
      activeGoals: goals.filter(g => g.status === 'Active').length,
      totalTargetAmount: goals.reduce((sum,g) => sum + g.targetAmount,0),
      totalCurrentAmount: goals.reduce((sum,g) => sum + g.currentAmount,0),
      totalMonthlyInvestment: goals.reduce((sum,g) => sum + g.monthlyInvestment,0),
      averageProgress: goals.length > 0 ? goals.reduce((sum, g) => sum + g.progress, 0) / goals.length : 0
    };
    res.json(summary);
  } catch (error) {
    res.status(500).json({msg: 'Server error'});
  }
});

module.exports = router;