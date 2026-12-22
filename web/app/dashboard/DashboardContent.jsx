
"use client";

import { useEffect, useState } from "react";
import { Droplet } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import StatCards from "@/components/dashboard/StatCards";
import DashboardCharts from "@/components/dashboard/DashboardCharts";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

const API_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/donations`;

// Pick a greeting using the user's local device time
const getTimeBasedGreeting = () => {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) {
    return "Good Morning! ☀️";
  }

  if (hour >= 12 && hour < 17) {
    return "Good Afternoon! 🌤️";
  }

  if (hour >= 17 && hour < 21) {
    return "Good Evening! 🌆";
  }

  if (hour >=21 && 23){
    return "✨ The world is quiet, but kindness never sleeps."
  }

  return "🌙 Hello, Night Owl!";
};

const DashboardContent = () => {
  const { data: session, isPending } = useSession();

  const user = session?.user;
  const role = (user?.role || "DONOR").toUpperCase();
  const isBlocked = (user?.status || "").toUpperCase() === "BLOCKED";
  const showStats = role === "ADMIN" || role === "VOLUNTEER";

  const [greeting, setGreeting] = useState("Welcome");
  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [statusTarget, setStatusTarget] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Set the greeting after mount so server and client HTML match.
  // The timer lets the first render finish before updating the greeting.
  useEffect(() => {
    const timer = setTimeout(() => {
      setGreeting(getTimeBasedGreeting());
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  // Fetch donor's recent donation requests
  useEffect(() => {
    if (isPending || !user || role !== "DONOR") return;

    const fetchMyRequests = async () => {
      try {
        const token = sessionStorage.getItem("accessToken");

        if (!token) return;

        const response = await fetch(`${API_URL}/my-requests`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setRequests(
            Array.isArray(data.requests)
              ? data.requests.slice(0, 3)
              : []
          );
        }
      } catch (error) {
        console.error("Failed to fetch donation requests:", error);
      } finally {
        setLoadingRequests(false);
      }
    };

    fetchMyRequests();
  }, [isPending, user, role]);

  // Donor updates own donation request status
  const handleStatusChange = async () => {
    if (!statusTarget || isBlocked) return;

    setUpdatingStatus(true);

    try {
      const token = sessionStorage.getItem("accessToken");

      const response = await fetch(
        `${API_URL}/my-requests/${statusTarget.id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: statusTarget.status,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update status.");
      }

      setRequests((prev) =>
        prev.map((request) =>
          request.id === statusTarget.id
            ? { ...request, status: statusTarget.status }
            : request
        )
      );

      toast.success(data.message || "Status updated successfully.");
      setStatusTarget(null);
    } catch (error) {
      console.error("Donor status update error:", error);
      toast.error(error.message || "Failed to update status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "PENDING":
        return "bg-warning-soft text-warning";
      case "INPROGRESS":
        return "bg-info-soft text-info";
      case "DONE":
        return "bg-success-soft text-success";
      case "CANCELED":
        return "bg-danger-soft text-danger";
      default:
        return "bg-elevated text-ink-soft";
    }
  };

  if (isPending) {
    return <p className="p-6 text-ink-muted">Loading dashboard...</p>;
  }

  return (
    <div className="min-h-screen bg-page p-6 md:p-10">
      {/* Welcome Section */}
      <section className="relative mb-8 overflow-hidden rounded-2xl border border-brand/10 bg-surface shadow-sm">
        {/* Decorative brand accents */}
        <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-brand-fill via-brand-accent-fill to-brand-fill/30" />
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-soft" />
        <div className="pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full border border-brand/10" />

        <div className="relative flex flex-col gap-6 p-6 pl-7 sm:p-8 sm:pl-9 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-accent">
              VitalBlood Dashboard
            </p>

            <h1 className="mt-2 text-2xl font-bold leading-tight tracking-tight text-brand sm:text-3xl">
              {greeting}
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-2">
              <p className="text-lg font-semibold text-ink sm:text-xl">
                {user?.name || "Donor"}
              </p>

              <span className="rounded-full border border-brand/15 bg-brand/5 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-brand">
                {role}
              </span>
            </div>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-muted-strong">
              Welcome back to VitalBlood. Every drop counts. ❤️
            </p>
          </div>

          <div className="flex w-full shrink-0 items-center gap-3 rounded-xl border border-brand/10 bg-soft/80 px-4 py-3 sm:w-fit sm:min-w-48">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface text-brand-accent shadow-sm ring-1 ring-brand/10">
              <Droplet className="h-5 w-5 fill-brand-accent" />
            </div>

            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                Blood Group
              </p>

              <p className="mt-0.5 text-base font-bold text-brand">
                {user?.bloodGroup || "Not Available"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Donor's Recent Donation Requests */}
      {role === "DONOR" &&
        !loadingRequests &&
        requests.length > 0 && (
          <section className="mb-8 rounded-xl border border-line bg-surface p-5 shadow-sm md:p-6">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-brand">
                My Recent Donation Requests
              </h2>

              <p className="mt-1 text-sm text-ink-muted">
                Your latest donation requests.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead>
                  <tr className="border-b border-line bg-soft text-sm text-ink-soft">
                    <th className="px-4 py-3 font-semibold">Recipient</th>
                    <th className="px-4 py-3 font-semibold">Blood Group</th>
                    <th className="px-4 py-3 font-semibold">Location</th>
                    <th className="px-4 py-3 font-semibold">Donation Date</th>
                    <th className="px-4 py-3 font-semibold">Donation Time</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {requests.map((request) => (
                    <tr
                      key={request.id}
                      className="border-b border-line-soft text-sm text-ink-soft last:border-0 hover:bg-inert"
                    >
                      <td className="px-4 py-4 font-medium text-ink">
                        {request.recipientName}
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-full bg-brand-fill px-3 py-1 text-xs font-semibold text-white">
                          {request.bloodGroup}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        {request.recipientDistrict},{" "}
                        {request.recipientUpazila}
                      </td>

                      <td className="px-4 py-4">
                        {request.donationDate}
                      </td>

                      <td className="px-4 py-4">
                        {request.donationTime}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                            request.status
                          )}`}
                        >
                          {request.status}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        {isBlocked ? (
                          <span className="text-xs text-ink-subtle">
                            View only
                          </span>
                        ) : request.status === "INPROGRESS" ? (
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              className="bg-success-solid text-white hover:bg-success-solid-hover"
                              onClick={() =>
                                setStatusTarget({
                                  id: request.id,
                                  status: "DONE",
                                })
                              }
                            >
                              Done
                            </Button>

                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                setStatusTarget({
                                  id: request.id,
                                  status: "PENDING",
                                })
                              }
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-ink-subtle">
                            No actions
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

      {/* Admin and Volunteer Statistics */}
      {showStats && (
        <>
          <StatCards />
          <DashboardCharts role={role} />
        </>
      )}

      {/* Status Confirmation Dialog */}
      <AlertDialog
        open={!!statusTarget}
        onOpenChange={(open) => {
          if (!open && !updatingStatus) {
            setStatusTarget(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Confirm Status Update
            </AlertDialogTitle>

            <AlertDialogDescription>
              Are you sure you want to change this donation request status to{" "}
              <strong>{statusTarget?.status}</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={updatingStatus}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              disabled={updatingStatus}
              onClick={(event) => {
                event.preventDefault();
                handleStatusChange();
              }}
              className={
                statusTarget?.status === "DONE"
                  ? "bg-success-solid text-white hover:bg-success-solid-hover"
                  : "bg-brand-accent-fill text-white hover:bg-brand-fill-strong"
              }
            >
              {updatingStatus ? "Updating..." : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default DashboardContent;
