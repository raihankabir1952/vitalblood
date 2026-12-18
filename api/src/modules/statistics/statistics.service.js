import { db } from "../../config/db.js";

// Get homepage statistics
export const getStatistics = async () => {
  const [
    registeredDonors,
    successfulDonations,
    totalRequests,
  ] = await Promise.all([
    db.collection("user").countDocuments({
      role: "DONOR",
      status: "ACTIVE",
    }),

    db.collection("donationRequests").countDocuments({
      status: "DONE",
    }),

    db.collection("donationRequests").countDocuments(),
  ]);

  return {
    registeredDonors,
    successfulDonations,
    totalRequests,
    livesImpacted: successfulDonations,
  };
};