import express from "express";

import { verifyAuth } from "../../middleware/auth.middleware.js";
import { createToken } from "./auth.controller.js";

const router = express.Router();

// Generate JWT
router.post("/token", verifyAuth, createToken);

export default router;