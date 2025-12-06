const express = require('express');
const router = express.Router();
const Investment = require('../models/investment');
const authMiddleware = require('../middleware/auth');
const {fetchAIInvestmentRecommendations} = require('../service/aiInvestmentRecommendations');

router.post('/recommend', authMiddleware, async (req, res) => {
  try {
    const { goal, amount, riskLevel, timeline } = req.body;

    const aiRecommendations = await fetchAIInvestmentRecommendations({
      goal,
      amount,
      riskLevel,
      timeline
    });
    console.log(aiRecommendations);
    const explainedPicks = aiRecommendations.map(fund => ({
      userId: req.userId, // from authMiddleware
      name: fund.name || 'Unknown Fund',
      category: fund.category || 'General',
      expectedReturn: fund.expectedReturn || 0,
      riskLevel: ['Low', 'Medium', 'High'].includes(fund.riskLevel)
        ? fund.riskLevel
        : riskLevel, // fallback
      explanation: fund.explanation || 'Suggested by AI model.',
      isInWatchlist: false,
      goal,
      amount: Math.round(amount / aiRecommendations.length),
      timeline
    }));

    res.json(explainedPicks);
  } catch (error) {
    console.error('Recommendation error:', error);
    res.status(500).json({ msg: 'Server error' });
  }
});


router.get('/watchlist', authMiddleware, async (req, res) => {
  try {
    const watchlist = await Investment.find({ userId: req.userId, isInWatchlist: true });
    res.json(watchlist);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});


router.post('/watchlist', authMiddleware, async (req, res) => {
  try {
    const { name, category, expectedReturn, riskLevel, explanation, goal, amount, timeline } = req.body;
    const investment = new Investment({
      userId: req.userId,
      name,
      category,
      expectedReturn,
      riskLevel,
      explanation,
      isInWatchlist: true,
      goal,
      amount,
      timeline
    });
    await investment.save();
    res.json(investment);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.delete('/watchlist/:id', authMiddleware, async (req, res) => {
  try {
    const investment = await Investment.findOneAndDelete({ _id: req.params.id, userId: req.userId, isInWatchlist: true });
    if (!investment) {
      return res.status(404).json({ msg: 'Investment not found in watchlist' });
    }
    res.json({ msg: 'Investment removed from watchlist' });
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// General investments (not watchlist)
router.post('/investments', authMiddleware, async (req, res) => {
  try {
    const { name, category, expectedReturn, riskLevel, explanation, goal, amount, timeline, isInWatchlist } = req.body;
    const investment = new Investment({
      userId: req.userId,
      name,
      category,
      expectedReturn,
      riskLevel,
      explanation,
      isInWatchlist: !!isInWatchlist, // default false
      goal,
      amount,
      timeline
    });
    await investment.save();
    res.json(investment);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.get('/investments', authMiddleware, async (req, res) => {
  try {
    const investments = await Investment.find({ userId: req.userId });
    res.json(investments);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;