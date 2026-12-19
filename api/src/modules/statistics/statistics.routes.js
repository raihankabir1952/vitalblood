import express from "express";
import {
  getStatisticsData,
  getDashboardStatisticsData,
} from "./statistics.controller.js";
import {
  verifyJWT,
  allowRoles,
} from "../../middleware/auth.middleware.js";

const router = express.Router();

// Get public homepage statistics
router.get("/", getStatisticsData);

// Get protected dashboard analytics for Admin and Volunteer
router.get(
  "/dashboard",
  verifyJWT,
  allowRoles("ADMIN", "VOLUNTEER"),
  getDashboardStatisticsData
);

export default router;