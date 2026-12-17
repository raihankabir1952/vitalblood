
import { createDonation } from "./donation.service.js";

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
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selectedDate = new Date(`${donationDate}T00:00:00`);

    if (
      Number.isNaN(selectedDate.getTime()) ||
      selectedDate.toISOString().slice(0, 10) !== donationDate ||
      selectedDate < today
    ) {
      return res.status(400).json({
        success: false,
        message: "Donation date must be today or a future date.",
      });
    }

    // Validate donation time
    const validTime = /^([01]\d|2[0-3]):([0-5]\d)$/.test(donationTime);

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
