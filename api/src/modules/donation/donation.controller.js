
import {
  createDonation,
  getMyDonations,
  deleteMyDonation,
  getDonationById,
  updateMyDonation,
  getAllDonations,
  updateDonationStatus,
  getDonationByIdForStaff,
  updateDonationByAdmin,
  deleteDonationByAdmin,
  updateMyDonationStatus,
  acceptDonationRequest,
  getPublicDonations,
} from "./donation.service.js";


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

// Create donation request
export const createDonationRequest = async (req, res) => {
  try {
    const {
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage,
    } = req.body || {};

    // Validate required fields
    if (
      !recipientName?.trim() ||
      !recipientDistrict?.trim() ||
      !recipientUpazila?.trim() ||
      !hospitalName?.trim() ||
      !fullAddress?.trim() ||
      !bloodGroup ||
      !donationDate ||
      !donationTime ||
      !requestMessage?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided.",
      });
    }

    // Validate blood group
    if (!VALID_BLOOD_GROUPS.includes(bloodGroup)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group.",
      });
    }

    // Validate donation date
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    const [year, month, day] = donationDate.split("-").map(Number);

    const selectedDate = new Date(
      Date.UTC(year, month - 1, day)
    );

    const isValidDate =
      datePattern.test(donationDate) &&
      selectedDate.getUTCFullYear() === year &&
      selectedDate.getUTCMonth() === month - 1 &&
      selectedDate.getUTCDate() === day;

    // Get today's date in Bangladesh timezone
    const dateParts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Dhaka",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());

    const todayYear = dateParts.find(
      (part) => part.type === "year"
    ).value;

    const todayMonth = dateParts.find(
      (part) => part.type === "month"
    ).value;

    const todayDay = dateParts.find(
      (part) => part.type === "day"
    ).value;

    const today = `${todayYear}-${todayMonth}-${todayDay}`;

    if (!isValidDate || donationDate < today) {
      return res.status(400).json({
        success: false,
        message: "Donation date must be today or a future date.",
      });
    }

    // Validate donation time
    const validTime = /^([01]\d|2[0-3]):([0-5]\d)$/.test(
      donationTime
    );

    if (!validTime) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation time.",
      });
    }

    // Prepare donation data
    const donationData = {
      requesterId: req.user.id,
      requesterName: req.user.name,
      requesterEmail: req.user.email,
      recipientName: recipientName.trim(),
      recipientDistrict: recipientDistrict.trim(),
      recipientUpazila: recipientUpazila.trim(),
      hospitalName: hospitalName.trim(),
      fullAddress: fullAddress.trim(),
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage: requestMessage.trim(),
    };

    // Save donation request
    const result = await createDonation(donationData);

    return res.status(201).json({
      success: true,
      message: "Donation request created successfully.",
      donationId: result.insertedId,
    });
  } catch (error) {
    console.error("Create donation request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create donation request.",
    });
  }
};
// Get logged-in donor's donation requests
export const getMyDonationRequests = async (req, res) => {
  try {
    const requests = await getMyDonations(req.user.id);

    const formattedRequests = requests.map(({ _id, ...request }) => ({
      ...request,
      id: _id.toString(),
    }));

    return res.status(200).json({
      success: true,
      requests: formattedRequests,
    });
  } catch (error) {
    console.error("Get my donation requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch donation requests.",
    });
  }
};
// Get all donation requests (Admin and Volunteer)
export const getAllDonationRequests = async (req, res) => {
  try {
    const requests = await getAllDonations();

    const formattedRequests = requests.map(({ _id, ...request }) => ({
      ...request,
      id: _id.toString(),
    }));

    return res.status(200).json({
      success: true,
      requests: formattedRequests,
    });
  } catch (error) {
    console.error("Get all donation requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch donation requests.",
    });
  }
};
// Delete donor's own donation request
export const deleteDonationRequest = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID.",
      });
    }

    const result = await deleteMyDonation(id, req.user.id);

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found or you are not allowed to delete it.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Donation request deleted successfully.",
    });
  } catch (error) {
    console.error("Delete donation request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete donation request.",
    });
  }
};
// Get single donation request
export const getDonationRequestById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID.",
      });
    }

    const request = await getDonationById(id, req.user.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    const { _id, ...requestData } = request;

    return res.status(200).json({
      success: true,
      request: {
        ...requestData,
        id: _id.toString(),
      },
    });
  } catch (error) {
    console.error("Get donation request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch donation request.",
    });
  }
};
// Update donor's own donation request
export const updateDonationRequest = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID.",
      });
    }

    const {
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage,
    } = req.body;

    const donationData = {
      recipientName: recipientName?.trim(),
      recipientDistrict: recipientDistrict?.trim(),
      recipientUpazila: recipientUpazila?.trim(),
      hospitalName: hospitalName?.trim(),
      fullAddress: fullAddress?.trim(),
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage: requestMessage?.trim(),
    };

    // Required field validation
    const hasEmptyField = Object.values(donationData).some(
      (value) => !value
    );

    if (hasEmptyField) {
      return res.status(400).json({
        success: false,
        message: "All donation request fields are required.",
      });
    }

    // Blood group validation
    if (!VALID_BLOOD_GROUPS.includes(bloodGroup)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group.",
      });
    }

    // Donation date validation
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

    const parsedDate = new Date(`${donationDate}T00:00:00.000Z`);

    if (
      !dateRegex.test(donationDate) ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== donationDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation date.",
      });
    }

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Dhaka",
    }).format(new Date());

    if (donationDate < today) {
      return res.status(400).json({
        success: false,
        message: "Donation date cannot be in the past.",
      });
    }

    // Donation time validation
    if (
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(donationTime)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation time.",
      });
    }

    const result = await updateMyDonation(
      id,
      req.user.id,
      donationData
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found or you are not allowed to update it.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Donation request updated successfully.",
    });
  } catch (error) {
    console.error("Update donation request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update donation request.",
    });
  }
};
// Update donation request status (Admin and Volunteer)
export const updateDonationRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID.",
      });
    }

    const validStatuses = ["PENDING", "INPROGRESS", "DONE", "CANCELED"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request status.",
      });
    }
    // Volunteer can only use PENDING and INPROGRESS
    if (
      req.user.role === "VOLUNTEER" &&
      !["PENDING", "INPROGRESS"].includes(status)
    ) {
      return res.status(403).json({
        success: false,
        message: "Volunteers can only use PENDING and INPROGRESS statuses.",
      });
    }

    const result = await updateDonationStatus(id, status);

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Donation request status updated successfully.",
    });
  } catch (error) {
    console.error("Update donation status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update donation request status.",
    });
  }
};
// Get single donation request (Admin and Volunteer)
export const getDonationRequestByIdForStaff = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID.",
      });
    }

    const request = await getDonationByIdForStaff(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    const { _id, ...requestData } = request;

    return res.status(200).json({
      success: true,
      request: {
        ...requestData,
        id: _id.toString(),
      },
    });
  } catch (error) {
    console.error("Get donation request details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch donation request.",
    });
  }
};
// Update donation request (Admin only)
export const updateDonationRequestByAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID.",
      });
    }

    const {
      recipientName,
      recipientDistrict,
      recipientUpazila,
      hospitalName,
      fullAddress,
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage,
    } = req.body || {};

    const donationData = {
      recipientName: recipientName?.trim(),
      recipientDistrict: recipientDistrict?.trim(),
      recipientUpazila: recipientUpazila?.trim(),
      hospitalName: hospitalName?.trim(),
      fullAddress: fullAddress?.trim(),
      bloodGroup,
      donationDate,
      donationTime,
      requestMessage: requestMessage?.trim(),
    };

    // Required field validation
    const hasEmptyField = Object.values(donationData).some(
      (value) => !value
    );

    if (hasEmptyField) {
      return res.status(400).json({
        success: false,
        message: "All donation request fields are required.",
      });
    }

    // Blood group validation
    if (!VALID_BLOOD_GROUPS.includes(bloodGroup)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group.",
      });
    }

    // Donation date validation
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    const parsedDate = new Date(`${donationDate}T00:00:00.000Z`);

    if (
      !dateRegex.test(donationDate) ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== donationDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation date.",
      });
    }

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Dhaka",
    }).format(new Date());

    if (donationDate < today) {
      return res.status(400).json({
        success: false,
        message: "Donation date cannot be in the past.",
      });
    }

    // Donation time validation
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(donationTime)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation time.",
      });
    }

    const result = await updateDonationByAdmin(id, donationData);

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Donation request updated successfully.",
    });
  } catch (error) {
    console.error("Admin update donation request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update donation request.",
    });
  }
};
// Delete donation request (Admin only)
export const deleteDonationRequestByAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID.",
      });
    }

    const result = await deleteDonationByAdmin(id);

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Donation request deleted successfully.",
    });
  } catch (error) {
    console.error("Admin delete donation request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete donation request.",
    });
  }
};
// Request creator updates their own donation request status
export const updateMyDonationRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID.",
      });
    }

    if (!["DONE", "PENDING"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "You can only mark the request as DONE or PENDING.",
      });
    }

    const result = await updateMyDonationStatus(
      id,
      req.user.id,
      status
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Donation request not found or cannot be updated.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        status === "DONE"
          ? "Donation completed successfully."
          : "Donation request is now available again.",
    });
  } catch (error) {
    console.error("Update my donation status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update donation request status.",
    });
  }
};
// Donor accepts another person's donation request
export const acceptDonationRequestByDonor = async (req, res) => {
  console.log("Request ID:", req.params.id);
  console.log("Donor ID:", req.user.id);
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid donation request ID.",
      });
    }

    const result = await acceptDonationRequest(id, req.user.id);

    if (result.matchedCount === 0) {
      return res.status(400).json({
        success: false,
        message: "This request is no longer available.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "You have accepted this donation request.",
    });
  } catch (error) {
    console.error("Accept donation request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to accept donation request.",
    });
  }
};
// Get public pending donation requests
export const getPublicDonationRequests = async (req, res) => {
  try {
    const requests = await getPublicDonations();

    return res.status(200).json({
      success: true,
      message: "Public donation requests fetched successfully.",
      requests,
    });
  } catch (error) {
    console.error("Get public donation requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch public donation requests.",
    });
  }
};
