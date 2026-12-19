import express from "express";
import { verifyJWT, allowRoles } from "../../middleware/auth.middleware.js";
import { createFundingCheckout,
        handleFundingWebhook,
 } from "./funding.controller.js";

const router = express.Router();

// Create funding checkout session
router.post(
  "/create-checkout-session",
  verifyJWT,
  allowRoles("DONOR", "VOLUNTEER", "ADMIN"),
  createFundingCheckout
);

// Handle Stripe webhook
router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  handleFundingWebhook
);

export default router;