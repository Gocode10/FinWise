const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Income = require('../models/income');
const Investment = require('../models/investment');
const Opportunity = require('../models/opportunity');
const Goal = require('../models/goal');
const Habit = require('../models/habit');

// Utility for INR formatting
function formatINR(n) {
  if (typeof n !== 'number' || Number.isNaN(n)) return '₹0';
  return n.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
}

// Main dashboard route
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    // Fetch all modules
    const [incomes, investments, opportunities, goals, habits] = await Promise.all([
      Income.find({ userId }),
      Investment.find({ userId }),
      Opportunity.find({ userId }),
      Goal.find({ userId }),
      Habit.find({ userId })
    ]);

    // Income summary
    const totalIncome = incomes.reduce((sum, i) => sum + i.netAmount, 0);
    const monthlyIncome = incomes.filter(i => i.frequency === 'monthly').reduce((sum, i) => sum + i.netAmount, 0);
    const incomeSources = [...new Set(incomes.map(i => i.source))];

    // Investment summary
    const totalInvested = investments.reduce((sum, inv) => sum + (inv.amount || 0), 0);
    const watchlist = investments.filter(inv => inv.isInWatchlist);

    // Opportunity summary
    const totalMissed = opportunities.reduce((sum, opp) => {
      let missed = Math.max(opp.missedReturns?.nifty || 0, 0);
      if (opp.missedReturns?.fd) missed = Math.max(missed, ...Object.values(opp.missedReturns.fd));
      if (opp.missedReturns?.mutualFunds) missed = Math.max(missed, ...Object.values(opp.missedReturns.mutualFunds));
      return sum + missed;
    }, 0);

    // Goals summary
    const activeGoals = goals.filter(g => g.status === 'Active');
    const completedGoals = goals.filter(g => g.status === 'Completed');

  // Habits summary
  const habitBadges = habits.map(h => h.badge).filter(Boolean);
  const habitStreaks = habits.map(h => h.streak || 0);
  const habitNames = habits.map(h => h.name);

    // Financial Health Score (simple weighted sum)
    let healthScore = 0;
    healthScore += Math.min(30, (totalIncome / 100000) * 10); // Income
    healthScore += Math.min(20, (totalInvested / 50000) * 10); // Investments
    healthScore += Math.min(20, activeGoals.length * 5); // Goals
    healthScore += Math.min(10, habitBadges.length * 2); // Habits
    healthScore += Math.max(0, 20 - (totalMissed / 10000)); // Opportunity loss
    healthScore = Math.round(Math.max(0, Math.min(100, healthScore)));

    // Insights (simple demo)
    const insights = [];
    if (totalMissed > 10000) insights.push({
      type: 'opportunity',
      title: 'Significant Opportunity Loss',
      message: `You've missed ₹${Math.round(totalMissed)} in potential returns from idle money.`
    });
    if (activeGoals.length > 0) insights.push({
      type: 'goal',
      title: 'Active Goals',
      message: `You have ${activeGoals.length} active goals. Stay focused!`
    });
    if (habitBadges.length > 0) insights.push({
      type: 'habit',
      title: 'Habit Achievements',
      message: `Badges earned: ${habitBadges.join(', ')}`
    });

    // Compose dashboard data
    const dashboard = {
      healthScore,
      income: {
        total: formatINR(totalIncome),
        monthly: formatINR(monthlyIncome),
        sources: incomeSources
      },
      investments: {
        total: formatINR(totalInvested),
        watchlist: watchlist.map(w => ({ name: w.name, amount: formatINR(w.amount), category: w.category }))
      },
      opportunities: {
        totalMissed: formatINR(totalMissed),
        count: opportunities.length
      },
      goals: {
        active: activeGoals.length,
        completed: completedGoals.length,
        details: goals.map(g => ({ name: g.name, status: g.status, progress: g.progress }))
      },
      habits: {
        count: habits.length,
        badges: habitBadges,
        habitNames,
        maxStreak: Math.max(...habitStreaks, 0)
      },
      insights
    };

    res.json(dashboard);
  } catch (error) {
    console.error('Dashboard full error:', error);
    res.status(500).json({ msg: 'Server error', error: error.message });
  }
});

module.exports = router;
