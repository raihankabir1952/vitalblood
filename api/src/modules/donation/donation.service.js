import { db } from "../../config/db.js";
import { ObjectId } from "mongodb";

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

// Safely convert a stored user reference to a 24-character hex ID.
const normalizeUserId = (userId) => {
  if (!userId) return null;

  let id = userId;

  if (userId instanceof ObjectId) {
    id = userId.toHexString();
  } else if (
    typeof userId === "object" &&
    typeof userId.toHexString === "function"
  ) {
    try {
      id = userId.toHexString();
    } catch {
      return null;
    }
  }

  if (typeof id !== "string") return null;

  const normalizedId = id.trim().toLowerCase();

  return OBJECT_ID_PATTERN.test(normalizedId) ? normalizedId : null;
};

// Attach safe requester and donor details from the user collection.
// Stored snapshot fields remain as fallbacks when a user no longer exists.
const attachUserInfo = async (requests) => {
  if (!requests.length) return requests;

  const userIds = [
    ...new Set(
      requests
        .flatMap((request) => [
          normalizeUserId(request.requesterId),
          normalizeUserId(request.donorId),
        ])
        .filter(Boolean)
    ),
  ];

  const users = userIds.length
    ? await db
        .collection("user")
        .find(
          { _id: { $in: userIds.map((id) => new ObjectId(id)) } },
          {
            projection: {
              name: 1,
              email: 1,
              bloodGroup: 1,
              district: 1,
              upazila: 1,
            },
          }
        )
        .toArray()
    : [];

  const userMap = new Map(
    users.map((user) => [
      user._id.toString().toLowerCase(),
      {
        name: user.name || null,
        email: user.email || null,
        bloodGroup: user.bloodGroup || null,
        district: user.district || null,
        upazila: user.upazila || null,
      },
    ])
  );

  return requests.map((request) => {
    const requesterId = normalizeUserId(request.requesterId);
    const requester = requesterId
      ? userMap.get(requesterId) || null
      : null;

    const donorId = normalizeUserId(request.donorId);
    const donor = donorId ? userMap.get(donorId) || null : null;

    return {
      ...request,
      requesterName: requester?.name || request.requesterName || null,
      requesterEmail: requester?.email || request.requesterEmail || null,
      donor,
      donorName: donor?.name || request.donorName || null,
      donorEmail: donor?.email || request.donorEmail || null,
      donorBloodGroup: donor?.bloodGroup || null,
      donorDistrict: donor?.district || null,
      donorUpazila: donor?.upazila || null,
    };
  });
};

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

  return attachUserInfo(requests);
};
//Delete donor's own donation request
export const deleteMyDonation = async (requestId, requesterId) => {
  const result = await db.collection("donationRequests").deleteOne({
    _id: new ObjectId(requestId),
    requesterId,
  });

  return result;
};
// Get single donation request
export const getDonationById = async (requestId, requesterId) => {
  const request = await db.collection("donationRequests").findOne({
    _id: new ObjectId(requestId),
    requesterId,
  });

  if (!request) {
    return null;
  }

  const [requestWithDonor] = await attachUserInfo([request]);

  return requestWithDonor;
};
// Update donor's own donation request
export const updateMyDonation = async (
  requestId,
  requesterId,
  donationData
) => {
  const result = await db.collection("donationRequests").updateOne(
    {
      _id: new ObjectId(requestId),
      requesterId,
    },
    {
      $set: {
        ...donationData,
        updatedAt: new Date(),
      },
    }
  );

  return result;
};
// Get all donation requests
export const getAllDonations = async () => {
  const requests = await db
    .collection("donationRequests")
    .find()
    .sort({ createdAt: -1 })
    .toArray();

  return attachUserInfo(requests);
};
// Get public pending donation requests
export const getPublicDonations = async () => {
  const requests = await db
    .collection("donationRequests")
    .find({ status: "PENDING" })
    .sort({ createdAt: -1 })
    .toArray();

  return attachUserInfo(requests);
};
// Update donation request status
export const updateDonationStatus = async (requestId, status) => {
  const result = await db.collection("donationRequests").updateOne(
    {
      _id: new ObjectId(requestId),
    },
    {
      $set: {
        status,
        updatedAt: new Date(),
      },
    }
  );

  return result;
};
// Get single donation request (Admin and Volunteer)
export const getDonationByIdForStaff = async (requestId) => {
  const request = await db.collection("donationRequests").findOne({
    _id: new ObjectId(requestId),
  });

  if (!request) {
    return null;
  }

  const [requestWithDonor] = await attachUserInfo([request]);

  return requestWithDonor;
};
// Update donation request (Admin only)
export const updateDonationByAdmin = async (
  requestId,
  donationData
) => {
  const result = await db.collection("donationRequests").updateOne(
    {
      _id: new ObjectId(requestId),
    },
    {
      $set: {
        ...donationData,
        updatedAt: new Date(),
      },
    }
  );

  return result;
};
// Delete donation request (Admin only)
export const deleteDonationByAdmin = async (requestId) => {
  const result = await db.collection("donationRequests").deleteOne({
    _id: new ObjectId(requestId),
  });

  return result;
};
// Donor updates own INPROGRESS request to DONE or CANCELED

export const updateMyDonationStatus = async (
  requestId,
  requesterId,
  status
) => {
  const updateFields = {
    status,
    updatedAt: new Date(),
  };

  // Reset donor when requester cancels the donation
  if (status === "PENDING") {
    updateFields.donorId = null;
  }

  const result = await db.collection("donationRequests").updateOne(
    {
      _id: new ObjectId(requestId),
      requesterId,
      status: "INPROGRESS",
    },
    {
      $set: updateFields,
    }
  );

  return result;
};

// Another donor accepts a pending donation request
export const acceptDonationRequest = async (requestId, donorId) => {
  const result = await db.collection("donationRequests").updateOne(
    {
      _id: new ObjectId(requestId),
      status: "PENDING",
      requesterId: { $ne: donorId },
    },
    {
      $set: {
        status: "INPROGRESS",
        donorId,
        updatedAt: new Date(),
      },
    }
  );

  return result;
};