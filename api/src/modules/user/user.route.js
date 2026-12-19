
import express from "express";

import { verifyJWT, allowRoles } from "../../middleware/auth.middleware.js";

import {
  getProfile,
  updateProfile,
  getAllUsersData,
} from "./user.controller.js";

const router = express.Router();

// Get user profile
router.get("/profile", verifyJWT, getProfile);
// Get all users (Admin only)
router.get(
  "/all-users",
  verifyJWT,
  allowRoles("ADMIN"),
  getAllUsersData
);
// Update user profile
router.patch("/profile", verifyJWT, updateProfile);

export default router;
