import express from "express";

import { verifyAuth } from "../../middleware/auth.middleware.js";

import {
  getProfile,
  updateProfile,
} from "./user.controller.js";

const router = express.Router();

// Get user profile
router.get("/profile", verifyAuth, getProfile);

// Update user profile
router.patch("/profile", verifyAuth, updateProfile);

export default router;