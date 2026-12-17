
import express from "express";

import { verifyJWT } from "../../middleware/auth.middleware.js";

import {
  getProfile,
  updateProfile,
} from "./user.controller.js";

const router = express.Router();

// Get user profile
router.get("/profile", verifyJWT, getProfile);

// Update user profile
router.patch("/profile", verifyJWT, updateProfile);

export default router;
