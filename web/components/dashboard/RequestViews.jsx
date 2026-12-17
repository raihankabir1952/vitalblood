"use client";

import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import DonationRequestForm from "@/components/dashboard/DonationRequestForm";
import DonationRequestDetails from "@/components/dashboard/DonationRequestDetails";
import { mockDonationRequests } from "@/data/mock-donation-requests";

const NotFoundCard = ({ backHref, backLabel }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-[#7F1D1D]/10 bg-white px-6 py-16 text-center shadow-sm">
    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#7F1D1D]/10 text-[#7F1D1D]">
      <FileQuestion className="h-8 w-8" />
    </div>

    <h2 className="mt-4 text-lg font-semibold text-[#252525]">
      Donation request not found
    </h2>

    <p className="mt-1 max-w-sm text-sm text-gray-500">
      This request may have been removed or the link is incorrect.
    </p>

    <Link
      href={backHref}
      className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#7F1D1D] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#DC2626]"
    >
      <ArrowLeft className="h-4 w-4" />
      {backLabel}
    </Link>
  </div>
);

export const EditDonationRequestView = ({
  requestId,
  backHref = "/dashboard/my-donation-requests",
  backLabel = "Back to My Donation Requests",
}) => {
  const request = mockDonationRequests.find((item) => item.id === requestId);

  return (
    <div className="mx-auto max-w-5xl">
      <DashboardPageHeader
        title="Edit Donation Request"
        description="Update the information for this blood donation request."
        action={
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#7F1D1D] transition hover:text-[#DC2626]"
          >
            <ArrowLeft className="h-4 w-4" />
            {backLabel}
          </Link>
        }
      />

      {request ? (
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
  const request = mockDonationRequests.find((item) => item.id === requestId);

  if (!request) {
    return (
      <div className="mx-auto max-w-5xl">
        <NotFoundCard backHref={backHref} backLabel={backLabel} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <DonationRequestDetails
        request={request}
        backHref={backHref}
        backLabel={backLabel}
        editHref={editBasePath ? `${editBasePath}/${request.id}` : null}
      />
    </div>
  );
};
