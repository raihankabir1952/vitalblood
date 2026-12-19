
import {
  getUserProfile,
  updateUserProfile,
  getAllUsers,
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
// Get all users for admin
export const getAllUsersData = async (req, res) => {
  try {
    const users = await getAllUsers();

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully.",
      users,
    });
  } catch (error) {
    console.error("Get all users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users.",
    });
  }
};
