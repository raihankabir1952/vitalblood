"use client";

import { useState } from "react";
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

import { mockUsers } from "@/data/mock-users";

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
      "Blocked users will not be able to create donation requests or use donor features.",
    confirmClass: "bg-[#DC2626] text-white hover:bg-[#B91C1C]",
    success: "User blocked (demo only).",
  },
  UNBLOCK: {
    title: "Unblock this user?",
    confirmLabel: "Unblock User",
    description:
      "This user will regain access to their normal VitalBlood account features.",
    confirmClass: "bg-[#7F1D1D] text-white hover:bg-[#7F1D1D]/90",
    success: "User unblocked (demo only).",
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

// Return a valid image URL only when the saved image is a usable http(s) URL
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

// Return the uppercase first letter of the user's name
const getAvatarFallback = (name) => {
  if (typeof name !== "string") return "U";

  const trimmedName = name.trim();

  return trimmedName ? trimmedName.charAt(0).toUpperCase() : "U";
};

const AllUsersPage = () => {
  const { data: session, isPending } = useSession();
  const role = (session?.user?.role || "").toUpperCase();

  // Temporary local state for UI demonstration only
  const [users, setUsers] = useState(mockUsers);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [pendingAction, setPendingAction] = useState(null);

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

  const confirmAction = () => {
    if (!pendingAction) return;

    const { type, user } = pendingAction;

    setUsers((prev) =>
      prev.map((item) => {
        if (item.id !== user.id) return item;

        if (type === "BLOCK") return { ...item, status: "BLOCKED" };
        if (type === "UNBLOCK") return { ...item, status: "ACTIVE" };
        if (type === "MAKE_VOLUNTEER") return { ...item, role: "VOLUNTEER" };
        if (type === "MAKE_ADMIN") return { ...item, role: "ADMIN" };
        return item;
      })
    );

    toast.success(ACTION_CONFIG[type].success);
    setPendingAction(null);
  };

  const config = pendingAction ? ACTION_CONFIG[pendingAction.type] : null;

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
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  statusFilter === filter.value
                    ? "border-[#7F1D1D] bg-[#7F1D1D] text-white"
                    : "border-[#7F1D1D]/20 bg-white text-[#7F1D1D] hover:bg-[#7F1D1D]/10"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <p className="text-sm text-gray-500">
            {filteredUsers.length} user{filteredUsers.length === 1 ? "" : "s"}{" "}
            found
          </p>
        </div>

        {filteredUsers.length === 0 ? (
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
          <Table className="min-w-[850px]">
            <TableHeader>
              <TableRow className="bg-[#F5F0E8]/60 hover:bg-[#F5F0E8]/60">
                <TableHead className="px-4 font-semibold text-[#7F1D1D]">
                  User Avatar
                </TableHead>
                <TableHead className="px-4 font-semibold text-[#7F1D1D]">
                  User Name
                </TableHead>
                <TableHead className="px-4 font-semibold text-[#7F1D1D]">
                  User Email
                </TableHead>
                <TableHead className="px-4 font-semibold text-[#7F1D1D]">
                  User Role
                </TableHead>
                <TableHead className="px-4 font-semibold text-[#7F1D1D]">
                  User Status
                </TableHead>
                <TableHead className="px-4 text-right font-semibold text-[#7F1D1D]">
                  Actions
                </TableHead>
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
                      <Avatar size="lg" className="ring-2 ring-[#7F1D1D]/10">
                        {imageUrl && (
                          <AvatarImage src={imageUrl} alt={user.name} />
                        )}
                        <AvatarFallback className="bg-[#7F1D1D] font-semibold text-white">
                          {fallbackLetter}
                        </AvatarFallback>
                      </Avatar>
                    </TableCell>

                    <TableCell className="px-4 py-3 font-semibold text-[#252525]">
                      {user.name}
                    </TableCell>

                    <TableCell className="px-4 py-3 text-gray-600">
                      {user.email}
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <RoleBadge role={user.role} />
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <UserStatusBadge status={user.status} />
                    </TableCell>

                    <TableCell className="px-4 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          aria-label={`Actions for ${user.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#7F1D1D] transition hover:bg-[#7F1D1D]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7F1D1D]/30"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end" className="min-w-44">
                          <DropdownMenuGroup>
                            <DropdownMenuLabel>
                              Manage {user.name.split(" ")[0]}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />

                            {isActive ? (
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() =>
                                  setPendingAction({ type: "BLOCK", user })
                                }
                              >
                                <Ban />
                                Block User
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                onClick={() =>
                                  setPendingAction({ type: "UNBLOCK", user })
                                }
                              >
                                <CheckCircle2 />
                                Unblock User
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
                                <HeartHandshake />
                                Make Volunteer
                              </DropdownMenuItem>
                            )}

                            {!isAdmin && (
                              <DropdownMenuItem
                                onClick={() =>
                                  setPendingAction({ type: "MAKE_ADMIN", user })
                                }
                              >
                                <ShieldCheck />
                                Make Admin
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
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
          if (!open) setPendingAction(null);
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
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmAction}
              className={config?.confirmClass}
            >
              {config?.confirmLabel}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AllUsersPage;
