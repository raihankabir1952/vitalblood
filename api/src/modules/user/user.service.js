import { ObjectId } from "mongodb";
import { db } from "../../config/db.js";

// Get user profile
export const getUserProfile = async (userId) => {
  const user = await db.collection("user").findOne(
    { _id: new ObjectId(userId) },
    {
      projection: {
        name: 1,
        email: 1,
        image: 1,
        bloodGroup: 1,
        district: 1,
        upazila: 1,
        role: 1,
        status: 1,
      },
    }
  );

  return user;
};
// Update user profile
export const updateUserProfile = async (userId, updateData) => {
  const updateFields = {
    name: updateData.name,
    bloodGroup: updateData.bloodGroup,
    district: updateData.district,
    upazila: updateData.upazila,
    updatedAt: new Date(),
  };

  // Update image only when a new image is provided
  if (updateData.image) {
    updateFields.image = updateData.image;
  }

  const result = await db.collection("user").updateOne(
    { _id: new ObjectId(userId) },
    {
      $set: updateFields,
    }
  );

  return result;
};
// Get all users for admin
export const getAllUsers = async () => {
  const users = await db
    .collection("user")
    .find(
      {},
      {
        projection: {
          name: 1,
          email: 1,
          image: 1,
          role: 1,
          status: 1,
        },
      }
    )
    .toArray();

  return users;
};

// Update user status (Admin only)
export const updateUserStatus = async (userId, status) => {
  const result = await db.collection("user").updateOne(
    { _id: new ObjectId(userId) },
    {
      $set: {
        status,
        updatedAt: new Date(),
      },
    }
  );

  return result;
};
