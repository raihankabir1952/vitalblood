"use client";

import { Mail, Droplet, MapPin, ShieldCheck, UserRound } from "lucide-react";

import { useSession } from "@/lib/auth-client";
import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import { RoleBadge, UserStatusBadge } from "@/components/dashboard/StatusBadge";

const ProfilePage = () => {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  if (isPending) {
    return <p className="p-6 text-gray-500">Loading profile...</p>;
  }

  return (
    <div className="mx-auto max-w-4xl">
      <DashboardPageHeader
        title="My Profile"
        description="Your account information from VitalBlood."
      />

      <div className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 border-b border-[#7F1D1D]/10 pb-6 sm:flex-row sm:items-center">
          {user?.image ? (
            <img
              src={user.image}
              alt={user.name || "User"}
              className="h-20 w-20 rounded-full border-2 border-[#7F1D1D]/20 object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#7F1D1D] text-3xl font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
          )}

          <div>
            <h2 className="text-xl font-bold text-[#252525]">
              {user?.name || "User"}
            </h2>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <RoleBadge role={user?.role} />
              <UserStatusBadge status={user?.status} />
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4">
            <UserRound className="mt-0.5 h-5 w-5 text-[#7F1D1D]" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-500">Full Name</p>
              <p className="mt-1 text-sm font-semibold break-words text-[#252525]">
                {user?.name || "—"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4">
            <Mail className="mt-0.5 h-5 w-5 text-[#7F1D1D]" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-500">Email</p>
              <p className="mt-1 text-sm font-semibold break-words text-[#252525]">
                {user?.email || "—"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4">
            <Droplet className="mt-0.5 h-5 w-5 text-[#DC2626]" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-500">Blood Group</p>
              <p className="mt-1 text-sm font-semibold text-[#252525]">
                {user?.bloodGroup || "Not Available"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4">
            <MapPin className="mt-0.5 h-5 w-5 text-[#7F1D1D]" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-500">Location</p>
              <p className="mt-1 text-sm font-semibold text-[#252525]">
                {user?.district || user?.upazila
                  ? [user?.upazila, user?.district].filter(Boolean).join(", ")
                  : "—"}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4 sm:col-span-2">
            <ShieldCheck className="mt-0.5 h-5 w-5 text-[#7F1D1D]" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-500">Account Role</p>
              <p className="mt-1 text-sm font-semibold text-[#252525]">
                {user?.role || "DONOR"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
