
import { auth } from "../lib/auth.js";
import { verifyToken } from "../lib/jwt.js";
import { ObjectId } from "mongodb";
import { db } from "../config/db.js";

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

// Verify JWT Token
export const verifyJWT = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Token is missing.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = verifyToken(token);

    // Find current user from database
    const user = await db.collection("user").findOne(
      { _id: new ObjectId(decoded.id) },
      {
        projection: {
          name: 1,
          email: 1,
          role: 1,
          status: 1,
        },
      }
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "Your account is blocked.",
      });
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    };

    next();
  } catch (error) {
    console.error("JWT authentication error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};
