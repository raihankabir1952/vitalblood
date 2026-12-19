import { getAIResponse } from "./ai.service.js";

export const chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a message.",
      });
    }

    const reply = await getAIResponse(message.trim());

    return res.status(200).json({
      success: true,
      message: "AI response generated successfully.",
      reply,
    });
  } catch (error) {
    console.error("AI Chat Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to generate AI response. Please try again.",
    });
  }
};