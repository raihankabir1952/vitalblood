import {
  getStatistics,
  getDashboardStatistics,
} from "./statistics.service.js";

// Get homepage statistics
export const getStatisticsData = async (req, res) => {
  try {
    const statistics = await getStatistics();

    return res.status(200).json({
      success: true,
      message: "Statistics fetched successfully.",
      statistics,
    });
  } catch (error) {
    console.error("Get statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch statistics.",
    });
  }
};

// Get dashboard statistics and analytics charts
export const getDashboardStatisticsData = async (req, res) => {
  try {
    const { statistics, charts } = await getDashboardStatistics();

    return res.status(200).json({
      success: true,
      message: "Dashboard analytics fetched successfully.",
      statistics,
      charts,
    });
  } catch (error) {
    console.error("Get dashboard analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard analytics.",
    });
  }
};