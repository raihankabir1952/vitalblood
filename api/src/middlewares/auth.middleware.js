
import { auth } from "../lib/auth.js";

// Check logged-in user
export const verifyAuth = async (req, res, next) => {
  try {
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login first.",
      });
    }

    req.user = session.user;

    next();
  } catch (error) {
    console.error("Authentication error:", error);

    return res.status(500).json({
      success: false,
      message: "Authentication failed.",
    });
  }
};
// Check active user
export const verifyActive = (req, res, next) => {
  if (req.user.status !== "ACTIVE") {
    return res.status(403).json({
      success: false,
      message: "Your account is blocked.",
    });
  }

  next();
};
// Check user role
export const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
    }

    next();
  };
};
