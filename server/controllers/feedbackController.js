const Feedback = require("../models/Feedback");
const { analyzeFeedback } = require("../services/geminiService");

// Create Feedback
const createFeedback = async (req, res) => {
  // 🔹 Debug logs to see if request hits backend
  console.log("POST /api/feedback HIT");
  console.log("Request Body:", req.body);

  try {
    const { title, description, category } = req.body;

    // 🔹 Call AI service
    const aiResponse = await analyzeFeedback(title, description);
    console.log("AI RESPONSE:", aiResponse); // Debug AI output

    let aiCategory = "";
    let priority = "";
    let summary = "";

    if (aiResponse) {
      try {
        const parsed = JSON.parse(aiResponse);
        aiCategory = parsed.category;
        priority = parsed.priority;
        summary = parsed.summary;
      } catch (err) {
        console.log("AI parsing failed:", err.message);
      }
    }

    // 🔹 Save feedback to MongoDB
    const feedback = new Feedback({
      title,
      description,
      category,
      aiCategory,
      priority,
      summary,
    });

    await feedback.save();

    res.status(201).json(feedback);
  } catch (error) {
    console.error("CREATE FEEDBACK ERROR:", error.message);
    res.status(500).json({ message: error.message });
  }
};

// Get All Feedback
const getAllFeedback = async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (error) {
    console.error("GET ALL FEEDBACK ERROR:", error.message);
    res.status(500).json({ message: error.message });
  }
};

// Get Single Feedback
const getFeedbackById = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json(feedback);
  } catch (error) {
    console.error("GET FEEDBACK BY ID ERROR:", error.message);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createFeedback,
  getAllFeedback,
  getFeedbackById,
};