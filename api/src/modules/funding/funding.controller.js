import { stripe } from "../../config/stripe.js";
import {
    createFundingSession,
    saveFunding,
    getFundingData,
} from "./funding.service.js";


// Create funding checkout session
export const createFundingCheckout = async (req, res) => {
    try {
        const { amount } = req.body;

        if (!Number.isInteger(amount) || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid funding amount.",
            });
        }

        if (amount < 100) {
            return res.status(400).json({
                success: false,
                message: "Minimum funding amount is ৳100.",
            });
        }

        const session = await createFundingSession(req.user, amount);

        return res.status(200).json({
            success: true,
            message: "Checkout session created successfully.",
            url: session.url,
        });
    } catch (error) {
        console.error("Create funding checkout error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to start payment right now. Please try again.",
        });
    }
};

// Handle Stripe webhook
export const handleFundingWebhook = async (req, res) => {
    const signature = req.headers["stripe-signature"];

    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (error) {
        console.error("Webhook signature error:", error.message);

        return res.status(400).send(`Webhook Error: ${error.message}`);
    }

    if (event.type === "checkout.session.completed") {
        const session = event.data.object;

        if (session.payment_status === "paid") {
            await saveFunding(session);

            console.log("Funding saved successfully:", session.id);
        }
    }

    return res.status(200).json({ received: true });
};
// Get all funding records and personal funding history
export const getFundingDataController = async (req, res) => {
    try {
        const data = await getFundingData(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Funding data retrieved successfully.",
            data,
        });
    } catch (error) {
        console.error("Get funding data error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve funding data.",
        });
    }
};
