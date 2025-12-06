const express = require('express');
const axios = require('axios');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.get('/', authMiddleware, async (req,res) => {
    try {
        const headlines = await axios.get(`https://newsapi.org/v2/top-headlines?country=in&category=business&apiKey=${process.env.NEWS_API_KEY}`);
        res.json(headlines.data);
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ error: "Failed to fetch news" });
    }
});

router.get('/fallback', authMiddleware, async (req,res) => {
    try {
        const headlines = await axios.get(`https://newsapi.org/v2/everything?q=finance+india&sortBy=publishedAt&language=en&apiKey=${process.env.NEWS_API_KEY}`);
        res.json(headlines.data);
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ error: "Failed to fetch news" });
    }
});

module.exports = router;    