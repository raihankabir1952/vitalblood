"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, FileQuestion, HeartHandshake } from "lucide-react";

import { useSession } from "@/lib/auth-client";
import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import AccountRestrictedNotice from "@/components/dashboard/AccountRestrictedNotice";
import DonationRequestDetails from "@/components/dashboard/DonationRequestDetails";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const API_URL = "http://localhost:5000/api/donations";

const PublicDonationRequestDetailsPage = ({ requestId }) => {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const isBlocked = (user?.status || "").toUpperCase() === "BLOCKED";

  const [request, setRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect unauthenticated users to login
  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/login");
    }
  }, [isPending, user, router]);

  // Fetch public pending requests and find the selected request
  useEffect(() => {
    if (isPending || !user) return;

    let isMounted = true;

    const fetchRequest = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/public-requests`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to fetch donation request."
          );
        }

        const foundRequest = (data.requests || []).find(
          (item) =>
            String(item.id || item._id) === String(requestId)
        );

        if (isMounted) {
          setRequest(
            foundRequest
              ? {
                  ...foundRequest,
                  id: String(foundRequest.id || foundRequest._id),
                }
              : null
          );
        }
      } catch (err) {
        console.error("Fetch donation request error:", err);

        if (isMounted) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchRequest();

    return () => {
      isMounted = false;
    };
  }, [requestId, isPending, user]);

  // Confirm donation and accept the request
  const handleConfirmDonation = async () => {
    if (isSubmitting || isBlocked) return;

    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      toast.error("Please login again.");
      router.push("/login");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch(`${API_URL}/${requestId}/accept`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to accept donation request."
        );
      }

      setRequest((prev) =>
        prev
          ? {
              ...prev,
              status: "INPROGRESS",
              donorId: user?.id,
              donorName: user?.name || "",
              donorEmail: user?.email || "",
            }
          : prev
      );

      setIsDialogOpen(false);
      toast.success(
        data.message || "You have accepted this donation request."
      );
    } catch (err) {
      console.error("Accept donation request error:", err);
      toast.error(err.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isPending || !user) {
    return <p className="p-6 text-ink-muted">Checking authentication...</p>;
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-page px-4 pb-16 pt-28 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <p className="py-12 text-center text-sm text-ink-muted">
            Loading donation request...
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-page px-4 pb-16 pt-28 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-xl border border-danger-line bg-surface p-8 text-center">
            <p className="text-sm text-brand-accent">{error}</p>

            <Link
              href="/donation-requests"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand-fill px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-accent-fill"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Donation Requests
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!request) {
    return (
      <main className="min-h-screen bg-page px-4 pb-16 pt-28 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-2xl border border-brand/10 bg-surface p-8 text-center shadow-sm">
            <FileQuestion className="mx-auto mb-4 h-12 w-12 text-ink-subtle" />

            <h1 className="text-xl font-semibold text-ink">
              Donation Request Not Found
            </h1>

            <p className="mt-2 text-sm text-ink-muted">
              This donation request may not exist, may no longer be pending,
              or you may not have permission to view it.
            </p>

            <Link
              href="/donation-requests"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-fill px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-accent-fill"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Donation Requests
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isOwnRequest =
    String(request.requesterId) === String(user.id);
  const canDonate = request.status === "PENDING" && !isOwnRequest;

  return (
    <main className="min-h-screen bg-page px-4 pb-16 pt-28 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <DashboardPageHeader
          title="Blood Donation Request Details"
          description="Review the request information and donate if you are able."
        />

        {isBlocked && <AccountRestrictedNotice className="mb-6" />}

        <DonationRequestDetails
          request={request}
          backHref="/donation-requests"
          backLabel="Back to Donation Requests"
        />

        <div className="mt-6 rounded-2xl border border-brand/10 bg-surface p-5 shadow-sm sm:p-6">
          {isOwnRequest && (
            <p className="mb-4 text-sm text-ink-muted-strong">
              You cannot donate to your own donation request.
            </p>
          )}

          {!isOwnRequest && request.status !== "PENDING" && (
            <p className="mb-4 text-sm text-ink-muted-strong">
              This donation request is no longer available for donation.
            </p>
          )}

          <Button
            type="button"
            disabled={!canDonate || isBlocked || isSubmitting}
            onClick={() => {
              if (!isBlocked) setIsDialogOpen(true);
            }}
            className="h-11 w-full bg-brand-fill px-8 text-white hover:bg-brand-accent-fill sm:w-auto"
          >
            <HeartHandshake className="h-4 w-4" />
            Donate
          </Button>
        </div>
      </div>

      {/* Donate confirmation dialog */}
      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          if (!isSubmitting) {
            setIsDialogOpen(open);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Donation</DialogTitle>

            <DialogDescription>
              Please confirm your details to donate to this request.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="donorName">Donor Name</Label>
              <Input
                id="donorName"
                value={user?.name || ""}
                readOnly
                className="cursor-not-allowed bg-inert"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="donorEmail">Donor Email</Label>
              <Input
                id="donorEmail"
                type="email"
                value={user?.email || ""}
                readOnly
                className="cursor-not-allowed bg-inert"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => setIsDialogOpen(false)}
              className="border-brand/20 text-brand"
            >
              Cancel
            </Button>

            <Button
              type="button"
              disabled={isSubmitting}
              onClick={handleConfirmDonation}
              className="bg-brand-fill text-white hover:bg-brand-accent-fill"
            >
              {isSubmitting ? "Confirming..." : "Confirm Donation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default PublicDonationRequestDetailsPage;
