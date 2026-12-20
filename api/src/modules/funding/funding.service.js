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

import { stripe } from "../../config/stripe.js";
import { db } from "../../config/db.js";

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

  const myFundings = allFundings.filter(
    (funding) => funding.userId === userId
  );

  const totalFunds = allFundings.reduce(
    (total, funding) => total + funding.amount,
    0
  );

  const myTotalFunds = myFundings.reduce(
    (total, funding) => total + funding.amount,
    0
  );

  return {
    allFundings,
    myFundings,
    totalFunds,
    myTotalFunds,
  };
};
