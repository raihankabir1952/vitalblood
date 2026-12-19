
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

const DONATION_STATUSES = ["PENDING", "INPROGRESS", "DONE", "CANCELED"];
const USER_ROLES = ["DONOR", "VOLUNTEER", "ADMIN"];

// Build the last 12 month buckets (including the current month)
const getLastTwelveMonths = () => {
  const now = new Date();
  const months = [];

  for (let offset = 11; offset >= 0; offset -= 1) {
    const date = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1)
    );

    months.push({
      month: `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`,
      label: date.toLocaleString("en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }),
      startDate: date,
    });
  }

  return months;
};

// Count donation requests for each status
const getDonationStatusCounts = async () => {
  const rows = await db
    .collection("donationRequests")
    .aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ])
    .toArray();

  const countsByStatus = new Map(rows.map((row) => [row._id, row.count]));

  return DONATION_STATUSES.map((status) => ({
    status,
    count: countsByStatus.get(status) || 0,
  }));
};

// Count users for each role
const getUserRoleCounts = async () => {
  const rows = await db
    .collection("user")
    .aggregate([
      {
        $group: {
          _id: { $ifNull: ["$role", "DONOR"] },
          count: { $sum: 1 },
        },
      },
    ])
    .toArray();

  const countsByRole = new Map(rows.map((row) => [row._id, row.count]));

  return USER_ROLES.map((role) => ({
    role,
    count: countsByRole.get(role) || 0,
  }));
};

// Group monthly donation requests and completed donations by createdAt
const getMonthlyDonationRows = async (startDate) => {
  return db
    .collection("donationRequests")
    .aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m", date: "$createdAt" },
          },
          requests: { $sum: 1 },
          completed: {
            $sum: {
              $cond: [{ $eq: ["$status", "DONE"] }, 1, 0],
            },
          },
        },
      },
    ])
    .toArray();
};

// Group monthly successful funding amounts by createdAt
const getMonthlyFundingRows = async (startDate) => {
  return db
    .collection("fundings")
    .aggregate([
      {
        $match: {
          paymentStatus: "SUCCESS",
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m", date: "$createdAt" },
          },
          amount: { $sum: "$amount" },
        },
      },
    ])
    .toArray();
};

// Get dashboard statistics and chart data
export const getDashboardStatistics = async () => {
  const months = getLastTwelveMonths();
  const startDate = months[0].startDate;

  const [
    statistics,
    donationStatus,
    userRoles,
    monthlyDonationRows,
    monthlyFundingRows,
  ] = await Promise.all([
    getStatistics(),
    getDonationStatusCounts(),
    getUserRoleCounts(),
    getMonthlyDonationRows(startDate),
    getMonthlyFundingRows(startDate),
  ]);

  const donationsByMonth = new Map(
    monthlyDonationRows.map((row) => [row._id, row])
  );
  const fundingByMonth = new Map(
    monthlyFundingRows.map((row) => [row._id, row])
  );

  const monthlyDonations = months.map(({ month, label }) => ({
    month,
    label,
    requests: donationsByMonth.get(month)?.requests || 0,
    completed: donationsByMonth.get(month)?.completed || 0,
  }));

  const monthlyFunding = months.map(({ month, label }) => ({
    month,
    label,
    amount: fundingByMonth.get(month)?.amount || 0,
  }));

  return {
    statistics,
    charts: {
      donationStatus,
      userRoles,
      monthlyDonations,
      monthlyFunding,
    },
  };
};
