"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

import { useSession } from "@/lib/auth-client";
import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import DonationRequestsTable from "@/components/dashboard/DonationRequestsTable";
import RoleGuardMessage from "@/components/dashboard/RoleGuardMessage";
import { mockDonationRequests } from "@/data/mock-donation-requests";

const MyDonationRequestsPage = () => {
  const { data: session, isPending } = useSession();
  const role = (session?.user?.role || "DONOR").toUpperCase();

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

  if (session?.user && role !== "DONOR") {
    return (
      <RoleGuardMessage
        title="Donor access only"
        description="My Donation Requests is available for donor accounts."
      />
    );
  }

  return (
    <div className="mx-auto max-w-7xl">
      <DashboardPageHeader
        title="My Donation Requests"
        description="Track and manage all the blood donation requests you have created."
        action={
          <Link
            href="/dashboard/create-donation-request"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#7F1D1D] px-4 text-sm font-semibold text-white transition hover:bg-[#DC2626]"
          >
            <Plus className="h-4 w-4" />
            Create Donation Request
          </Link>
        }
      />

      <DonationRequestsTable
        requests={requests}
        role="DONOR"
        onStatusChange={handleStatusChange}
        onDelete={handleDelete}
        detailBasePath="/dashboard/my-donation-requests"
        editBasePath="/dashboard/my-donation-requests/edit"
        emptyAction={{
          label: "Create Donation Request",
          href: "/dashboard/create-donation-request",
        }}
      />
    </div>
  );
};

export default MyDonationRequestsPage;
