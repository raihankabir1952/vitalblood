// import { stripe } from "../../config/stripe.js";
// import { db } from "../../config/db.js";

// // Create Stripe Checkout Session
// export const createFundingSession = async (user, amount) => {
//   const session = await stripe.checkout.sessions.create({
//     // payment_method_types: ["card"],

//     mode: "payment",

//     customer_email: user.email,

//     line_items: [
//       {
//         price_data: {
//           currency: "bdt",
//           product_data: {
//             name: "VitalBlood Organization Funding",
//           },
//           unit_amount: amount * 100,
//         },
//         quantity: 1,
//       },
//     ],

//     metadata: {
//       userId: user.id,
//       userName: user.name,
//       userEmail: user.email,
//       amount: String(amount)
//     },

//     success_url: `${process.env.FRONTEND_URL}/funding/success?session_id={CHECKOUT_SESSION_ID}`,

//     cancel_url: `${process.env.FRONTEND_URL}/funding/cancel`,
//   });

//   return session;
// };
// // Save successful funding payment
// export const saveFunding = async (session) => {
//   const funding = {
//     stripeSessionId: session.id,
//     paymentIntentId: session.payment_intent,
//     userId: session.metadata.userId,
//     userName: session.metadata.userName,
//     userEmail: session.metadata.userEmail,
//     amount: Number(session.metadata.amount),
//     currency: "BDT",
//     paymentStatus: "SUCCESS",
//     createdAt: new Date(),
//   };

//   await db.collection("fundings").updateOne(
//     { stripeSessionId: session.id },
//     { $setOnInsert: funding },
//     { upsert: true }
//   );
// };
// // Get all funding records and logged-in user's history
// export const getFundingData = async (userId) => {
//   const allFundings = await db
//     .collection("fundings")
//     .find({ paymentStatus: "SUCCESS" })
//     .sort({ createdAt: -1 })
//     .toArray();

//   const myFundings = allFundings.filter(
//     (funding) => funding.userId === userId
//   );

//   const totalFunds = allFundings.reduce(
//     (total, funding) => total + funding.amount,
//     0
//   );

//   const myTotalFunds = myFundings.reduce(
//     (total, funding) => total + funding.amount,
//     0
//   );

//   return {
//     allFundings,
//     myFundings,
//     totalFunds,
//     myTotalFunds,
//   };
// };

//new code for deployment

import { ObjectId } from "mongodb";
import { stripe } from "../../config/stripe.js";
import { db } from "../../config/db.js";

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

// Safely convert a stored user reference to a 24-character hex ID.
const normalizeUserId = (userId) => {
  if (!userId) return null;

  let id = userId;

  if (userId instanceof ObjectId) {
    id = userId.toHexString();
  } else if (
    typeof userId === "object" &&
    typeof userId.toHexString === "function"
  ) {
    try {
      id = userId.toHexString();
    } catch {
      return null;
    }
  }

  if (typeof id !== "string") return null;

  const normalizedId = id.trim().toLowerCase();

  return OBJECT_ID_PATTERN.test(normalizedId) ? normalizedId : null;
};

// Frontend URL based on environment
const FRONTEND_URL =
  process.env.NODE_ENV === "production"
    ? "https://vitalblood-8ojh.vercel.app"
    : "http://localhost:3000";

// Create Stripe Checkout Session
export const createFundingSession = async (user, amount) => {
  const session = await stripe.checkout.sessions.create({
    // payment_method_types: ["card"],

    mode: "payment",

    customer_email: user.email,

    line_items: [
      {
        price_data: {
          currency: "bdt",
          product_data: {
            name: "VitalBlood Organization Funding",
          },
          unit_amount: amount * 100,
        },
        quantity: 1,
      },
    ],

    metadata: {
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      amount: String(amount),
    },

    success_url: `${FRONTEND_URL}/funding/success?session_id={CHECKOUT_SESSION_ID}`,

    cancel_url: `${FRONTEND_URL}/funding/cancel`,
  });

  return session;
};

// Save successful funding payment
export const saveFunding = async (session) => {
  const funding = {
    stripeSessionId: session.id,
    paymentIntentId: session.payment_intent,
    userId: session.metadata.userId,
    userName: session.metadata.userName,
    userEmail: session.metadata.userEmail,
    amount: Number(session.metadata.amount),
    currency: "BDT",
    paymentStatus: "SUCCESS",
    createdAt: new Date(),
  };

  await db.collection("fundings").updateOne(
    { stripeSessionId: session.id },
    { $setOnInsert: funding },
    { upsert: true }
  );
};

// Get all funding records and logged-in user's history
export const getFundingData = async (userId) => {
  const allFundings = await db
    .collection("fundings")
    .find({ paymentStatus: "SUCCESS" })
    .sort({ createdAt: -1 })
    .toArray();

  const userIds = [
    ...new Set(
      allFundings
        .map((funding) => normalizeUserId(funding.userId))
        .filter(Boolean)
    ),
  ];

  const users = userIds.length
    ? await db
        .collection("user")
        .find(
          { _id: { $in: userIds.map((id) => new ObjectId(id)) } },
          { projection: { name: 1, email: 1 } }
        )
        .toArray()
    : [];

  const userMap = new Map(
    users.map((user) => [
      user._id.toString().toLowerCase(),
      {
        name: user.name || null,
        email: user.email || null,
      },
    ])
  );

  const enrichedFundings = allFundings.map((funding) => {
    const normalizedUserId = normalizeUserId(funding.userId);
    const currentUser = normalizedUserId
      ? userMap.get(normalizedUserId) || null
      : null;

    return {
      ...funding,
      userName: currentUser?.name || funding.userName || null,
      userEmail: currentUser?.email || funding.userEmail || null,
    };
  });

  const normalizedCurrentUserId = normalizeUserId(userId);

  const myFundings = normalizedCurrentUserId
    ? enrichedFundings.filter(
        (funding) =>
          normalizeUserId(funding.userId) === normalizedCurrentUserId
      )
    : [];

  const totalFunds = enrichedFundings.reduce(
    (total, funding) => total + funding.amount,
    0
  );

  const myTotalFunds = myFundings.reduce(
    (total, funding) => total + funding.amount,
    0
  );

  return {
    allFundings: enrichedFundings,
    myFundings,
    totalFunds,
    myTotalFunds,
  };
};
