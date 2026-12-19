import express from "express";
import { verifyJWT, allowRoles } from "../../middleware/auth.middleware.js";
import { createFundingCheckout } from "./funding.controller.js";

const router = express.Router();

// Create funding checkout session
router.post(
  "/create-checkout-session",
  verifyJWT,
  allowRoles("DONOR", "VOLUNTEER", "ADMIN"),
  createFundingCheckout
);

export default router;