
import express from "express";

import {
  verifyJWT,
  allowRoles,
  restrictBlockedUser,
} from "../../middleware/auth.middleware.js";

import { 
  createDonationRequest, 
  getMyDonationRequests, 
  deleteDonationRequest, 
  getDonationRequestById, 
  updateDonationRequest,
  getAllDonationRequests,
  updateDonationRequestStatus,
  getDonationRequestByIdForStaff,
  updateDonationRequestByAdmin,
  deleteDonationRequestByAdmin,
  updateMyDonationRequestStatus,
  acceptDonationRequestByDonor,
  getPublicDonationRequests,
 } from "./donation.controller.js";

const router = express.Router();
// Public pending donation requests
router.get("/public-requests", getPublicDonationRequests);
//my donation request
router.get(
  "/my-requests",
  verifyJWT,
  allowRoles("DONOR"),
  getMyDonationRequests
);
// Get all donation requests (Admin and Volunteer)
router.get(
  "/all-requests",
  verifyJWT,
  allowRoles("ADMIN", "VOLUNTEER"),
  getAllDonationRequests
);
// Get single donation request (Admin and Volunteer)
router.get(
  "/all-requests/:id",
  verifyJWT,
  allowRoles("ADMIN", "VOLUNTEER"),
  getDonationRequestByIdForStaff
);
// Update own donation request status (Donor only)
router.patch(
  "/my-requests/:id/status",
  verifyJWT,
  allowRoles("DONOR"),
  restrictBlockedUser,
  updateMyDonationRequestStatus
);
// Accept a donation request (Donor only)
router.patch(
  "/:id/accept",
  verifyJWT,
  allowRoles("DONOR", "VOLUNTEER", "ADMIN"),
  restrictBlockedUser,
  acceptDonationRequestByDonor
);
// Update donation request status (Admin and Volunteer)
router.patch(
  "/:id/status",
  verifyJWT,
  allowRoles("ADMIN", "VOLUNTEER"),
  restrictBlockedUser,
  updateDonationRequestStatus
);
// Create donation request (Logged-in donor only)
router.post(
  "/",
  verifyJWT,
  allowRoles("DONOR"),
  restrictBlockedUser,
  createDonationRequest
);
// Delete donation request (Admin only)
router.delete(
  "/admin/:id",
  verifyJWT,
  allowRoles("ADMIN"),
  restrictBlockedUser,
  deleteDonationRequestByAdmin
);
// Delete own donation request
router.delete(
  "/:id",
  verifyJWT,
  allowRoles("DONOR"),
  restrictBlockedUser,
  deleteDonationRequest
);
// Get single donation request
router.get(
  "/:id",
  verifyJWT,
  allowRoles("DONOR"),
  getDonationRequestById
);
// Update donation request (Admin only)
router.put(
  "/admin/:id",
  verifyJWT,
  allowRoles("ADMIN"),
  restrictBlockedUser,
  updateDonationRequestByAdmin
);
// Update donation request
router.put(
  "/:id",
  verifyJWT,
  allowRoles("DONOR"),
  restrictBlockedUser,
  updateDonationRequest
);

export default router;
