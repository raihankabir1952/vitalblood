import { createFundingSession } from "./funding.service.js";

// Create funding checkout session
export const createFundingCheckout = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!Number.isInteger(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid funding amount.",
      });
    }

    const session = await createFundingSession(req.user, amount);

    return res.status(200).json({
      success: true,
      message: "Checkout session created successfully.",
      url: session.url,
    });
  } catch (error) {
    console.error("Create funding checkout error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create checkout session.",
    });
  }
};