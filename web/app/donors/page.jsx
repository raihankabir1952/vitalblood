"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Search,
  Droplet,
  MapPin,
  Users,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Download,
  LoaderCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import districtsJson from "@/data/districts.json";
import upazilasJson from "@/data/upazilas.json";
import { downloadDonorsPdf } from "@/lib/export-donors-pdf";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const PAGE_SIZE = 9;

const bloodGroups = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

const districts =
  districtsJson.find(
    (item) => item.type === "table" && item.name === "districts"
  )?.data || [];

const upazilas =
  upazilasJson.find(
    (item) => item.type === "table" && item.name === "upazilas"
  )?.data || [];

const defaultFilters = {
  name: "",
  bloodGroup: "ALL",
  district: "ALL",
  upazila: "ALL",
};

const DonorsPage = () => {
  const [donors, setDonors] = useState([]);
  const [filters, setFilters] = useState({ ...defaultFilters });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);

  const selectedDistrict = districts.find(
    (district) => district.name === filters.district
  );

  const upazilaOptions = selectedDistrict
    ? upazilas.filter(
        (upazila) => upazila.district_id === selectedDistrict.id
      )
    : [];

  const hasFilters =
    filters.name.trim() !== "" ||
    filters.bloodGroup !== "ALL" ||
    filters.district !== "ALL" ||
    filters.upazila !== "ALL";

  // Fetch donors whenever filters or pagination change
  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
        });

        if (filters.name.trim()) {
          params.set("name", filters.name.trim());
        }

        if (filters.bloodGroup !== "ALL") {
          params.set("bloodGroup", filters.bloodGroup);
        }

        if (filters.district !== "ALL") {
          params.set("district", filters.district);
        }

        if (filters.upazila !== "ALL") {
          params.set("upazila", filters.upazila);
        }

        const response = await fetch(
          `${API_URL}/users/donors?${params.toString()}`,
          { signal: controller.signal }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load donors.");
        }

        if (isMounted) {
          setDonors(data.donors || []);
          setPagination(
            data.pagination || {
              page,
              total: 0,
              totalPages: 0,
            }
          );
        }
      } catch (err) {
        if (err.name === "AbortError") return;

        console.error("Fetch donors error:", err);

        if (isMounted) {
          setDonors([]);
          setPagination({
            page,
            total: 0,
            totalPages: 0,
          });
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      isMounted = false;
      controller.abort();
      clearTimeout(timer);
    };
  }, [filters, page, refreshKey]);

  const handleFilterChange = (field, value) => {
    setIsLoading(true);
    setError("");

    setFilters((prev) => {
      const nextFilters = { ...prev, [field]: value };

      // Upazila options depend on the selected district
      if (field === "district") {
        nextFilters.upazila = "ALL";
      }

      return nextFilters;
    });

    setPage(1);
  };

  const handleResetFilters = () => {
    setIsLoading(true);
    setError("");
    setFilters({ ...defaultFilters });
    setPage(1);
  };

  const handlePageChange = (nextPage) => {
    setIsLoading(true);
    setError("");
    setPage(nextPage);
  };

  const handleRetry = () => {
    setIsLoading(true);
    setError("");
    setRefreshKey((prev) => prev + 1);
  };

  const handleDownloadPdf = async () => {
    if (donors.length === 0) {
      toast.error("No donors to export.");
      return;
    }

    setIsDownloading(true);

    try {
      await downloadDonorsPdf({
        donors,
        page,
        totalPages: pagination.totalPages || 1,
        total: pagination.total,
      });
    } catch (error) {
      console.error("Download donors PDF error:", error);
      toast.error("Failed to generate PDF. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  const totalPages = Math.max(1, pagination.totalPages);
  const firstDonor = (page - 1) * PAGE_SIZE + 1;
  const lastDonor = Math.min(page * PAGE_SIZE, pagination.total);
  const canDownloadPdf =
    !isLoading && !error && donors.length > 0 && !isDownloading;

  return (
    <main className="min-h-screen bg-[#F5F0E8] pb-16">
      {/* Hero Section */}
      <section className="relative flex min-h-[340px] items-center justify-center overflow-hidden px-5 pt-20 text-center">
        <Image
          src="/images/donors.png"
          alt="Blood donors banner"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-black/60" />

        <div className="relative z-10 mx-auto max-w-3xl py-12 text-white">
          <div className="mb-4 flex justify-center">
            <div className="rounded-full bg-white/15 p-4 backdrop-blur-sm">
              <HeartHandshake className="h-10 w-10" />
            </div>
          </div>

          <h1 className="text-3xl font-bold md:text-5xl">
            Find a Blood Donor
          </h1>

          <p className="mt-4 text-sm leading-7 text-white/90 md:text-base">
            Every drop counts. Find a donor and help save a life.
          </p>
        </div>
      </section>

      {/* Donors Section */}
      <section className="mx-auto -mt-8 max-w-7xl px-5 md:px-8">
        <div className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm md:p-8">
          <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-[#252525]">
                Available Donors
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Browse active donors and find the right match.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <span className="w-fit rounded-full bg-[#7F1D1D]/10 px-4 py-2 text-sm font-semibold text-[#7F1D1D]">
                {isLoading
                  ? "Loading donors..."
                  : `${pagination.total} Donor${
                      pagination.total === 1 ? "" : "s"
                    }`}
              </span>

              <Button
                type="button"
                onClick={handleDownloadPdf}
                disabled={!canDownloadPdf}
                className="h-10 w-full bg-[#7F1D1D] px-4 text-white hover:bg-[#DC2626] sm:w-auto"
              >
                {isDownloading ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                {isDownloading ? "Generating PDF..." : "Download PDF"}
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <label
                htmlFor="donor-search"
                className="text-xs font-semibold uppercase tracking-wide text-gray-500"
              >
                Search by Name
              </label>

              <div className="relative mt-1.5">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                <Input
                  id="donor-search"
                  type="search"
                  value={filters.name}
                  onChange={(event) =>
                    handleFilterChange("name", event.target.value)
                  }
                  placeholder="Search donor name..."
                  className="h-11 bg-white pl-10"
                />
              </div>
            </div>

            <div className="lg:col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Blood Group
              </label>

              <Select
                items={[
                  { label: "All Blood Groups", value: "ALL" },
                  ...bloodGroups.map((group) => ({
                    label: group,
                    value: group,
                  })),
                ]}
                value={filters.bloodGroup}
                onValueChange={(value) =>
                  handleFilterChange("bloodGroup", value)
                }
              >
                <SelectTrigger className="mt-1.5 h-11 w-full bg-white">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="ALL">All Blood Groups</SelectItem>

                  {bloodGroups.map((group) => (
                    <SelectItem key={group} value={group}>
                      {group}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="lg:col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                District
              </label>

              <Select
                items={[
                  { label: "All Districts", value: "ALL" },
                  ...districts.map((district) => ({
                    label: district.name,
                    value: district.name,
                  })),
                ]}
                value={filters.district}
                onValueChange={(value) =>
                  handleFilterChange("district", value)
                }
              >
                <SelectTrigger className="mt-1.5 h-11 w-full bg-white">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="ALL">All Districts</SelectItem>

                  {districts.map((district) => (
                    <SelectItem key={district.id} value={district.name}>
                      {district.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="lg:col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Upazila
              </label>

              <Select
                items={[
                  { label: "All Upazilas", value: "ALL" },
                  ...upazilaOptions.map((upazila) => ({
                    label: upazila.name,
                    value: upazila.name,
                  })),
                ]}
                value={filters.upazila}
                onValueChange={(value) =>
                  handleFilterChange("upazila", value)
                }
              >
                <SelectTrigger
                  disabled={!selectedDistrict}
                  className="mt-1.5 h-11 w-full bg-white"
                >
                  <SelectValue placeholder="Select district first" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="ALL">All Upazilas</SelectItem>

                  {upazilaOptions.map((upazila) => (
                    <SelectItem key={upazila.id} value={upazila.name}>
                      {upazila.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end lg:col-span-2">
              <Button
                type="button"
                variant="outline"
                disabled={!hasFilters}
                onClick={handleResetFilters}
                className="h-11 w-full border-[#7F1D1D]/20 text-[#7F1D1D] hover:bg-[#7F1D1D]/10"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Filters
              </Button>
            </div>
          </div>

          <div className="my-6 border-t border-gray-100" />

          {/* Loading */}
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-6"
                >
                  <div className="flex items-start justify-between">
                    <Skeleton className="h-20 w-20 rounded-full" />
                    <Skeleton className="h-7 w-16 rounded-full" />
                  </div>

                  <Skeleton className="mt-5 h-5 w-2/3" />
                  <Skeleton className="mt-3 h-4 w-1/2" />
                  <Skeleton className="mt-5 h-9 w-full" />
                </div>
              ))}
            </div>
          ) : error ? (
            /* Error */
            <div className="py-14 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
                <Droplet className="h-8 w-8 text-[#DC2626]" />
              </div>

              <h3 className="mt-5 text-lg font-bold text-[#252525]">
                Unable to load donors
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-red-600">
                {error}
              </p>

              <Button
                type="button"
                onClick={handleRetry}
                className="mt-4 bg-[#7F1D1D] text-white hover:bg-[#DC2626]"
              >
                Try Again
              </Button>
            </div>
          ) : donors.length === 0 ? (
            /* Empty */
            <div className="py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#7F1D1D]/10">
                <Users className="h-8 w-8 text-[#7F1D1D]" />
              </div>

              <h3 className="mt-5 text-lg font-bold text-[#252525]">
                No donors found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                Try changing your search or filters to find more donors.
              </p>

              {hasFilters && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleResetFilters}
                  className="mt-4 border-[#7F1D1D]/20 text-[#7F1D1D] hover:bg-[#7F1D1D]/10"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          ) : (
            /* Donor Cards */
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {donors.map((donor, index) => (
                <article
                  key={`${donor.name}-${index}`}
                  className="group relative overflow-hidden rounded-2xl border border-[#7F1D1D]/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#7F1D1D]/30 hover:shadow-xl"
                >
                  <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#7F1D1D] via-[#DC2626] to-[#FCA5A5] opacity-70" />

                  <div className="flex items-start justify-between gap-4">
                    <Avatar className="size-20 border-4 border-[#F5F0E8] shadow-sm">
                      {donor.image && (
                        <AvatarImage
                          src={donor.image}
                          alt={donor.name || "Donor"}
                        />
                      )}

                      <AvatarFallback className="bg-[#7F1D1D]/10 text-2xl font-bold text-[#7F1D1D]">
                        {donor.name?.charAt(0)?.toUpperCase() || "D"}
                      </AvatarFallback>
                    </Avatar>

                    <span className="rounded-full bg-[#DC2626] px-3 py-1 text-sm font-bold text-white shadow-sm">
                      {donor.bloodGroup || "N/A"}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-[#252525]">
                    {donor.name || "Unnamed Donor"}
                  </h3>

                  <div className="mt-3 flex items-start gap-2 text-sm text-gray-600">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7F1D1D]" />

                    <span>
                      {[donor.upazila, donor.district]
                        .filter(Boolean)
                        .join(", ") || "Location not specified"}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center gap-2 rounded-lg bg-[#F5F0E8] px-3 py-2 text-xs font-semibold text-[#7F1D1D]">
                    <Droplet className="h-4 w-4 fill-[#DC2626] text-[#DC2626]" />
                    Active donor
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!isLoading && !error && pagination.total > 0 && (
            <div className="mt-8 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-semibold text-[#252525]">
                  {firstDonor}–{lastDonor}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-[#252525]">
                  {pagination.total}
                </span>{" "}
                donors
              </p>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => handlePageChange(page - 1)}
                  className="border-[#7F1D1D]/20 text-[#7F1D1D]"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>

                <span className="px-2 text-sm font-medium text-gray-600">
                  Page {page} of {totalPages}
                </span>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => handlePageChange(page + 1)}
                  className="border-[#7F1D1D]/20 text-[#7F1D1D]"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default DonorsPage;
