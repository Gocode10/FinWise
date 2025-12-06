const axios = require('axios');

async function fetchAIRecommendations({ category, timeline, priority, requiredReturn }) {
  const prompt = `
  You are a financial advisor. Suggest mutual fund allocations in JSON only. Even if the situation is not achievable still suggest some funds to recommend.
  Input:
  - Category: ${category}
  - Timeline: ${timeline.toFixed(1)} years
  - Priority: ${priority}
  - Required Return: ${requiredReturn}%

  Return JSON array like:
  [
    { "fundName": "Axis Bluechip Fund", "category": "Large Cap", "allocation": 60, "expectedReturn": 12, "reasoning": "..." },
    { "fundName": "HDFC Mid-Cap Opportunities", "category": "Mid Cap", "allocation": 40, "expectedReturn": 15, "reasoning": "..." }
  ]
  `;

  // --- CONFIGURATION ---
  const API_KEY = 'AIzaSyDel-AzK_zkMRKEPl0w-07GaEjS3PYAoJc' ;
  const MODEL_NAME = "gemini-1.5-pro";
  const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`;

  try {
    const response = await axios.post(
      API_URL,
      {
        contents: [{ parts: [{ text: prompt }] }],
      },
      { headers: { "Content-Type": "application/json" } }
    );
    const rawText = response.data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    // --- Cleanup fences like ```json ... ```
    const cleaned = rawText.replace(/```json|```/g, "").trim();

    // --- Try parsing as JSON
    const parsed = JSON.parse(cleaned);

    if (!Array.isArray(parsed)) throw new Error("Gemini did not return an array");
   
    return parsed;
  } catch (err) {
    console.error("AI suggestion error:", err.response?.data || err.message);
    return []; // fallback empty array so forEach won’t break
  }
}

module.exports = { fetchAIRecommendations };
