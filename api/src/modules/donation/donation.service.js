import { db } from "../../config/db.js";

// Create donation request
export const createDonation = async (donationData) => {
    const result = await db.collection("donationRequests").insertOne({
        ...donationData,
        status: "PENDING",
        createdAt: new Date(),
        updatedAt: new Date(),
    });

    return result;
};