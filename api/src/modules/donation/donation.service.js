import { db } from "../../config/db.js";
import { ObjectId } from "mongodb";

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

  return requests;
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

  return request;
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

  return requests;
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

  return request;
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