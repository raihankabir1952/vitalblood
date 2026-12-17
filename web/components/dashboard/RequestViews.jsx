
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import DonationRequestForm from "@/components/dashboard/DonationRequestForm";
import DonationRequestDetails from "@/components/dashboard/DonationRequestDetails";

const NotFoundCard = ({ backHref, backLabel }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
    <FileQuestion className="mx-auto mb-4 h-12 w-12 text-gray-400" />

    <h2 className="text-xl font-semibold text-gray-800">
      Donation Request Not Found
    </h2>

    <p className="mt-2 text-sm text-gray-500">
      This donation request may not exist or you may not have permission to
      access it.
    </p>

    <Link
      href={backHref}
      className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#7F1D1D] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#651717]"
    >
      <ArrowLeft size={16} />
      {backLabel}
    </Link>
  </div>
);

const RequestLoading = () => (
  <div className="py-12 text-center text-sm text-gray-500">
    Loading donation request...
  </div>
);

const RequestError = ({ message, onRetry }) => (
  <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
    <p className="text-sm text-red-600">{message}</p>

    <button
      type="button"
      onClick={onRetry}
      className="mt-4 rounded-lg bg-[#7F1D1D] px-4 py-2 text-sm font-medium text-white hover:bg-[#651717]"
    >
      Try Again
    </button>
  </div>
);

const useDonationRequest = (requestId) => {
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

        const token = sessionStorage.getItem("accessToken");

        if (!token) {
          throw new Error("Authentication token not found. Please login again.");
        }

        const response = await fetch(
          `http://localhost:5000/api/donations/${requestId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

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
  }, [requestId, retryCount]);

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
}) => {
  const { request, loading, error, retry } =
    useDonationRequest(requestId);

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Edit Donation Request"
        description="Update your donation request information."
      />

      {loading ? (
        <RequestLoading />
      ) : error ? (
        <RequestError message={error} onRetry={retry} />
      ) : request ? (
        <DonationRequestForm mode="edit" initialData={request} />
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
}) => {
  const { request, loading, error, retry } =
    useDonationRequest(requestId);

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
