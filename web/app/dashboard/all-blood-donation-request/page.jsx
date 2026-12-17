"use client";

import { useState } from "react";

import { useSession } from "@/lib/auth-client";
import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import DonationRequestsTable from "@/components/dashboard/DonationRequestsTable";
import RoleGuardMessage from "@/components/dashboard/RoleGuardMessage";
import { mockDonationRequests } from "@/data/mock-donation-requests";

const AllBloodDonationRequestsPage = () => {
  const { data: session, isPending } = useSession();
  const role = (session?.user?.role || "").toUpperCase();

  // Temporary local state for UI demonstration only
  const [requests, setRequests] = useState(mockDonationRequests);

  const handleStatusChange = (id, newStatus) => {
    setRequests((prev) =>
      prev.map((request) =>
        request.id === id ? { ...request, status: newStatus } : request
      )
    );
  };

  const handleDelete = (id) => {
    setRequests((prev) => prev.filter((request) => request.id !== id));
  };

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

  const isAdmin = role === "ADMIN";

  return (
    <div className="mx-auto max-w-7xl">
      <DashboardPageHeader
        title="All Blood Donation Requests"
        description={
          isAdmin
            ? "View, update, edit, and manage every blood donation request."
            : "View all donation requests and update their progress status."
        }
      />

      <DonationRequestsTable
        requests={requests}
        role={role}
        onStatusChange={handleStatusChange}
        onDelete={isAdmin ? handleDelete : undefined}
        detailBasePath="/dashboard/all-blood-donation-request"
        editBasePath={
          isAdmin ? "/dashboard/all-blood-donation-request/edit" : null
        }
      />
    </div>
  );
};

export default AllBloodDonationRequestsPage;
