// Shared frontend constants for the VitalBlood dashboard

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export const DONATION_STATUSES = [
  "PENDING",
  "INPROGRESS",
  "DONE",
  "CANCELED",
];

export const STATUS_LABELS = {
  PENDING: "Pending",
  INPROGRESS: "In Progress",
  DONE: "Done",
  CANCELED: "Canceled",
};

// Theme-friendly badges (no pink or green)
export const STATUS_STYLES = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  INPROGRESS: "bg-blue-100 text-blue-800 border-blue-200",
  DONE: "bg-[#7F1D1D]/10 text-[#7F1D1D] border-[#7F1D1D]/20",
  CANCELED: "bg-gray-200 text-gray-700 border-gray-300",
};

export const USER_STATUS_STYLES = {
  ACTIVE: "bg-[#7F1D1D]/10 text-[#7F1D1D] border-[#7F1D1D]/20",
  BLOCKED: "bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20",
};

export const ROLE_STYLES = {
  DONOR: "bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/20",
  VOLUNTEER: "bg-blue-100 text-blue-800 border-blue-200",
  ADMIN: "bg-[#7F1D1D] text-white border-[#7F1D1D]",
};

export const ROLE_LABELS = {
  DONOR: "Donor",
  VOLUNTEER: "Volunteer",
  ADMIN: "Admin",
};
