import { getStatistics } from "./statistics.service.js";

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