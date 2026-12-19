import express from "express";
import {
  verifyJWT,
  allowRoles,
  restrictBlockedUser,
} from "../../middleware/auth.middleware.js";
import { createFundingCheckout,
        handleFundingWebhook,
        getFundingDataController
 } from "./funding.controller.js";

const router = express.Router();

// Create funding checkout session
router.post(
  "/create-checkout-session",
  verifyJWT,
  allowRoles("DONOR", "VOLUNTEER", "ADMIN"),
  restrictBlockedUser,
  createFundingCheckout
);

// Get all funding records and personal history
router.get(
  "/",
  verifyJWT,
  allowRoles("DONOR", "VOLUNTEER", "ADMIN"),
  getFundingDataController
);

// Handle Stripe webhook
router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  handleFundingWebhook
);

export default router;