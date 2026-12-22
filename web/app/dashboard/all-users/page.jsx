
"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  MoreVertical,
  Ban,
  CheckCircle2,
  HeartHandshake,
  ShieldCheck,
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";

import { useSession } from "@/lib/auth-client";
import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import RoleGuardMessage from "@/components/dashboard/RoleGuardMessage";
import { RoleBadge, UserStatusBadge } from "@/components/dashboard/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const PAGE_SIZE = 10;

const FILTERS = [
  { label: "All", value: "ALL" },
  { label: "Active", value: "ACTIVE" },
  { label: "Blocked", value: "BLOCKED" },
];

// Build a compact list of page numbers with ellipses for large page counts
const getPageNumbers = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = [1];

  if (currentPage > 3) {
    pages.push("left-ellipsis");
  }

  const startPage = Math.max(2, currentPage - 1);
  const endPage = Math.min(totalPages - 1, currentPage + 1);

  for (let pageNumber = startPage; pageNumber <= endPage; pageNumber += 1) {
    pages.push(pageNumber);
  }

  if (currentPage < totalPages - 2) {
    pages.push("right-ellipsis");
  }

  pages.push(totalPages);

  return pages;
};

const ACTION_CONFIG = {
  BLOCK: {
    title: "Block this user?",
    confirmLabel: "Block User",
    description:
      "Blocked users can browse information, but all data-changing actions will be disabled.",
    confirmClass: "bg-brand-accent-fill text-white hover:bg-brand-fill-strong",
    success: "User blocked successfully.",
  },
  UNBLOCK: {
    title: "Unblock this user?",
    confirmLabel: "Unblock User",
    description:
      "This user will regain access to their normal VitalBlood account features.",
    confirmClass: "bg-brand-fill text-white hover:bg-brand-fill/90",
    success: "User unblocked successfully.",
  },
  MAKE_VOLUNTEER: {
    title: "Make this user a volunteer?",
    confirmLabel: "Make Volunteer",
    description:
      "This user will be able to view all donation requests and update their status.",
    confirmClass: "bg-brand-fill text-white hover:bg-brand-fill/90",
    success: "User role updated to Volunteer (demo only).",
  },
  MAKE_ADMIN: {
    title: "Make this user an admin?",
    confirmLabel: "Make Admin",
    description:
      "Admins can manage users and all blood donation requests across the platform.",
    confirmClass: "bg-brand-fill text-white hover:bg-brand-fill/90",
    success: "User role updated to Admin (demo only).",
  },
};

// Validate image URL
const getValidImageUrl = (image) => {
  if (typeof image !== "string") return "";

  const trimmedImage = image.trim();

  if (!trimmedImage) return "";

  try {
    const url = new URL(trimmedImage);

    if (url.protocol === "http:" || url.protocol === "https:") {
      return trimmedImage;
    }
  } catch {
    return "";
  }

  return "";
};

// Get first letter of user's name
const getAvatarFallback = (name) => {
  if (typeof name !== "string") return "U";

  const trimmedName = name.trim();

  return trimmedName ? trimmedName.charAt(0).toUpperCase() : "U";
};

const AllUsersPage = () => {
  const { data: session, isPending } = useSession();
  const role = (session?.user?.role || "").toUpperCase();
  const isBlocked =
    (session?.user?.status || "").toUpperCase() === "BLOCKED";

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });
  const [refreshKey, setRefreshKey] = useState(0);
  const [pendingAction, setPendingAction] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Fetch paginated users from backend whenever filters, search, or page change
  useEffect(() => {
    if (isPending) return;

    if (role !== "ADMIN") {
      return;
    }

    const controller = new AbortController();
    let isMounted = true;
    let isAdjustingPage = false;

    const timer = setTimeout(async () => {
      try {
        const token = sessionStorage.getItem("accessToken");

        if (!token) {
          throw new Error("Please login again.");
        }

        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
        });

        if (statusFilter !== "ALL") {
          params.set("status", statusFilter);
        }

        if (search.trim()) {
          params.set("search", search.trim());
        }

        const response = await fetch(
          `${API_URL}/users/all-users?${params.toString()}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch users.");
        }

        const nextPagination = data.pagination || {
          page,
          limit: PAGE_SIZE,
          total: 0,
          totalPages: 0,
        };

        // Move back to the last valid page if the current page no longer exists
        if (nextPagination.totalPages > 0 && page > nextPagination.totalPages) {
          isAdjustingPage = true;
          setLoading(true);
          setPage(nextPagination.totalPages);
          return;
        }

        if (isMounted) {
          const formattedUsers = (data.users || []).map((user) => ({
            ...user,
            id: user._id?.toString(),
          }));

          setUsers(formattedUsers);
          setPagination(nextPagination);
          setError("");
        }
      } catch (err) {
        if (err.name === "AbortError") return;

        console.error("Fetch users error:", err);

        if (isMounted) {
          setUsers([]);
          setPagination({
            page: 1,
            limit: PAGE_SIZE,
            total: 0,
            totalPages: 0,
          });
          setError(err.message || "Failed to fetch users.");
          toast.error(err.message || "Failed to fetch users.");
        }
      } finally {
        if (isMounted && !isAdjustingPage) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      isMounted = false;
      controller.abort();
      clearTimeout(timer);
    };
  }, [isPending, role, page, statusFilter, search, refreshKey]);

  if (isPending) {
    return <p className="p-6 text-ink-muted">Loading...</p>;
  }

  if (role !== "ADMIN") {
    return (
      <RoleGuardMessage
        title="Admin access only"
        description="User management is available for admin accounts only."
      />
    );
  }

  const totalPages = Math.max(1, pagination.totalPages);
  const currentPage = Math.min(page, totalPages);
  const totalUsers = pagination.total || 0;
  const firstUser =
    totalUsers === 0
      ? 0
      : Math.min((currentPage - 1) * PAGE_SIZE + 1, totalUsers);
  const lastUser = Math.min(currentPage * PAGE_SIZE, totalUsers);
  const pageNumbers = getPageNumbers(currentPage, totalPages);
  const hasActiveFilters =
    search.trim() !== "" || statusFilter !== "ALL";

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
    setError("");
    setLoading(true);
  };

  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
    setPage(1);
    setError("");
    setLoading(true);
  };

  const handlePageChange = (nextPage) => {
    if (
      loading ||
      nextPage < 1 ||
      nextPage > totalPages ||
      nextPage === currentPage
    ) {
      return;
    }

    setError("");
    setLoading(true);
    setPage(nextPage);
  };

  const handleRetry = () => {
    setError("");
    setLoading(true);
    setRefreshKey((prev) => prev + 1);
  };

  // Confirm block/unblock or role change action
  const confirmAction = async () => {
    if (!pendingAction || isUpdating || isBlocked) return;

    const { type, user } = pendingAction;

    // Keep existing local demo behavior for role changes
    if (type === "MAKE_VOLUNTEER" || type === "MAKE_ADMIN") {
      setUsers((prev) =>
        prev.map((item) => {
          if (item.id !== user.id) return item;

          if (type === "MAKE_VOLUNTEER") {
            return { ...item, role: "VOLUNTEER" };
          }

          if (type === "MAKE_ADMIN") {
            return { ...item, role: "ADMIN" };
          }

          return item;
        })
      );

      toast.success(ACTION_CONFIG[type].success);
      setPendingAction(null);
      return;
    }

    const nextStatus = type === "BLOCK" ? "BLOCKED" : "ACTIVE";

    setIsUpdating(true);

    try {
      const token = sessionStorage.getItem("accessToken");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(`${API_URL}/users/${user.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: nextStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update user status.");
      }

      const confirmedStatus = data.user?.status || nextStatus;

      setUsers((prev) =>
        prev.map((item) =>
          item.id === user.id ? { ...item, status: confirmedStatus } : item
        )
      );

      toast.success(
        data.message || ACTION_CONFIG[type]?.success || "User status updated."
      );
      setPendingAction(null);

      // Refetch so pagination and status filters stay accurate
      setLoading(true);
      setRefreshKey((prev) => prev + 1);
    } catch (error) {
      console.error("Update user status error:", error);
      toast.error(error.message || "Failed to update user status.");
    } finally {
      setIsUpdating(false);
    }
  };

  const config = pendingAction
    ? ACTION_CONFIG[pendingAction.type]
    : null;

  return (
    <div className="mx-auto max-w-7xl pb-24">
      <DashboardPageHeader
        title="All Users"
        description="View and manage all registered users on VitalBlood."
      />

      <div className="rounded-2xl border border-brand/10 bg-surface shadow-sm">
        {/* Search and status filters */}
        <div className="flex flex-col gap-4 border-b border-brand/10 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand/50" />

              <Input
                type="search"
                value={search}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Search name or email..."
                aria-label="Search users by name or email"
                className="h-9 rounded-lg border-brand/20 bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle focus-visible:border-brand focus-visible:ring-brand/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-sm font-medium text-ink-muted-strong">
                Filter by status:
              </span>

              {FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => handleStatusFilterChange(filter.value)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    statusFilter === filter.value
                      ? "border-brand bg-brand-fill text-white"
                      : "border-brand/20 bg-surface text-brand hover:bg-brand/10"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <p className="shrink-0 text-sm text-ink-muted">
            {loading
              ? "Loading users..."
              : `${totalUsers} user${totalUsers === 1 ? "" : "s"} found`}
          </p>
        </div>

        {loading ? (
          <div
            role="status"
            className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center"
          >
            <LoaderCircle className="h-6 w-6 animate-spin text-brand" />
            <p className="text-sm text-ink-muted">Loading users...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-danger-soft text-danger">
              <Users className="h-8 w-8" />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-ink">
              Unable to load users
            </h3>

            <p className="mt-1 text-sm text-ink-muted">{error}</p>

            <Button
              type="button"
              onClick={handleRetry}
              className="mt-5 rounded-lg bg-brand-fill px-5 text-white hover:bg-brand-accent-fill"
            >
              Try Again
            </Button>
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 text-brand">
              <Users className="h-8 w-8" />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-ink">
              No users found
            </h3>

            <p className="mt-1 text-sm text-ink-muted">
              {hasActiveFilters
                ? "Try adjusting your search or status filter."
                : "There are no registered users yet."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-[850px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="px-4">User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {users.map((user) => {
                  const isActive = user.status === "ACTIVE";
                  const isAdmin = user.role === "ADMIN";
                  const imageUrl = getValidImageUrl(user.image);
                  const fallbackLetter = getAvatarFallback(user.name);

                  return (
                    <TableRow key={user.id}>
                      <TableCell className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar
                            size="lg"
                            className="ring-2 ring-brand/10"
                          >
                            {imageUrl && (
                              <AvatarImage
                                src={imageUrl}
                                alt={user.name || "User"}
                              />
                            )}

                            <AvatarFallback className="bg-brand-fill font-semibold text-white">
                              {fallbackLetter}
                            </AvatarFallback>
                          </Avatar>

                          <span className="font-medium text-ink">
                            {user.name || "Unknown User"}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="text-ink-muted-strong">
                        {user.email || "N/A"}
                      </TableCell>

                      <TableCell>
                        <RoleBadge role={user.role} />
                      </TableCell>

                      <TableCell>
                        <UserStatusBadge status={user.status} />
                      </TableCell>

                      <TableCell className="text-right">
                        {isBlocked ? (
                          <span className="text-xs text-ink-subtle">
                            View only
                          </span>
                        ) : (
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-ink-muted hover:bg-elevated hover:text-brand"
                              aria-label={`Actions for ${user.name}`}
                            >
                              <MoreVertical className="h-5 w-5" />
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end" className="w-52">
                              <DropdownMenuGroup>
                                <DropdownMenuLabel>
                                  Manage User
                                </DropdownMenuLabel>

                                <DropdownMenuSeparator />

                                {!isAdmin && (
                                  <DropdownMenuItem
                                    onClick={() =>
                                      setPendingAction({
                                        type: isActive ? "BLOCK" : "UNBLOCK",
                                        user,
                                      })
                                    }
                                  >
                                    {isActive ? (
                                      <Ban className="mr-2 h-4 w-4" />
                                    ) : (
                                      <CheckCircle2 className="mr-2 h-4 w-4" />
                                    )}

                                    {isActive ? "Block User" : "Unblock User"}
                                  </DropdownMenuItem>
                                )}

                                {user.role === "DONOR" && (
                                  <DropdownMenuItem
                                    onClick={() =>
                                      setPendingAction({
                                        type: "MAKE_VOLUNTEER",
                                        user,
                                      })
                                    }
                                  >
                                    <HeartHandshake className="mr-2 h-4 w-4" />
                                    Make Volunteer
                                  </DropdownMenuItem>
                                )}

                                {(user.role === "DONOR" ||
                                  user.role === "VOLUNTEER") && (
                                  <DropdownMenuItem
                                    onClick={() =>
                                      setPendingAction({
                                        type: "MAKE_ADMIN",
                                        user,
                                      })
                                    }
                                  >
                                    <ShieldCheck className="mr-2 h-4 w-4" />
                                    Make Admin
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuGroup>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {!loading && !error && totalUsers > 0 && (
          <div className="flex flex-col gap-4 border-t border-brand/10 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-muted">
              Showing{" "}
              <span className="font-semibold text-ink">
                {firstUser}–{lastUser}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-ink">{totalUsers}</span>{" "}
              user{totalUsers === 1 ? "" : "s"}
            </p>

            <nav
              aria-label="Users pagination"
              className="flex flex-wrap items-center justify-center gap-2 sm:justify-end"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading || currentPage <= 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="h-9 rounded-xl border-brand/15 bg-surface px-3 text-brand shadow-sm hover:bg-brand-fill hover:text-white dark:border-brand/15 dark:bg-surface dark:hover:bg-brand-fill dark:hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {pageNumbers.map((pageNumber) =>
                  typeof pageNumber === "string" ? (
                    <span
                      key={pageNumber}
                      aria-hidden="true"
                      className="px-1 text-sm font-semibold text-ink-subtle"
                    >
                      …
                    </span>
                  ) : (
                    <Button
                      key={pageNumber}
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={loading}
                      aria-current={
                        currentPage === pageNumber ? "page" : undefined
                      }
                      aria-label={`Go to page ${pageNumber}`}
                      onClick={() => handlePageChange(pageNumber)}
                      className={`h-9 min-w-9 rounded-xl px-2.5 shadow-sm ${
                        currentPage === pageNumber
                          ? "border-transparent bg-brand-fill text-white hover:bg-brand-fill hover:text-white dark:border-transparent dark:bg-brand-fill dark:text-white dark:hover:bg-brand-fill dark:hover:text-white"
                          : "border-brand/15 bg-surface text-brand hover:bg-brand-fill hover:text-white dark:border-brand/15 dark:bg-surface dark:hover:bg-brand-fill dark:hover:text-white"
                      }`}
                    >
                      {pageNumber}
                    </Button>
                  )
                )}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading || currentPage >= totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="h-9 rounded-xl border-brand/15 bg-surface px-3 text-brand shadow-sm hover:bg-brand-fill hover:text-white dark:border-brand/15 dark:bg-surface dark:hover:bg-brand-fill dark:hover:text-white"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </nav>
          </div>
        )}
      </div>

      {/* Confirmation dialog */}
      <AlertDialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open && !isUpdating) setPendingAction(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{config?.title}</AlertDialogTitle>

            <AlertDialogDescription>
              <span className="font-semibold text-ink">
                {pendingAction?.user?.name}
              </span>{" "}
              ({pendingAction?.user?.email}). {config?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUpdating}>Cancel</AlertDialogCancel>

            <AlertDialogAction
              disabled={isUpdating}
              onClick={(event) => {
                event.preventDefault();
                confirmAction();
              }}
              className={config?.confirmClass}
            >
              {isUpdating
                ? pendingAction?.type === "BLOCK"
                  ? "Blocking..."
                  : "Unblocking..."
                : config?.confirmLabel}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AllUsersPage;
