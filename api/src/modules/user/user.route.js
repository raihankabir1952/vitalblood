
import express from "express";

import {
  verifyJWT,
  allowRoles,
  restrictBlockedUser,
} from "../../middleware/auth.middleware.js";

import {
  getProfile,
  updateProfile,
  getAllUsersData,
  updateUserStatusData,
  getDonorsData,
} from "./user.controller.js";

const router = express.Router();

// Get user profile
router.get("/profile", verifyJWT, getProfile);
// Get public active donors
router.get("/donors", getDonorsData);
// Get all users (Admin only)
router.get(
  "/all-users",
  verifyJWT,
  allowRoles("ADMIN"),
  getAllUsersData
);
// Update user profile
router.patch("/profile", verifyJWT, restrictBlockedUser, updateProfile);
// Update user status (Admin only)
router.patch(
  "/:id/status",
  verifyJWT,
  allowRoles("ADMIN"),
  restrictBlockedUser,
  updateUserStatusData
);

export default router;
