
import {
  getUserProfile,
  updateUserProfile,
  getAllUsers,
  updateUserStatus,
  getPublicDonors,
} from "./user.service.js";

const VALID_BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

// Get user profile
export const getProfile = async (req, res) => {
  try {
    const user = await getUserProfile(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully.",
      user,
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile.",
    });
  }
};

// Update user profile
export const updateProfile = async (req, res) => {
  try {
    const { name, image, bloodGroup, district, upazila } = req.body;

    // Validate required fields
    if (
      !name?.trim() ||
      !bloodGroup ||
      !district?.trim() ||
      !upazila?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, blood group, district and upazila are required.",
      });
    }

    // Validate blood group
    if (!VALID_BLOOD_GROUPS.includes(bloodGroup)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group.",
      });
    }

    // Validate image URL if provided
    if (image) {
      try {
        new URL(image);
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid image URL.",
        });
      }
    }

    const result = await updateUserProfile(req.user.id, {
      name: name.trim(),
      image: image || "",
      bloodGroup,
      district: district.trim(),
      upazila: upazila.trim(),
    });

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update profile.",
    });
  }
};
// Get public active donors
export const getDonorsData = async (req, res) => {
  try {
    const name =
      typeof req.query.name === "string" ? req.query.name.trim() : "";
    const bloodGroup =
      typeof req.query.bloodGroup === "string"
        ? req.query.bloodGroup.trim().toUpperCase()
        : "";
    const district =
      typeof req.query.district === "string"
        ? req.query.district.trim()
        : "";
    const upazila =
      typeof req.query.upazila === "string"
        ? req.query.upazila.trim()
        : "";

    const page =
      req.query.page === undefined ? 1 : Number(req.query.page);
    const limit =
      req.query.limit === undefined ? 12 : Number(req.query.limit);

    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({
        success: false,
        message: "Page must be a positive integer.",
      });
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      return res.status(400).json({
        success: false,
        message: "Limit must be an integer between 1 and 50.",
      });
    }

    if (bloodGroup && !VALID_BLOOD_GROUPS.includes(bloodGroup)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group.",
      });
    }

    const result = await getPublicDonors({
      name,
      bloodGroup,
      district,
      upazila,
      page,
      limit,
    });

    return res.status(200).json({
      success: true,
      message: "Donors fetched successfully.",
      donors: result.donors,
      pagination: {
        page,
        limit,
        total: result.total,
        totalPages: Math.ceil(result.total / limit),
      },
    });
  } catch (error) {
    console.error("Get donors error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch donors.",
    });
  }
};

// Get all users for admin
export const getAllUsersData = async (req, res) => {
  try {
    const page =
      req.query.page === undefined ? 1 : Number(req.query.page);
    const limit =
      req.query.limit === undefined ? 10 : Number(req.query.limit);
    const status =
      typeof req.query.status === "string"
        ? req.query.status.trim().toUpperCase()
        : "";
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({
        success: false,
        message: "Page must be a positive integer.",
      });
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      return res.status(400).json({
        success: false,
        message: "Limit must be an integer between 1 and 50.",
      });
    }

    if (status && !["ACTIVE", "BLOCKED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be ACTIVE or BLOCKED.",
      });
    }

    if (search.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Search query must be 100 characters or fewer.",
      });
    }

    const { users, total } = await getAllUsers({
      page,
      limit,
      status,
      search,
    });

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully.",
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get all users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users.",
    });
  }
};

// Update user status (Admin only)
export const updateUserStatusData = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const validStatuses = ["ACTIVE", "BLOCKED"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user status.",
      });
    }

    // Prevent an admin from blocking their own account
    if (
      status === "BLOCKED" &&
      id.toLowerCase() === String(req.user.id).toLowerCase()
    ) {
      return res.status(400).json({
        success: false,
        message: "You cannot block your own account.",
      });
    }

    const result = await updateUserStatus(id, status);

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        status === "BLOCKED"
          ? "User blocked successfully."
          : "User unblocked successfully.",
      user: {
        id,
        status,
      },
    });
  } catch (error) {
    console.error("Update user status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user status.",
    });
  }
};
