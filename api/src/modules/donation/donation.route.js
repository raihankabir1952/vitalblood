
import express from "express";

import {
  verifyJWT,
  allowRoles,
} from "../../middleware/auth.middleware.js";

import { createDonationRequest } from "./donation.controller.js";

const router = express.Router();

// Create donation request (Logged-in donor only)
router.post("/", verifyJWT, allowRoles("DONOR"), createDonationRequest);

export default router;
