import { generateToken } from "../../lib/jwt.js";

// Generate JWT
export const createToken = (req, res) => {
  try {
    const token = generateToken(req.user);

    return res.status(200).json({
      success: true,
      message: "Token generated successfully.",
      token,
    });
  } catch (error) {
    console.error("JWT generation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate token.",
    });
  }
};