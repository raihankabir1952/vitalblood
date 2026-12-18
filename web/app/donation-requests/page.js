
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  MapPin,
  CalendarDays,
  Clock,
  Droplet,
  UserRound,
  HeartHandshake,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";

const API_URL = "http://localhost:5000/api/donations";

const DonationRequestsPage = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user;

  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingId, setLoadingId] = useState(null);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch public pending donation requests
  useEffect(() => {
    let isMounted = true;

    const fetchPublicRequests = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/public-requests`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to load donation requests."
          );
        }

        if (isMounted) {
          setRequests(data.requests || []);
        }
      } catch (err) {
        console.error("Fetch public donation requests error:", err);

        if (isMounted) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchPublicRequests();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  // Donor accepts a donation request
  const handleAcceptRequest = async (request) => {
    if (!user) {
      toast.error("Please login to donate blood.");
      router.push("/login");
      return;
    }

    if (user.role?.toUpperCase() !== "DONOR") {
      toast.error("Only donors can accept donation requests.");
      return;
    }

    const requesterId = String(request.requesterId);
    const currentUserId = String(user.id);

    if (requesterId === currentUserId) {
      toast.error("You cannot accept your own donation request.");
      return;
    }

    const requestId = request.id || request._id;

    try {
      setLoadingId(requestId);

      const token = sessionStorage.getItem("accessToken");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        `${API_URL}/${requestId}/accept`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to accept donation request."
        );
      }

      setRequests((prev) =>
        prev.filter(
          (item) =>
            String(item.id || item._id) !== String(requestId)
        )
      );

      toast.success("You have accepted this donation request!");
    } catch (err) {
      console.error("Accept donation request error:", err);
      toast.error(err.message || "Something went wrong.");
    } finally {
      setLoadingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="min-h-screen bg-[#F5F0E8] pb-16">
      {/* Page Header Banner */}
      <section className="relative flex min-h-[320px] items-center justify-center overflow-hidden px-5 pt-20 text-center">
        <Image
          src="/images/banner.png"
          alt="Blood donation banner"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-black/55" />

        <div className="relative z-10 mx-auto max-w-3xl py-12 text-white">
          <div className="mb-4 flex justify-center">
            <div className="rounded-full bg-white/15 p-4 backdrop-blur-sm">
              <HeartHandshake className="h-10 w-10" />
            </div>
          </div>

          <h1 className="text-3xl font-bold md:text-4xl">
            Blood Donation Requests
          </h1>

          <p className="mt-4 text-sm leading-7 text-white/90 md:text-base">
            Someone needs your help. Explore active blood donation requests
            and become a lifesaver by donating blood.
          </p>
        </div>
      </section>

      {/* Requests Section */}
      <section className="mx-auto -mt-6 max-w-7xl px-5 md:px-8">
        <div className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm md:p-8">
          <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-[#252525]">
                Available Requests
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Find someone who needs your blood donation.
              </p>
            </div>

            <span className="w-fit rounded-full bg-[#7F1D1D]/10 px-4 py-2 text-sm font-semibold text-[#7F1D1D]">
              {requests.length} Available Requests
            </span>
          </div>

          {/* Loading */}
          {isLoading ? (
            <div className="py-16 text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#7F1D1D]/20 border-t-[#7F1D1D]" />
              <p className="mt-4 text-sm text-gray-500">
                Loading donation requests...
              </p>
            </div>
          ) : error ? (
            <div className="py-12 text-center">
              <p className="text-sm text-red-600">{error}</p>

              <button
                onClick={() => setRefreshKey((prev) => prev + 1)}
                className="mt-4 rounded-lg bg-[#7F1D1D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#DC2626]"
              >
                Try Again
              </button>
            </div>
          ) : requests.length === 0 ? (
            <div className="py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#7F1D1D]/10">
                <Droplet className="h-8 w-8 text-[#7F1D1D]" />
              </div>

              <h3 className="mt-5 text-lg font-bold text-[#252525]">
                No Donation Requests Available
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                There are currently no pending blood donation requests.
                Please check again later.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {requests.map((request) => {
                const requestId = request.id || request._id;

                const isOwnRequest =
                  String(request.requesterId) === String(user?.id);

                return (
                  <div
                    key={requestId}
                    className="flex flex-col rounded-xl border border-[#7F1D1D]/10 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    {/* Blood Group */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="rounded-lg bg-red-50 p-2">
                          <Droplet className="h-6 w-6 fill-red-600 text-red-600" />
                        </div>

                        <span className="text-2xl font-bold text-[#7F1D1D]">
                          {request.bloodGroup}
                        </span>
                      </div>

                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        Pending
                      </span>
                    </div>

                    {/* Recipient */}
                    <div className="mt-5">
                      <h3 className="text-lg font-bold text-[#252525]">
                        {request.recipientName}
                      </h3>

                      <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                        <UserRound className="h-4 w-4" />
                        Blood recipient
                      </p>
                    </div>

                    <div className="my-5 border-t border-gray-100" />

                    {/* Request Details */}
                    <div className="space-y-4 text-sm text-gray-600">
                      <div className="flex items-start gap-3">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7F1D1D]" />

                        <div>
                          <p className="font-semibold text-[#252525]">
                            Location
                          </p>

                          <p className="mt-1">
                            {[
                              request.recipientUpazila,
                              request.recipientDistrict,
                            ]
                              .filter(Boolean)
                              .join(", ") || "Not specified"}
                          </p>

                          {request.hospitalName && (
                            <p className="mt-1 text-gray-500">
                              {request.hospitalName}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <CalendarDays className="h-4 w-4 shrink-0 text-[#7F1D1D]" />

                        <div>
                          <p className="font-semibold text-[#252525]">
                            Donation Date
                          </p>
                          <p className="mt-1">
                            {formatDate(request.donationDate)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Clock className="h-4 w-4 shrink-0 text-[#7F1D1D]" />

                        <div>
                          <p className="font-semibold text-[#252525]">
                            Donation Time
                          </p>
                          <p className="mt-1">
                            {request.donationTime || "Not specified"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Additional Information */}
                    {request.requestMessage && (
                      <div className="mt-5 rounded-lg bg-[#F5F0E8] p-3">
                        <p className="text-xs font-semibold text-[#7F1D1D]">
                          Additional Information
                        </p>

                        <p className="mt-1 text-sm leading-6 text-gray-600">
                          {request.requestMessage}
                        </p>
                      </div>
                    )}

                    {/* Accept Button */}
                    <div className="mt-auto pt-6">
                      <button
                        type="button"
                        disabled={
                          isOwnRequest || loadingId === requestId
                        }
                        onClick={() => handleAcceptRequest(request)}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#7F1D1D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#DC2626] disabled:cursor-not-allowed disabled:bg-gray-300"
                      >
                        {loadingId === requestId
                          ? "Accepting..."
                          : isOwnRequest
                            ? "Your Request"
                            : "I Want to Donate"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default DonationRequestsPage;
