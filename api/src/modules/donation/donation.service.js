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
// Get logged-in donor's donation requests
export const getMyDonations = async (requesterId) => {
  const requests = await db
    .collection("donationRequests")
    .find({ requesterId })
    .sort({ createdAt: -1 })
    .toArray();

  return requests;
};