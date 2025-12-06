const axios = require('axios');

async function fetchAIInvestmentRecommendations({ goal, amount, riskLevel, timeline }) {
  const prompt = `You are a financial advisor. Suggest 4 mutual funds for the following (the explanation should be one-liner):
Goal: ${goal}
Amount: ₹${amount}
Risk Level: ${riskLevel}
Timeline: ${timeline} years

Return the output strictly in valid JSON format as an array of objects with these fields:
[
  {
    "name": "string",
    "category": "string",
    "expectedReturn": number, 
    "riskLevel": "Low" | "Medium" | "High",
    "explanation": "string"
  }
]`;

  const API_KEY = 'AIzaSyDel-AzK_zkMRKEPl0w-07GaEjS3PYAoJc';
  const MODEL_NAME = 'gemini-1.5-pro';
  const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`;

  try {
    const response = await axios.post(
      API_URL,
      {
        contents: [{ parts: [{ text: prompt }] }]
      },
      { headers: { 'Content-Type': 'application/json' } }
    );

    let text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';

    // Clean up markdown artifacts like ```json ... ```
    text = text.replace(/```json|```/g, '').trim();

    let recommendations = JSON.parse(text);

    // Normalize schema
    const validRiskLevels = ['Low', 'Medium', 'High'];
    recommendations = recommendations.map(fund => ({
      name: fund.name || 'Unknown Fund',
      category: fund.category || 'General',
      expectedReturn: typeof fund.expectedReturn === 'number'
        ? fund.expectedReturn
        : Number(String(fund.expectedReturn).replace(/[^\d.]/g, '')) || 0,
      riskLevel: validRiskLevels.includes(fund.riskLevel) ? fund.riskLevel : riskLevel,
      explanation: fund.explanation || 'Suggested by AI model.'
    }));

    return recommendations;

  } catch (err) {
    console.error('AI suggestion error:', err.response?.data || err.message);
    return [{
      name: '',
      category: '',
      expectedReturn: 0,
      riskLevel,
      explanation: 'Could not fetch AI recommendations at this time.'
    }];
  }
}

module.exports = { fetchAIInvestmentRecommendations };
