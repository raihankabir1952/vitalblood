"use client";

import { useSession } from "@/lib/auth-client";
import { EditDonationRequestView, DonationRequestDetailsView } from "@/components/dashboard/RequestViews";
import RoleGuardMessage from "@/components/dashboard/RoleGuardMessage";

export const DonorRequestDetailsPage = ({ requestId }) => {
  const { data: session, isPending } = useSession();
  const role = (session?.user?.role || "DONOR").toUpperCase();

  if (isPending) {
    return <p className="p-6 text-gray-500">Loading...</p>;
  }

  if (session?.user && role !== "DONOR") {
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
      editBasePath="/dashboard/my-donation-requests/edit"
    />
  );
};

export const DonorEditRequestPage = ({ requestId }) => {
  const { data: session, isPending } = useSession();
  const role = (session?.user?.role || "DONOR").toUpperCase();

  if (isPending) {
    return <p className="p-6 text-gray-500">Loading...</p>;
  }

  if (session?.user && role !== "DONOR") {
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

export const AllRequestDetailsPage = ({ requestId }) => {
  const { data: session, isPending } = useSession();
  const role = (session?.user?.role || "").toUpperCase();

  if (isPending) {
    return <p className="p-6 text-gray-500">Loading...</p>;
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
      editBasePath={
        role === "ADMIN"
          ? "/dashboard/all-blood-donation-request/edit"
          : null
      }
    />
  );
};

export const AdminEditRequestPage = ({ requestId }) => {
  const { data: session, isPending } = useSession();
  const role = (session?.user?.role || "").toUpperCase();

  if (isPending) {
    return <p className="p-6 text-gray-500">Loading...</p>;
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
    />
  );
};
