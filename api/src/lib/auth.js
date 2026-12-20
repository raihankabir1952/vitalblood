
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

import { client, db } from "../config/db.js";

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  // advanced: {
  //   defaultCookieAttributes: {
  //     sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  //     secure: process.env.NODE_ENV === "production",
  //   },
  // },

  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: (
    process.env.TRUSTED_ORIGINS ||
    process.env.FRONTEND_URL ||
    "http://localhost:3000"
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),

  user: {
    additionalFields: {
      bloodGroup: {
        type: "string",
        required: true,
      },
      district: {
        type: "string",
        required: true,
      },
      upazila: {
        type: "string",
        required: true,
      },
      role: {
        type: "string",
        required: false,
        defaultValue: "DONOR",
        input: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "ACTIVE",
        input: false,
      }
    },
  },
  emailAndPassword: {
    enabled: true,
  },
});
