
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import DonationRequestForm from "@/components/dashboard/DonationRequestForm";
import DonationRequestDetails from "@/components/dashboard/DonationRequestDetails";

const API_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
  }/donations`;

const NotFoundCard = ({ backHref, backLabel }) => (
  <div className="rounded-xl border border-line bg-surface p-8 text-center shadow-sm">
    <FileQuestion className="mx-auto mb-4 h-12 w-12 text-ink-subtle" />

    <h2 className="text-xl font-semibold text-ink-soft">
      Donation Request Not Found
    </h2>

    <p className="mt-2 text-sm text-ink-muted">
      This donation request may not exist or you may not have permission to
      access it.
    </p>

    <Link
      href={backHref}
      className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-fill px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-fill-deeper"
    >
      <ArrowLeft size={16} />
      {backLabel}
    </Link>
  </div>
);

const RequestLoading = () => (
  <div className="py-12 text-center text-sm text-ink-muted">
    Loading donation request...
  </div>
);

const RequestError = ({ message, onRetry }) => (
  <div className="rounded-xl border border-danger-line bg-surface p-8 text-center">
    <p className="text-sm text-brand-accent">{message}</p>

    <button
      type="button"
      onClick={onRetry}
      className="mt-4 rounded-lg bg-brand-fill px-4 py-2 text-sm font-medium text-white hover:bg-brand-fill-deeper"
    >
      Try Again
    </button>
  </div>
);

// Fetch donation request
const useDonationRequest = (requestId, role = "DONOR") => {
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchRequest = async () => {
      try {
        setLoading(true);
        setError("");
        setRequest(null);

        const token = sessionStorage.getItem("accessToken");

        if (!token) {
          throw new Error(
            "Authentication token not found. Please login again."
          );
        }

        // Admin and Volunteer use the all-request details endpoint
        const endpoint =
          role === "ADMIN" || role === "VOLUNTEER"
            ? `${API_URL}/all-requests/${requestId}`
            : `${API_URL}/${requestId}`;

        const response = await fetch(endpoint, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          if (response.status === 404) {
            if (isMounted) setRequest(null);
            return;
          }

          throw new Error(
            data.message || "Failed to fetch donation request."
          );
        }

        if (isMounted) {
          setRequest(data.request);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchRequest();

    return () => {
      isMounted = false;
    };
  }, [requestId, role, retryCount]);

  const retry = () => {
    setRetryCount((prev) => prev + 1);
  };

  return {
    request,
    loading,
    error,
    retry,
  };
};

export const EditDonationRequestView = ({
  requestId,
  backHref = "/dashboard/my-donation-requests",
  backLabel = "Back to My Donation Requests",
  role = "DONOR",
}) => {
  const { request, loading, error, retry } =
    useDonationRequest(requestId, role);

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Edit Donation Request"
        description={
          role === "ADMIN"
            ? "Update donation request information."
            : "Update your donation request information."
        }
      />

      {loading ? (
        <RequestLoading />
      ) : error ? (
        <RequestError message={error} onRetry={retry} />
      ) : request ? (
        <DonationRequestForm
          mode="edit"
          initialData={request}
          role={role}
        />
      ) : (
        <NotFoundCard backHref={backHref} backLabel={backLabel} />
      )}
    </div>
  );
};

export const DonationRequestDetailsView = ({
  requestId,
  backHref = "/dashboard/my-donation-requests",
  backLabel = "Back to My Donation Requests",
  editBasePath = null,
  role = "DONOR",
}) => {
  const { request, loading, error, retry } =
    useDonationRequest(requestId, role);

  if (loading) {
    return <RequestLoading />;
  }

  if (error) {
    return <RequestError message={error} onRetry={retry} />;
  }

  if (!request) {
    return (
      <NotFoundCard
        backHref={backHref}
        backLabel={backLabel}
      />
    );
  }

  return (
    <DonationRequestDetails
      request={request}
      backHref={backHref}
      backLabel={backLabel}
      editHref={
        editBasePath ? `${editBasePath}/${request.id}` : null
      }
    />
  );
};
