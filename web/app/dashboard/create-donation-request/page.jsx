"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { useSession } from "@/lib/auth-client";
import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import DonationRequestForm from "@/components/dashboard/DonationRequestForm";
import RoleGuardMessage from "@/components/dashboard/RoleGuardMessage";

const CreateDonationRequestPage = () => {
  const { data: session, isPending } = useSession();
  const role = (session?.user?.role || "DONOR").toUpperCase();

  if (isPending) {
    return <p className="p-6 text-ink-muted">Loading...</p>;
  }

  if (session?.user && role !== "DONOR") {
    return (
      <RoleGuardMessage
        title="Donor access only"
        description="Only donors can create donation requests."
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <DashboardPageHeader
        title="Create Donation Request"
        description="Fill in the details below to request blood for a patient."
        action={
          <Link
            href="/dashboard/my-donation-requests"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:text-brand-accent"
          >
            <ArrowLeft className="h-4 w-4" />
            My Donation Requests
          </Link>
        }
      />

      <DonationRequestForm mode="create" />
    </div>
  );
};

export default CreateDonationRequestPage;
