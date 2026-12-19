
import { db } from "../../config/db.js";

// Get homepage statistics
export const getStatistics = async () => {
  const [
    totalUsers,
    successfulDonations,
    totalRequests,
    totalFunds,
  ] = await Promise.all([
    db.collection("user").countDocuments({
      status: "ACTIVE",
    }),

    db.collection("donationRequests").countDocuments({
      status: "DONE",
    }),

    db.collection("donationRequests").countDocuments(),

    db.collection("fundings")
      .aggregate([
        {
          $match: {
            paymentStatus: "SUCCESS",
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$amount" },
          },
        },
      ])
      .toArray(),
  ]);

  const totalFundingAmount = totalFunds[0]?.total || 0;

  return {
    totalUsers,
    successfulDonations,
    totalRequests,
    livesImpacted: successfulDonations,
    totalFunds: totalFundingAmount,
  };
};
