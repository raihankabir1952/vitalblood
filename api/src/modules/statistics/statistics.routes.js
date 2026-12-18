import express from "express";
import { getStatisticsData } from "./statistics.controller.js";

const router = express.Router();

// Get public homepage statistics
router.get("/", getStatisticsData);

export default router;