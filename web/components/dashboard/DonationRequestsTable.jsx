
"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Eye,
  Pencil,
  Trash2,
  Inbox,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

import { DonationStatusBadge } from "@/components/dashboard/StatusBadge";
import {
  DONATION_STATUSES,
  STATUS_LABELS,
} from "@/lib/donation-constants";

const PAGE_SIZE = 5;

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (time) => {
  if (!time) return "—";

  const [hours, minutes] = time.split(":");
  const parsed = new Date();

  parsed.setHours(Number(hours), Number(minutes), 0, 0);

  if (Number.isNaN(parsed.getTime())) return time;

  return parsed.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
};

const DonationRequestsTable = ({
  requests,
  role,
  onDelete,
  onStatusChange,
  detailBasePath,
  editBasePath = null,
  emptyAction = null,
  isBlocked = false,
}) => {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);

  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const isDonor = role === "DONOR";
  const isAdmin = role === "ADMIN";
  const isVolunteer = role === "VOLUNTEER";

  const volunteerStatuses = ["PENDING", "INPROGRESS"];

  const filteredRequests =
    statusFilter === "ALL"
      ? requests
      : requests.filter((request) => request.status === statusFilter);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRequests.length / PAGE_SIZE)
  );

  const safePage = Math.min(page, totalPages);

  const paginatedRequests = filteredRequests.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleFilterChange = (status) => {
    setStatusFilter(status);
    setPage(1);
  };

  // Open status confirmation dialog
  const handleStatusUpdate = (request, newStatus) => {
    if (isBlocked || newStatus === request.status) return;

    setStatusTarget({
      request,
      newStatus,
    });
  };

  // Confirm status update
  const confirmStatusUpdate = async () => {
    if (!statusTarget || isUpdatingStatus || isBlocked) return;

    const { request, newStatus } = statusTarget;

    try {
      setIsUpdatingStatus(true);

      await onStatusChange?.(request.id, newStatus);

      toast.success(
        `Status updated to ${STATUS_LABELS[newStatus]}.`
      );

      setStatusTarget(null);
    } catch (error) {
      toast.error(
        error.message || "Failed to update donation status."
      );
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Delete donation request
  const confirmDelete = async () => {
    if (!deleteTarget || isBlocked) return;

    try {
      await onDelete?.(deleteTarget.id);

      toast.success("Donation request deleted successfully.");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(
        error.message || "Failed to delete donation request."
      );
    }
  };

  const iconLinkClass =
    "inline-flex h-8 w-8 items-center justify-center rounded-lg transition";

  return (
    <div className="rounded-2xl border border-brand/10 bg-surface shadow-sm">
      {/* Status filter */}
      <div className="flex flex-col gap-3 border-b border-brand/10 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-medium text-ink-muted-strong">
            Filter by status:
          </span>

          {["ALL", ...DONATION_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => handleFilterChange(status)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                statusFilter === status
                  ? "border-brand bg-brand-fill text-white"
                  : "border-brand/20 bg-surface text-brand hover:bg-brand/10"
              }`}
            >
              {status === "ALL" ? "All" : STATUS_LABELS[status]}
            </button>
          ))}
        </div>

        <p className="text-sm text-ink-muted">
          {filteredRequests.length} request
          {filteredRequests.length === 1 ? "" : "s"} found
        </p>
      </div>

      {filteredRequests.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 text-brand">
            <Inbox className="h-8 w-8" />
          </div>

          <h3 className="mt-4 text-lg font-semibold text-ink">
            No donation requests found
          </h3>

          <p className="mt-1 max-w-sm text-sm text-ink-muted">
            {statusFilter === "ALL"
              ? "There are no donation requests to show right now."
              : `There are no requests with the "${STATUS_LABELS[statusFilter]}" status.`}
          </p>

          {emptyAction && !isBlocked && (
            <Link
              href={emptyAction.href}
              className="mt-5 rounded-lg bg-brand-fill px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-accent-fill"
            >
              {emptyAction.label}
            </Link>
          )}
        </div>
      ) : (
        <>
          <Table className="min-w-[1050px]">
            <TableHeader>
              <TableRow className="bg-soft/60 hover:bg-soft/60">
                <TableHead className="px-4 font-semibold text-brand">
                  Recipient Name
                </TableHead>

                <TableHead className="px-4 font-semibold text-brand">
                  Recipient Location
                </TableHead>

                <TableHead className="px-4 font-semibold text-brand">
                  Donation Date
                </TableHead>

                <TableHead className="px-4 font-semibold text-brand">
                  Donation Time
                </TableHead>

                <TableHead className="px-4 font-semibold text-brand">
                  Blood Group
                </TableHead>

                <TableHead className="px-4 font-semibold text-brand">
                  Donation Status
                </TableHead>

                <TableHead className="px-4 font-semibold text-brand">
                  Donor Information
                </TableHead>

                <TableHead className="px-4 text-right font-semibold text-brand">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginatedRequests.map((request) => {
                const isInProgress = request.status === "INPROGRESS";

                const donor = request.donor || {
                  name: request.donorName,
                  email: request.donorEmail,
                  bloodGroup: request.donorBloodGroup,
                  district: request.donorDistrict,
                  upazila: request.donorUpazila,
                };

                const donorName = request.donorName || request.donor?.name;

                const hasDonorInfo = Boolean(
                  donor &&
                    (donor.name ||
                      donor.email ||
                      donor.bloodGroup ||
                      donor.district ||
                      donor.upazila)
                );

                return (
                  <TableRow key={request.id} className="align-top">
                    <TableCell className="px-4 py-4 font-semibold text-ink">
                      {request.recipientName}
                    </TableCell>

                    <TableCell className="px-4 py-4 whitespace-normal text-ink-muted-strong">
                      <p>{request.recipientDistrict}</p>
                      <p className="text-xs text-ink-muted">
                        {request.recipientUpazila}
                      </p>
                    </TableCell>

                    <TableCell className="px-4 py-4 text-ink-muted-strong">
                      {formatDate(request.donationDate)}
                    </TableCell>

                    <TableCell className="px-4 py-4 text-ink-muted-strong">
                      {formatTime(request.donationTime)}
                    </TableCell>

                    <TableCell className="px-4 py-4">
                      <span className="inline-flex rounded-full bg-brand-accent-fill px-3 py-1 text-xs font-bold text-white">
                        {request.bloodGroup}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-4">
                      <DonationStatusBadge status={request.status} />
                    </TableCell>

                    <TableCell className="px-4 py-4 whitespace-normal">
                      {isDonor ? (
                        donorName ? (
                          <span className="text-sm font-semibold text-ink">
                            {donorName}
                          </span>
                        ) : (
                          <span className="text-sm text-ink-subtle">
                            Not assigned
                          </span>
                        )
                      ) : hasDonorInfo ? (
                        <div className="min-w-[170px] space-y-1 text-sm">
                          <p className="font-semibold text-ink">
                            {donor.name || "—"}
                          </p>

                          <p className="break-all text-xs text-ink-muted-strong">
                            {donor.email || "—"}
                          </p>

                          <div className="flex flex-wrap items-center gap-1.5 text-xs">
                            <span className="inline-flex rounded-full bg-brand-accent/10 px-2 py-0.5 font-semibold text-brand">
                              {donor.bloodGroup || "—"}
                            </span>

                            <span className="text-ink-muted-strong">
                              {donor.district || "—"}
                              {donor.upazila ? `, ${donor.upazila}` : ""}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-sm text-ink-subtle">
                          No donor assigned
                        </span>
                      )}
                    </TableCell>

                    <TableCell className="px-4 py-4">
                      <div className="flex flex-col items-end gap-2">
                        {isBlocked && (
                          <span className="text-xs text-ink-subtle">
                            View only
                          </span>
                        )}

                        {/* Admin status update */}
                        {isAdmin && !isBlocked && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-ink-muted">
                              Update:
                            </span>

                            <Select
                              items={DONATION_STATUSES.map((status) => ({
                                label: STATUS_LABELS[status],
                                value: status,
                              }))}
                              value={request.status}
                              onValueChange={(value) =>
                                handleStatusUpdate(request, value)
                              }
                            >
                              <SelectTrigger
                                size="sm"
                                aria-label="Update donation status"
                                className="w-32 bg-surface"
                              >
                                <SelectValue />
                              </SelectTrigger>

                              <SelectContent>
                                {DONATION_STATUSES.map((status) => (
                                  <SelectItem key={status} value={status}>
                                    {STATUS_LABELS[status]}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}

                        {/* Volunteer status update */}
                        {isVolunteer &&
                          !isBlocked &&
                          (request.status === "PENDING" || isInProgress) && (
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-ink-muted">
                                Update:
                              </span>

                              <Select
                                items={volunteerStatuses.map((status) => ({
                                  label: STATUS_LABELS[status],
                                  value: status,
                                }))}
                                value={request.status}
                                onValueChange={(value) =>
                                  handleStatusUpdate(request, value)
                                }
                              >
                                <SelectTrigger
                                  size="sm"
                                  aria-label="Update donation status"
                                  className="w-32 bg-surface"
                                >
                                  <SelectValue />
                                </SelectTrigger>

                                <SelectContent>
                                  {volunteerStatuses.map((status) => (
                                    <SelectItem key={status} value={status}>
                                      {STATUS_LABELS[status]}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}

                        {isVolunteer &&
                          !isBlocked &&
                          request.status !== "PENDING" &&
                          !isInProgress && (
                            <span className="text-xs text-ink-subtle">
                              No status action
                            </span>
                          )}

                        {/* Row actions */}
                        <div className="flex items-center gap-1">
                          <Link
                            href={`${detailBasePath}/${request.id}`}
                            aria-label="View request details"
                            title="View"
                            className={`${iconLinkClass} text-brand hover:bg-brand/10`}
                          >
                            <Eye className="h-4 w-4" />
                          </Link>

                          {(isDonor || isAdmin) &&
                            editBasePath &&
                            !isBlocked && (
                              <Link
                                href={`${editBasePath}/${request.id}`}
                                aria-label="Edit request"
                                title="Edit"
                                className={`${iconLinkClass} text-info hover:bg-info-soft/60`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Link>
                            )}

                          {(isDonor || isAdmin) &&
                            onDelete &&
                            !isBlocked && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(request)}
                                aria-label="Delete request"
                                title="Delete"
                                className={`${iconLinkClass} text-brand-accent hover:bg-brand-accent/10`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {/* Pagination */}
          <div className="flex flex-col gap-3 border-t border-brand/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-muted">
              Showing{" "}
              <span className="font-semibold text-ink">
                {paginatedRequests.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-ink">
                {filteredRequests.length}
              </span>{" "}
              requests
            </p>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setPage(safePage - 1)}
                className="border-brand/20 text-brand"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>

              <span className="px-2 text-sm font-medium text-ink-muted-strong">
                Page {safePage} of {totalPages}
              </span>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage(safePage + 1)}
                className="border-brand/20 text-brand"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Status confirmation dialog */}
      <AlertDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open && !isUpdatingStatus) {
            setStatusTarget(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Confirm status update?
            </AlertDialogTitle>

            <AlertDialogDescription>
              Are you sure you want to change the status of{" "}
              <span className="font-semibold text-ink">
                {statusTarget?.request?.recipientName}
              </span>{" "}
              from{" "}
              <span className="font-semibold">
                {statusTarget?.request?.status
                  ? STATUS_LABELS[statusTarget.request.status]
                  : ""}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-brand">
                {statusTarget?.newStatus
                  ? STATUS_LABELS[statusTarget.newStatus]
                  : ""}
              </span>
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUpdatingStatus}>
              Cancel
            </AlertDialogCancel>

            <Button
              type="button"
              disabled={isUpdatingStatus}
              onClick={confirmStatusUpdate}
              className="bg-brand-fill text-white hover:bg-brand-fill-deeper"
            >
              {isUpdatingStatus ? "Updating..." : "Confirm"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete confirmation dialog */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete donation request?
            </AlertDialogTitle>

            <AlertDialogDescription>
              This will permanently remove the request for{" "}
              <span className="font-semibold text-ink">
                {deleteTarget?.recipientName}
              </span>
              . This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>

            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-brand-accent-fill text-white hover:bg-brand-fill-strong"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default DonationRequestsTable;
