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
  PENDING: "bg-warning-soft text-warning border-warning-line",
  INPROGRESS: "bg-info-soft text-info border-info-line",
  DONE: "bg-brand/10 text-brand border-brand/20",
  CANCELED: "bg-neutral-soft text-neutral border-neutral-line",
};

export const USER_STATUS_STYLES = {
  ACTIVE: "bg-brand/10 text-brand border-brand/20",
  BLOCKED: "bg-brand-accent/10 text-brand-accent border-brand-accent/20",
};

export const ROLE_STYLES = {
  DONOR: "bg-brand-accent/10 text-brand-accent border-brand-accent/20",
  VOLUNTEER: "bg-info-soft text-info border-info-line",
  ADMIN: "bg-brand-fill text-white border-brand-fill",
};

export const ROLE_LABELS = {
  DONOR: "Donor",
  VOLUNTEER: "Volunteer",
  ADMIN: "Admin",
};
