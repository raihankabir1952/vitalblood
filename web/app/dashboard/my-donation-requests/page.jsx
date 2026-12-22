
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { useSession } from "@/lib/auth-client";
import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import DonationRequestsTable from "@/components/dashboard/DonationRequestsTable";
import RoleGuardMessage from "@/components/dashboard/RoleGuardMessage";

const MyDonationRequestsPage = () => {
  const { data: session, isPending } = useSession();

  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const role = (session?.user?.role || "").toUpperCase();
  const isBlocked =
    (session?.user?.status || "").toUpperCase() === "BLOCKED";

  // Fetch logged-in donor's donation requests
  useEffect(() => {
    if (isPending) return;

    if (!session?.user || role !== "DONOR") {
      return;
    }

    const fetchMyRequests = async () => {
      try {
        setIsLoading(true);
        setError("");

        const token = sessionStorage.getItem("accessToken");

        if (!token) {
          throw new Error("Authentication token not found. Please login again.");
        }

        const API_URL =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

        const response = await fetch(`${API_URL}/donations/my-requests`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to load donation requests."
          );
        }

        setRequests(data.requests || []);
      } catch (err) {
        console.error("Fetch my donation requests error:", err);
        setError(err.message || "Something went wrong.");
        toast.error(err.message || "Failed to load donation requests.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchMyRequests();
  }, [isPending, session, role]);

  if (isPending) {
    return <p className="p-6 text-ink-muted">Loading...</p>;
  }

  if (session?.user && role !== "DONOR") {
    return (
      <RoleGuardMessage
        title="Donor access only"
        description="My Donation Requests is available for donor accounts."
      />
    );
  }

  const handleStatusChange = (id, newStatus) => {
    if (isBlocked) return;

    setRequests((prev) =>
      prev.map((request) =>
        request.id === id
          ? { ...request, status: newStatus }
          : request
      )
    );
  };

  const handleDelete = async (id) => {
    if (isBlocked) {
      throw new Error(
        "Your account is blocked. You can view information, but you cannot perform any actions."
      );
    }

    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      throw new Error("Please login again.");
    }

    const API_URL =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

    const response = await fetch(`${API_URL}/donations/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Failed to delete donation request."
      );
    }

    setRequests((prev) =>
      prev.filter((request) => request.id !== id)
    );
  };

  return (
    <div className="mx-auto max-w-7xl">
      <DashboardPageHeader
        title="My Donation Requests"
        description="Track and manage all the blood donation requests you have created."
        action={
          isBlocked ? null : (
            <Link
              href="/dashboard/create-donation-request"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-semibold text-white transition hover:bg-brand-accent-fill"
            >
              <Plus className="h-4 w-4" />
              Create Donation Request
            </Link>
          )
        }
      />

      {isLoading && session?.user && role === "DONOR" ? (
        <div className="rounded-2xl border border-brand/10 bg-surface px-6 py-16 text-center">
          <p className="text-sm text-ink-muted">
            Loading donation requests...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-danger-line bg-surface px-6 py-12 text-center">
          <p className="text-sm text-brand-accent">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-brand-fill px-4 py-2 text-sm font-semibold text-white hover:bg-brand-accent-fill"
          >
            Try Again
          </button>
        </div>
      ) : (
        <DonationRequestsTable
          requests={requests}
          role="DONOR"
          isBlocked={isBlocked}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
          detailBasePath="/dashboard/my-donation-requests"
          editBasePath="/dashboard/my-donation-requests/edit"
          emptyAction={
            isBlocked
              ? null
              : {
                label: "Create Donation Request",
                href: "/dashboard/create-donation-request",
              }
          }
        />
      )}
    </div>
  );
};

export default MyDonationRequestsPage;
