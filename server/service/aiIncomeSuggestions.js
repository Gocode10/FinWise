const axios = require('axios');

async function fetchAIIncomeSuggestions({ amount, source, taxRate, deductions, frequency, userHistory }) {
  const prompt = `Given the following user income data:
- Amount: ${amount}  in Rupees
- Source: ${source}     
- Tax Rate: ${taxRate}
- Deductions: ${deductions}
- Frequency: ${frequency}
- User History: ${JSON.stringify(userHistory)}

Suggest personalized, actionable tips to optimize income, reduce taxes, and improve financial health. The points should be crisp(like we have to display on a webpage and avoid using * in text ) and a max of 3 points should be there. The amount is in INR and suggestions should be made according to indian conditions.`;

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
      return text.split('\n').filter(Boolean);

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

  console.error('AI suggestion error:', lastError?.response?.data || lastError?.message || lastError);
  return ['Could not fetch AI suggestions at this time.'];
}

module.exports = { fetchAIIncomeSuggestions };
