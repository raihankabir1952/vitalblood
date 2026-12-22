
"use client";

import { useEffect, useState } from "react";

import { useSession } from "@/lib/auth-client";
import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import DonationRequestsTable from "@/components/dashboard/DonationRequestsTable";
import RoleGuardMessage from "@/components/dashboard/RoleGuardMessage";

const API_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/donations`;

const AllBloodDonationRequestsPage = () => {
  const { data: session, isPending } = useSession();

  const role = (session?.user?.role || "").toUpperCase();
  const isAdmin = role === "ADMIN";
  const isVolunteer = role === "VOLUNTEER";
  const isBlocked =
    (session?.user?.status || "").toUpperCase() === "BLOCKED";

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch all donation requests
  useEffect(() => {
    if (isPending) return;

    if (!isAdmin && !isVolunteer) {
      return;
    }

    const fetchRequests = async () => {
      try {
        setLoading(true);
        setError("");

        const token = sessionStorage.getItem("accessToken");

        const response = await fetch(`${API_URL}/all-requests`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch donation requests."
          );
        }

        setRequests(data.requests || []);
      } catch (error) {
        console.error("Fetch donation requests error:", error);
        setError(error.message || "Failed to fetch donation requests.");
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [isPending, isAdmin, isVolunteer]);

  // Update donation request status
  const handleStatusChange = async (id, newStatus) => {
    if (isBlocked) {
      throw new Error(
        "Your account is blocked. You can view information, but you cannot perform any actions."
      );
    }

    try {
      const token = sessionStorage.getItem("accessToken");

      const response = await fetch(`${API_URL}/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update donation status."
        );
      }

      setRequests((prev) =>
        prev.map((request) =>
          request.id === id
            ? { ...request, status: newStatus }
            : request
        )
      );
    } catch (error) {
      console.error("Update donation status error:", error);

      // Let DonationRequestsTable handle the error toast
      throw error;
    }
  };

  // Delete donation request (Admin only)
  const handleDelete = async (id) => {
    if (!isAdmin) return;

    if (isBlocked) {
      throw new Error(
        "Your account is blocked. You can view information, but you cannot perform any actions."
      );
    }

    try {
      const token = sessionStorage.getItem("accessToken");

      const response = await fetch(`${API_URL}/admin/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete donation request."
        );
      }

      setRequests((prev) =>
        prev.filter((request) => request.id !== id)
      );
    } catch (error) {
      console.error("Delete donation request error:", error);

      // Let DonationRequestsTable handle the error toast
      throw error;
    }
  };

  if (isPending) {
    return <p className="p-6 text-ink-muted">Loading...</p>;
  }

  if (!isAdmin && !isVolunteer) {
    return (
      <RoleGuardMessage
        title="Access restricted"
        description="This page is available for admins and volunteers only."
      />
    );
  }

  if (loading) {
    return (
      <p className="p-6 text-ink-muted">
        Loading donation requests...
      </p>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <p className="text-brand-accent">{error}</p>
      </div>
    );
  }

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
        isBlocked={isBlocked}
        onStatusChange={handleStatusChange}
        onDelete={isAdmin ? handleDelete : undefined}
        detailBasePath="/dashboard/all-blood-donation-request"
        editBasePath={
          isAdmin
            ? "/dashboard/all-blood-donation-request/edit"
            : null
        }
      />
    </div>
  );
};

export default AllBloodDonationRequestsPage;
