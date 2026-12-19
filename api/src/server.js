
import express from "express";
import cors from "cors";
import "dotenv/config";

import { connectDB } from "./config/db.js";
import { auth } from "./lib/auth.js";
import { toNodeHandler } from "better-auth/node";

import { verifyAuth, verifyJWT } from "./middleware/auth.middleware.js";
import aiRoutes from "./modules/ai/ai.route.js";

// Routes
import uploadRoutes from "./routes/upload.routes.js";
import authRoutes from "./modules/auth/auth.route.js";
import userRoutes from "./modules/user/user.route.js";
import donationRoutes from "./modules/donation/donation.route.js";
import statisticsRoutes from "./modules/statistics/statistics.routes.js";
import fundingRoutes from "./modules/funding/funding.route.js";

// Express app
const app = express();

// CORS configuration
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

// Stripe webhook must receive raw body before express.json()
app.use(
  "/api/funding/webhook",
  express.raw({ type: "application/json" })
);

// Body parser
app.use(express.json());

// API Routes
app.use("/api/upload", uploadRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/funding", fundingRoutes);
app.use("/api/ai", aiRoutes);

// Public statistics route
app.use("/api/statistics", statisticsRoutes);

// Better Auth handler
app.all("/api/auth/{*any}", toNodeHandler(auth));

// Test route
app.get("/", (req, res) => {
  res.send("VitalBlood API is running!");
});

// Protected test routes
app.get("/api/test", verifyAuth, (req, res) => {
  res.json({
    success: true,
    message: "Authentication successful!",
    user: req.user,
  });
});

app.get("/api/jwt-test", verifyJWT, (req, res) => {
  res.json({
    success: true,
    message: "JWT authentication successful!",
    user: req.user,
  });
});

// Start server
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
