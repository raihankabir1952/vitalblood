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
    <main className="min-h-screen bg-page pb-20">
      {/* Hero Section */}
      <section className="relative flex min-h-[380px] items-center justify-center overflow-hidden px-5 pb-20 pt-32 text-center">
        <Image
          src="/images/donors.png"
          alt="Blood donors banner"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-br from-[#2A0808]/85 via-[#7F1D1D]/75 to-[#1A0505]/85" />
        <div className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-brand-accent/25 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/90 backdrop-blur-sm">
            <Droplet className="h-3.5 w-3.5 fill-brand-soft text-brand-soft" />
            VitalBlood Donor Network
          </span>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
            Find a Blood Donor
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/85 md:text-base">
            Every drop counts. Find a donor and help save a life.
          </p>

          <div className="mx-auto mt-7 flex max-w-md flex-wrap items-center justify-center gap-2.5 text-xs font-medium text-white/80 sm:text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-3.5 py-1.5 backdrop-blur-sm">
              <HeartHandshake className="h-3.5 w-3.5" />
              Active donor network
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-3.5 py-1.5 backdrop-blur-sm">
              <MapPin className="h-3.5 w-3.5" />
              Location-based search
            </span>
          </div>
        </div>
      </section>

      {/* Donors Section */}
      <section className="mx-auto -mt-12 max-w-7xl px-5 md:px-8">
        <div className="rounded-3xl border border-brand/10 bg-surface p-5 shadow-xl shadow-brand/5 sm:p-7 md:p-8">
          <div className="mb-7 flex flex-col gap-5 border-b border-brand/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-accent-fill" />
                Donor Directory
              </span>

              <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Available Donors
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
                Browse active donors and find the right match.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-brand/10 bg-soft px-4 py-2.5 text-sm font-semibold text-brand">
                <Users className="h-4 w-4" />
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
                className="h-11 w-full rounded-xl bg-brand-fill px-5 font-semibold text-white shadow-sm shadow-brand/20 transition-all hover:-translate-y-0.5 hover:bg-brand-accent-fill hover:shadow-md disabled:hover:translate-y-0 sm:w-auto"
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
          <div className="rounded-2xl border border-brand/10 bg-soft/60 p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-brand">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand/10">
                <Search className="h-3.5 w-3.5" />
              </span>
              Search &amp; Filter Donors
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <label
                  htmlFor="donor-search"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-brand/70"
                >
                  Search by Name
                </label>

                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand/45" />

                  <Input
                    id="donor-search"
                    type="search"
                    value={filters.name}
                    onChange={(event) =>
                      handleFilterChange("name", event.target.value)
                    }
                    placeholder="Search donor name..."
                    className="h-11 rounded-xl border-brand/15 bg-surface pl-10 shadow-sm transition-colors focus-visible:border-brand/40 focus-visible:ring-brand/15"
                  />
                </div>
              </div>

              <div className="lg:col-span-2">
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-brand/70">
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
                  <SelectTrigger className="h-11 w-full rounded-xl border-brand/15 bg-surface shadow-sm hover:border-brand/30">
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
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-brand/70">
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
                  <SelectTrigger className="h-11 w-full rounded-xl border-brand/15 bg-surface shadow-sm hover:border-brand/30">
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
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-brand/70">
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
                    className="h-11 w-full rounded-xl border-brand/15 bg-surface shadow-sm hover:border-brand/30"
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
                  className="h-11 w-full rounded-xl border-brand/15 bg-surface text-brand shadow-sm hover:bg-brand-fill hover:text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Filters
                </Button>
              </div>
            </div>
          </div>

          <div className="my-7 h-px bg-gradient-to-r from-transparent via-brand/10 to-transparent" />

          {/* Loading */}
          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="relative overflow-hidden rounded-2xl border border-brand/10 bg-surface p-6 shadow-sm"
                >
                  <div className="absolute inset-x-0 top-0 h-1.5 bg-brand/10" />

                  <div className="flex items-start justify-between gap-4">
                    <Skeleton className="h-20 w-20 rounded-full bg-brand/10" />
                    <Skeleton className="h-8 w-16 rounded-full bg-brand/10" />
                  </div>

                  <Skeleton className="mt-5 h-5 w-2/3 bg-brand/10" />
                  <Skeleton className="mt-3 h-10 w-full rounded-xl bg-soft" />
                  <Skeleton className="mt-5 h-10 w-full rounded-xl bg-soft" />
                </div>
              ))}
            </div>
          ) : error ? (
            /* Error */
            <div className="rounded-2xl border border-dashed border-brand-accent/25 bg-brand-accent/[0.03] px-6 py-14 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-accent/10 text-brand-accent ring-1 ring-brand-accent/15">
                <Droplet className="h-8 w-8" />
              </div>

              <h3 className="mt-5 text-xl font-bold text-ink">
                Unable to load donors
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-brand-accent">
                {error}
              </p>

              <Button
                type="button"
                onClick={handleRetry}
                className="mt-5 h-10 rounded-xl bg-brand-fill px-5 font-semibold text-white shadow-sm transition hover:bg-brand-accent-fill"
              >
                Try Again
              </Button>
            </div>
          ) : donors.length === 0 ? (
            /* Empty */
            <div className="rounded-2xl border border-dashed border-brand/15 bg-soft/50 px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface text-brand shadow-sm ring-1 ring-brand/10">
                <Users className="h-8 w-8" />
              </div>

              <h3 className="mt-5 text-xl font-bold text-ink">
                No donors found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
                Try changing your search or filters to find more donors.
              </p>

              {hasFilters && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleResetFilters}
                  className="mt-5 h-10 rounded-xl border-brand/20 bg-surface px-5 text-brand hover:bg-brand-fill hover:text-white"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          ) : (
            /* Donor Cards */
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {donors.map((donor, index) => (
                <article
                  key={`${donor.name}-${index}`}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-brand/10 bg-surface p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/20 hover:shadow-xl hover:shadow-brand/10"
                >
                  <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-brand-fill via-brand-accent-fill to-brand-soft" />

                  <div className="flex items-start justify-between gap-4">
                    <Avatar className="size-20 border-4 border-soft shadow-sm transition-transform duration-300 group-hover:scale-[1.03]">
                      {donor.image && (
                        <AvatarImage
                          src={donor.image}
                          alt={donor.name || "Donor"}
                        />
                      )}

                      <AvatarFallback className="bg-gradient-to-br from-brand-fill/10 to-brand-accent-fill/10 text-2xl font-bold text-brand">
                        {donor.name?.charAt(0)?.toUpperCase() || "D"}
                      </AvatarFallback>
                    </Avatar>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-brand-accent-fill to-brand-fill-strong px-3 py-1.5 text-sm font-bold text-white shadow-sm">
                      <Droplet className="h-3.5 w-3.5 fill-white/80" />
                      {donor.bloodGroup || "N/A"}
                    </span>
                  </div>

                  <h3 className="mt-5 break-words text-lg font-bold text-ink">
                    {donor.name || "Unnamed Donor"}
                  </h3>

                  <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-soft/70 px-3 py-2.5 text-sm leading-relaxed text-ink-muted-strong">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />

                    <span>
                      {[donor.upazila, donor.district]
                        .filter(Boolean)
                        .join(", ") || "Location not specified"}
                    </span>
                  </div>

                  <div className="mt-auto pt-5">
                    <div className="flex items-center gap-2 rounded-xl border border-brand/10 bg-soft px-3.5 py-2.5 text-xs font-semibold text-brand">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-surface shadow-sm ring-1 ring-brand/10">
                        <Droplet className="h-3.5 w-3.5 fill-brand-accent text-brand-accent" />
                      </span>
                      Active donor
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          {!isLoading && !error && pagination.total > 0 && (
            <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-brand/10 bg-soft/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-sm text-ink-muted-strong">
                Showing{" "}
                <span className="font-semibold text-brand">
                  {firstDonor}–{lastDonor}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-brand">
                  {pagination.total}
                </span>{" "}
                donors
              </p>

              <div className="flex w-full flex-wrap items-center justify-center gap-2 sm:w-auto sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => handlePageChange(page - 1)}
                  className="h-9 rounded-xl border-brand/15 bg-surface px-3 text-brand shadow-sm hover:bg-brand-fill hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>

                <span className="rounded-lg bg-surface px-3 py-2 text-sm font-semibold text-brand shadow-sm ring-1 ring-brand/10">
                  Page {page} of {totalPages}
                </span>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => handlePageChange(page + 1)}
                  className="h-9 rounded-xl border-brand/15 bg-surface px-3 text-brand shadow-sm hover:bg-brand-fill hover:text-white"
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
