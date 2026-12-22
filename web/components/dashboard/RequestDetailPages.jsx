
"use client";

import { useSession } from "@/lib/auth-client";
import {
  EditDonationRequestView,
  DonationRequestDetailsView,
} from "@/components/dashboard/RequestViews";
import RoleGuardMessage from "@/components/dashboard/RoleGuardMessage";

// Donor: View own donation request
export const DonorRequestDetailsPage = ({ requestId }) => {
  const { data: session, isPending } = useSession();

  const role = (session?.user?.role || "").toUpperCase();
  const isBlocked =
    (session?.user?.status || "").toUpperCase() === "BLOCKED";

  if (isPending) {
    return <p className="p-6 text-ink-muted">Loading...</p>;
  }

  if (role !== "DONOR") {
    return (
      <RoleGuardMessage
        title="Donor access only"
        description="This page is available for donor accounts."
      />
    );
  }

  return (
    <DonationRequestDetailsView
      requestId={requestId}
      backHref="/dashboard/my-donation-requests"
      backLabel="Back to My Donation Requests"
      editBasePath={
        isBlocked ? null : "/dashboard/my-donation-requests/edit"
      }
    />
  );
};

// Donor: Edit own donation request
export const DonorEditRequestPage = ({ requestId }) => {
  const { data: session, isPending } = useSession();

  const role = (session?.user?.role || "").toUpperCase();

  if (isPending) {
    return <p className="p-6 text-ink-muted">Loading...</p>;
  }

  if (role !== "DONOR") {
    return (
      <RoleGuardMessage
        title="Donor access only"
        description="Only donors can edit their own donation requests."
      />
    );
  }

  return (
    <EditDonationRequestView
      requestId={requestId}
      backHref="/dashboard/my-donation-requests"
      backLabel="Back to My Donation Requests"
    />
  );
};

// Admin and Volunteer: View all donation requests
export const AllRequestDetailsPage = ({ requestId }) => {
  const { data: session, isPending } = useSession();

  const role = (session?.user?.role || "").toUpperCase();
  const isBlocked =
    (session?.user?.status || "").toUpperCase() === "BLOCKED";

  if (isPending) {
    return <p className="p-6 text-ink-muted">Loading...</p>;
  }

  if (role !== "ADMIN" && role !== "VOLUNTEER") {
    return (
      <RoleGuardMessage
        title="Access restricted"
        description="This page is available for admins and volunteers only."
      />
    );
  }

  return (
    <DonationRequestDetailsView
      requestId={requestId}
      backHref="/dashboard/all-blood-donation-request"
      backLabel="Back to All Blood Donation Requests"
      role={role}
      editBasePath={
        role === "ADMIN" && !isBlocked
          ? "/dashboard/all-blood-donation-request/edit"
          : null
      }
    />
  );
};

// Admin: Edit donation request
export const AdminEditRequestPage = ({ requestId }) => {
  const { data: session, isPending } = useSession();

  const role = (session?.user?.role || "").toUpperCase();

  if (isPending) {
    return <p className="p-6 text-ink-muted">Loading...</p>;
  }

  if (role !== "ADMIN") {
    return (
      <RoleGuardMessage
        title="Admin access only"
        description="Only admins can edit donation requests from this page."
      />
    );
  }

  return (
    <EditDonationRequestView
      requestId={requestId}
      backHref="/dashboard/all-blood-donation-request"
      backLabel="Back to All Blood Donation Requests"
      role="ADMIN"
    />
  );
};
