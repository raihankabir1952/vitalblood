import { stripe } from "../../config/stripe.js";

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
      useEmail: user.email,
      amount: String(amount)
    },

    success_url: `${process.env.FRONTEND_URL}/funding/success?session_id={CHECKOUT_SESSION_ID}`,

    cancel_url: `${process.env.FRONTEND_URL}/funding`,
  });

  return session;
};