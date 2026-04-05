const axios = require("axios");

const analyzeFeedback = async (title, description) => {
  try {
    const prompt = `
Analyze this product feedback and classify it.

Title: ${title}
Description: ${description}

Return ONLY valid JSON:
{
  "category": "Bug" or "Feature Request" or "Improvement",
  "priority": "High" or "Medium" or "Low",
  "summary": "Write one complete clear sentence"
}

No explanation. Only JSON.
`;

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }
    );

    let text =
      response.data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    console.log("RAW AI RESPONSE:", text);

    if (!text) throw new Error("Empty AI response");

    // 🔥 Clean markdown
    text = text.replace(/```json|```/g, "").trim();

    // 🔥 Extract JSON safely
    const jsonMatch = text.match(/{[\s\S]*}/);

    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]);

        console.log("PARSED DATA:", parsed);

        return JSON.stringify({
          category: parsed.category || detectCategory(title, description),
          priority: parsed.priority || detectPriority(description),
          summary:
            parsed.summary && parsed.summary.length > 10
              ? parsed.summary
              : getSummary(description),
        });
      } catch (err) {
        console.log("JSON parse error:", err.message);
      }
    }

    
    return JSON.stringify({
      category: detectCategory(title, description),
      priority: detectPriority(description),
      summary: getSummary(description),
    });

  } catch (error) {
    console.error(
      "Gemini Error:",
      error.response?.data || error.message
    );

    
    return JSON.stringify({
      category: detectCategory(title, description),
      priority: detectPriority(description),
      summary: getSummary(description),
    });
  }
};


const detectCategory = (title, description) => {
  const text = (title + " " + description).toLowerCase();

  if (text.includes("crash") || text.includes("error") || text.includes("fail")) {
    return "Bug";
  }
  if (text.includes("add") || text.includes("feature") || text.includes("allow")) {
    return "Feature Request";
  }
  return "Improvement";
};


const detectPriority = (description) => {
  const text = description.toLowerCase();

  if (text.includes("all users") || text.includes("critical") || text.includes("blocking")) {
    return "High";
  }
  if (text.length > 80) {
    return "Medium";
  }
  return "Low";
};


const getSummary = (description) => {
  return description.includes(".")
    ? description.split(".")[0] + "."
    : description;
};

module.exports = { analyzeFeedback };