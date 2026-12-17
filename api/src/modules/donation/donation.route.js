
import express from "express";

import {
  verifyJWT,
  allowRoles,
} from "../../middleware/auth.middleware.js";

import { createDonationRequest, getMyDonationRequests, deleteDonationRequest } from "./donation.controller.js";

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

export default router;
