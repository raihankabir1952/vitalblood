import { db } from "../../config/db.js";
import { ObjectId } from "mongodb";

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

// Safely convert a stored donor reference to a 24-character hex ID.
const normalizeDonorId = (donorId) => {
  if (!donorId) return null;

  if (donorId instanceof ObjectId) {
    return donorId.toHexString();
  }

  if (typeof donorId === "object" && typeof donorId.toHexString === "function") {
    return donorId.toHexString();
  }

  const id = typeof donorId === "string" ? donorId.trim() : String(donorId);

  return OBJECT_ID_PATTERN.test(id) ? id.toLowerCase() : null;
};

// Attach safe donor details from the user collection without exposing sensitive data.
const attachDonorInfo = async (requests) => {
  if (!requests.length) return requests;

  const donorIds = [
    ...new Set(requests.map((request) => normalizeDonorId(request.donorId)).filter(Boolean)),
  ];

  if (!donorIds.length) {
    return requests.map((request) => ({
      ...request,
      donor: null,
      donorName: null,
      donorEmail: null,
      donorBloodGroup: null,
      donorDistrict: null,
      donorUpazila: null,
    }));
  }

  const users = await db
    .collection("user")
    .find(
      { _id: { $in: donorIds.map((id) => new ObjectId(id)) } },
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
    .toArray();

  const donorMap = new Map(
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
    const donorId = normalizeDonorId(request.donorId);
    const donor = donorId ? donorMap.get(donorId) || null : null;

    return {
      ...request,
      donor,
      donorName: donor?.name || null,
      donorEmail: donor?.email || null,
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

  return attachDonorInfo(requests);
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

  const [requestWithDonor] = await attachDonorInfo([request]);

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

  return attachDonorInfo(requests);
};
// Get public pending donation requests
export const getPublicDonations = async () => {
  const requests = await db
    .collection("donationRequests")
    .find({ status: "PENDING" })
    .sort({ createdAt: -1 })
    .toArray();

  return requests;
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

  const [requestWithDonor] = await attachDonorInfo([request]);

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