
import express from "express";

import {
  verifyJWT,
  allowRoles,
} from "../../middleware/auth.middleware.js";

import { createDonationRequest, getMyDonationRequests, deleteDonationRequest, getDonationRequestById, updateDonationRequest } from "./donation.controller.js";

const router = express.Router();

//my donation request
router.get(
  "/my-requests",
  verifyJWT,
  allowRoles("DONOR"),
  getMyDonationRequests
);
// Create donation request (Logged-in donor only)
router.post("/", verifyJWT, allowRoles("DONOR"), createDonationRequest);
// Delete own donation request
router.delete(
  "/:id",
  verifyJWT,
  allowRoles("DONOR"),
  deleteDonationRequest
);
// Get single donation request
router.get(
  "/:id",
  verifyJWT,
  allowRoles("DONOR"),
  getDonationRequestById
);

// Update donation request
router.put(
  "/:id",
  verifyJWT,
  allowRoles("DONOR"),
  updateDonationRequest
);

export default router;
