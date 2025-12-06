const express = require('express');
const router = express.Router();
const Habit = require('../models/habit');
const sugg = require('../service/habitSuggestions');
const authMiddleware = require('../middleware/auth');

router.get('/suggestions', authMiddleware, async (req, res) => {
  try {
    const suggestions = require('../service/habitSuggestions');
    res.json(suggestions);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// Create a new habit
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, description, frequency } = req.body;
    const habit = new Habit({
      userId: req.userId,
      name,
      description,
      frequency,
      streak: 0,
      longestStreak: 0,
      badge: '',
    });
    await habit.save();
    res.json(habit);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// Get all habits for user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(habits);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// Mark habit as completed (update streak)
router.post('/:id/complete', authMiddleware, async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.userId });
    if (!habit) return res.status(404).json({ msg: 'Habit not found' });
    const now = new Date();
    let shouldIncrement = false;
    if (habit.lastCompleted) {
      const diff = (now - habit.lastCompleted) / (1000 * 60 * 60 * 24);
      if (
        (habit.frequency === 'daily' && diff >= 1 && diff < 2) ||
        (habit.frequency === 'weekly' && diff >= 7 && diff < 14) ||
        (habit.frequency === 'monthly' && diff >= 28 && diff < 60)
      ) {
        shouldIncrement = true;
      } else if (diff < 1) {
        // Already completed today/week/month
        return res.json(habit);
      } else {
        // Missed streak
        habit.streak = 1;
        shouldIncrement = false;
      }
    } else {
      shouldIncrement = true;
    }
    if (shouldIncrement) {
      habit.streak += 1;
      if (habit.streak > habit.longestStreak) habit.longestStreak = habit.streak;
    }
    habit.lastCompleted = now;
    // Assign badge based on streak
    let newBadge = '';
    if (habit.streak >= 30) newBadge = 'Gold';
    else if (habit.streak >= 14) newBadge = 'Silver';
    else if (habit.streak >= 7) newBadge = 'Bronze';
    habit.badge = newBadge;
    habit.updatedAt = now;
    await habit.save();
    res.json(habit);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// Delete habit
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await Habit.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ msg: 'Habit deleted' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

module.exports = router;
