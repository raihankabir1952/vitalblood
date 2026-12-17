"use client";

import { useSession } from "@/lib/auth-client";
import StatCards from "@/components/dashboard/StatCards";

const DashboardPage = () => {
  const { data: session, isPending } = useSession();

  const user = session?.user;
  const role = (user?.role || "DONOR").toUpperCase();
  const showStats = role === "ADMIN" || role === "VOLUNTEER";

  if (isPending) {
    return <p className="p-6 text-gray-500">Loading dashboard...</p>;
  }

  return (
    <div className="min-h-screen bg-[#F5F0E8] p-6 md:p-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#7F1D1D]">
          Welcome, {user?.name || "Donor"}!
        </h1>

        <div className="mt-3 flex items-center gap-2">
          <span className="text-sm font-medium text-gray-600">
            Blood Group:
          </span>

          <span className="rounded-full bg-[#7F1D1D] px-3 py-1 text-sm font-semibold text-white">
            {user?.bloodGroup || "Not Available"}
          </span>
        </div>

        <p className="mt-2 text-gray-600">
          Manage your blood donation activities from here.
        </p>
      </div>

      {/* Admin and Volunteer see the platform statistics */}
      {showStats && <StatCards />}
    </div>
  );
};

export default DashboardPage;
