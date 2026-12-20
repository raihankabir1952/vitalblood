
"use client";

import { useEffect, useState } from "react";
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
        return "bg-yellow-100 text-yellow-800";
      case "INPROGRESS":
        return "bg-blue-100 text-blue-800";
      case "DONE":
        return "bg-green-100 text-green-800";
      case "CANCELED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (isPending) {
    return <p className="p-6 text-gray-500">Loading dashboard...</p>;
  }

  return (
    <div className="min-h-screen bg-[#F5F0E8] p-6 md:p-10">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#7F1D1D]">
          {greeting}
        </h1>

        <p className="mt-1 ml-13 text-lg font-semibold text-[#12a358]">
          {user?.name || "Donor"}
        </p>

        <div className="mt-3 flex items-center gap-2">
          <span className="text-sm font-medium text-gray-600">
            Blood Group:
          </span>

          <span className="rounded-full bg-[#7F1D1D] px-3 py-1 text-sm font-semibold text-white">
            {user?.bloodGroup || "Not Available"}
          </span>
        </div>

        <p className="mt-2 text-gray-600">
          Welcome back to VitalBlood. Every drop counts. ❤️
        </p>
      </div>

      {/* Donor's Recent Donation Requests */}
      {role === "DONOR" &&
        !loadingRequests &&
        requests.length > 0 && (
          <section className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5">
              <h2 className="text-xl font-bold text-[#7F1D1D]">
                My Recent Donation Requests
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Your latest donation requests.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead>
                  <tr className="border-b border-gray-200 bg-[#F5F0E8] text-sm text-gray-700">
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
                      className="border-b border-gray-100 text-sm text-gray-700 last:border-0 hover:bg-gray-50"
                    >
                      <td className="px-4 py-4 font-medium text-gray-900">
                        {request.recipientName}
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-full bg-[#7F1D1D] px-3 py-1 text-xs font-semibold text-white">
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
                          <span className="text-xs text-gray-400">
                            View only
                          </span>
                        ) : request.status === "INPROGRESS" ? (
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              className="bg-green-600 text-white hover:bg-green-700"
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
                          <span className="text-xs text-gray-400">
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
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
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
