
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
} from "lucide-react";

import { useSession } from "@/lib/auth-client";
import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import RoleGuardMessage from "@/components/dashboard/RoleGuardMessage";
import { RoleBadge, UserStatusBadge } from "@/components/dashboard/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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

const FILTERS = [
  { label: "All", value: "ALL" },
  { label: "Active", value: "ACTIVE" },
  { label: "Blocked", value: "BLOCKED" },
];

const ACTION_CONFIG = {
  BLOCK: {
    title: "Block this user?",
    confirmLabel: "Block User",
    description:
      "Blocked users can browse information, but all data-changing actions will be disabled.",
    confirmClass: "bg-[#DC2626] text-white hover:bg-[#B91C1C]",
    success: "User blocked successfully.",
  },
  UNBLOCK: {
    title: "Unblock this user?",
    confirmLabel: "Unblock User",
    description:
      "This user will regain access to their normal VitalBlood account features.",
    confirmClass: "bg-[#7F1D1D] text-white hover:bg-[#7F1D1D]/90",
    success: "User unblocked successfully.",
  },
  MAKE_VOLUNTEER: {
    title: "Make this user a volunteer?",
    confirmLabel: "Make Volunteer",
    description:
      "This user will be able to view all donation requests and update their status.",
    confirmClass: "bg-[#7F1D1D] text-white hover:bg-[#7F1D1D]/90",
    success: "User role updated to Volunteer (demo only).",
  },
  MAKE_ADMIN: {
    title: "Make this user an admin?",
    confirmLabel: "Make Admin",
    description:
      "Admins can manage users and all blood donation requests across the platform.",
    confirmClass: "bg-[#7F1D1D] text-white hover:bg-[#7F1D1D]/90",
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
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [pendingAction, setPendingAction] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Fetch real users from backend
  useEffect(() => {
    if (isPending) return;

    if (role !== "ADMIN") {
      return;
    }

    const fetchUsers = async () => {
      try {
        const token = sessionStorage.getItem("accessToken");

        if (!token) {
          throw new Error("Please login again.");
        }

        const response = await fetch(`${API_URL}/users/all-users`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch users.");
        }

        const formattedUsers = data.users.map((user) => ({
          ...user,
          id: user._id?.toString(),
        }));

        setUsers(formattedUsers);
      } catch (error) {
        console.error("Fetch users error:", error);
        toast.error(error.message || "Failed to fetch users.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [isPending, role]);

  if (isPending) {
    return <p className="p-6 text-gray-500">Loading...</p>;
  }

  if (role !== "ADMIN") {
    return (
      <RoleGuardMessage
        title="Admin access only"
        description="User management is available for admin accounts only."
      />
    );
  }

  const filteredUsers =
    statusFilter === "ALL"
      ? users
      : users.filter((user) => user.status === statusFilter);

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
    <div className="mx-auto max-w-7xl">
      <DashboardPageHeader
        title="All Users"
        description="View and manage all registered users on VitalBlood."
      />

      <div className="rounded-2xl border border-[#7F1D1D]/10 bg-white shadow-sm">
        {/* Status filter */}
        <div className="flex flex-col gap-3 border-b border-[#7F1D1D]/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium text-gray-600">
              Filter by status:
            </span>

            {FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setStatusFilter(filter.value)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${statusFilter === filter.value
                    ? "border-[#7F1D1D] bg-[#7F1D1D] text-white"
                    : "border-[#7F1D1D]/20 bg-white text-[#7F1D1D] hover:bg-[#7F1D1D]/10"
                  }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <p className="text-sm text-gray-500">
            {filteredUsers.length} user
            {filteredUsers.length === 1 ? "" : "s"} found
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#7F1D1D]/10 text-[#7F1D1D]">
              <Users className="h-8 w-8" />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-[#252525]">
              No users found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              There are no users matching this status filter.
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
                {filteredUsers.map((user) => {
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
                            className="ring-2 ring-[#7F1D1D]/10"
                          >
                            {imageUrl && (
                              <AvatarImage
                                src={imageUrl}
                                alt={user.name || "User"}
                              />
                            )}

                            <AvatarFallback className="bg-[#7F1D1D] font-semibold text-white">
                              {fallbackLetter}
                            </AvatarFallback>
                          </Avatar>

                          <span className="font-medium text-[#252525]">
                            {user.name || "Unknown User"}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="text-gray-600">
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
                          <span className="text-xs text-gray-400">
                            View only
                          </span>
                        ) : (
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-[#7F1D1D]"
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

        <div className="border-t border-[#7F1D1D]/10 px-4 py-3">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-[#252525]">
              {filteredUsers.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-[#252525]">
              {users.length}
            </span>{" "}
            users
          </p>
        </div>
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
              <span className="font-semibold text-[#252525]">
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
