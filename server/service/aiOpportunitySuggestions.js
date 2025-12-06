
const axios = require('axios');

async function fetchAIOpportunitySuggestions({ idleAmount, years, fdReturns, mfReturns, niftyReturn }) {
  const prompt = `You are a financial advisor. Given an idle amount of ₹${idleAmount} for ${years} years, and the following returns:
    FDs: ${JSON.stringify(fdReturns)}
    Mutual Funds: ${JSON.stringify(mfReturns)}
    Nifty: ₹${niftyReturn}
    Suggest 2 actionable, one-line tips for optimizing idle money and maximizing returns. Avoid generic advice, be specific to the numbers.`;

  // --- CONFIGURATION ---
  const API_KEY = 'AIzaSyDel-AzK_zkMRKEPl0w-07GaEjS3PYAoJc';
  const MODEL_NAME = 'gemini-1.5-pro';
  const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`;

  let retries = 3;
  let lastError;

  while (retries > 0) {
    try {
      const response = await axios.post(
        API_URL,
        {
          contents: [
            { parts: [{ text: prompt }] }
          ]
        },
        {
          headers: { 'Content-Type': 'application/json' }
        }
      );

      // Extract text safely
      const text = response.data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return text.split('\n').filter(Boolean).slice(0,2);

    } catch (err) {
      lastError = err;
      if (err.response && err.response.status === 429) {
        console.log('Rate limit hit. Retrying in 2 seconds...');
        await new Promise(res => setTimeout(res, 2000));
        retries--;
      } else {
        break;
      }
    }
  }

  console.error('AI opportunity suggestion error:', lastError?.response?.data || lastError?.message || lastError);
  return ['Could not fetch AI suggestions at this time.'];
}

module.exports = { fetchAIOpportunitySuggestions };
