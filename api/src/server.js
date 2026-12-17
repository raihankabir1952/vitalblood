
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { connectDB } from "./config/db.js";
import { auth } from "./lib/auth.js";
import { toNodeHandler } from "better-auth/node";
import uploadRoutes from "./routes/upload.routes.js";
import { verifyAuth } from "./middlewares/auth.middleware.js";

// Environment variables
dotenv.config();

// Express app
const app = express();

// CORS middleware
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);
app.use('/api/upload', uploadRoutes);

// Better Auth handler
app.all("/api/auth/{*any}", toNodeHandler(auth));

// Body parser
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("VitalBlood API is running!");
});

//protected test route
app.get('/api/test', verifyAuth, (req,res) =>{
  res.json({
    success: true,
    message: "Authentication successful!",
    user: req.user,
  })
})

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
