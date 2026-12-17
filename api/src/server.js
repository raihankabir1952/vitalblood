
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { connectDB } from "./config/db.js";
import { auth } from "./lib/auth.js";
import { toNodeHandler } from "better-auth/node";

import uploadRoutes from "./routes/upload.routes.js";
import authRoutes from "./modules/auth/auth.route.js";
import userRoutes from "./modules/user/user.route.js";
import donationRoutes from "./modules/donation/donation.route.js";

import {
  verifyAuth,
  verifyJWT,
} from "./middleware/auth.middleware.js";

// Environment variables
dotenv.config();

// Express app
const app = express();

// CORS middleware
const allowedOrigins = (
  process.env.FRONTEND_URL || "http://localhost:3000"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`Origin not allowed by CORS: ${origin}`));
    },
    credentials: true,
  })
);

// Body parser
app.use(express.json());

// Upload routes
app.use("/api/upload", uploadRoutes);

// Auth routes
app.use("/api/auth", authRoutes);

// User routes
app.use("/api/users", userRoutes);

// Better Auth handler
app.all("/api/auth/{*any}", toNodeHandler(auth));

// Test route
app.get("/", (req, res) => {
  res.send("VitalBlood API is running!");
});

// Protected test route
app.get("/api/test", verifyAuth, (req, res) => {
  res.json({
    success: true,
    message: "Authentication successful!",
    user: req.user,
  });
});

// Protected JWT test route
app.get("/api/jwt-test", verifyJWT, (req, res) => {
  res.json({
    success: true,
    message: "JWT authentication successful!",
    user: req.user,
  });
});

// Donation routes
app.use("/api/donations", donationRoutes);
// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`VitalBlood API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
