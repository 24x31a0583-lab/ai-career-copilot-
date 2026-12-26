module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { resume, jobDesc } = req.body || {};

  if (!resume || !jobDesc) {
    return res.status(400).json({
      error: "Resume and job description are required"
    });
  }

  const prompt = `
You are an expert career advisor for fresh graduates.

Analyze this resume against the job description.

Resume:
${resume}

Job Description:
${jobDesc}

Return only valid JSON containing:
- ats_score: number between 0 and 100
- summary: string
- strengths: array of strings
- missing_keywords: array of strings
- improvements: array of strings

Do not invent qualifications or experience.
`;

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            responseMimeType: "application/json"
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
  console.error("Gemini API Error:", response.status, data.error?.message);

  return res.status(response.status).json({
    error: data.error?.message || "Gemini request failed"
  });
}
    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({
      error: "Analysis failed"
    });
  }
};
