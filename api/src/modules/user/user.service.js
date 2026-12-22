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
// Escape user input before using it inside a MongoDB regex
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Get paginated users for admin with optional status and search filters
export const getAllUsers = async ({
  page = 1,
  limit = 10,
  status = "",
  search = "",
} = {}) => {
  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (search) {
    const searchRegex = {
      $regex: escapeRegex(search),
      $options: "i",
    };

    filter.$or = [{ name: searchRegex }, { email: searchRegex }];
  }

  const usersCollection = db.collection("user");

  const [total, users] = await Promise.all([
    usersCollection.countDocuments(filter),
    usersCollection
      .find(filter, {
        projection: {
          name: 1,
          email: 1,
          image: 1,
          role: 1,
          status: 1,
        },
      })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
  ]);

  return { users, total };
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

// Get public active donors with optional filters and pagination
export const getPublicDonors = async ({
  name,
  bloodGroup,
  district,
  upazila,
  page,
  limit,
}) => {
  const filter = {
    role: "DONOR",
    status: "ACTIVE",
  };

  if (name) {
    filter.name = { $regex: escapeRegex(name), $options: "i" };
  }

  if (bloodGroup) {
    filter.bloodGroup = bloodGroup;
  }

  if (district) {
    filter.district = {
      $regex: `^${escapeRegex(district)}$`,
      $options: "i",
    };
  }

  if (upazila) {
    filter.upazila = {
      $regex: `^${escapeRegex(upazila)}$`,
      $options: "i",
    };
  }

  const users = db.collection("user");

  const [total, donors] = await Promise.all([
    users.countDocuments(filter),
    users
      .find(filter, {
        projection: {
          name: 1,
          image: 1,
          bloodGroup: 1,
          district: 1,
          upazila: 1,
        },
      })
      .sort({ name: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
  ]);

  return {
    total,
    donors: donors.map((donor) => ({
      name: donor.name || null,
      image: donor.image || null,
      bloodGroup: donor.bloodGroup || null,
      district: donor.district || null,
      upazila: donor.upazila || null,
    })),
  };
};
