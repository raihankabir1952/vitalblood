"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "@/components/dashboard/Sidebar";
import AccountRestrictedNotice from "@/components/dashboard/AccountRestrictedNotice";
import { useSession } from "@/lib/auth-client";

const SidebarFallback = () => (
  <aside className="hidden h-screen w-64 shrink-0 border-r border-[#7F1D1D]/10 bg-[#F5F0E8] md:block">
    <div className="space-y-3 p-4">
      <div className="h-10 w-36 animate-pulse rounded-lg bg-[#7F1D1D]/10" />
      <div className="h-px bg-[#7F1D1D]/10" />

      {[0, 1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-9 w-full animate-pulse rounded-lg bg-[#7F1D1D]/10"
        />
      ))}
    </div>
  </aside>
);

const DashboardLayout = ({ children }) => {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  // Wait for authentication check
  if (isPending || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F0E8]">
        <p className="text-sm font-medium text-[#7F1D1D]">
          Checking authentication...
        </p>
      </div>
    );
  }

  const isBlocked =
    (session?.user?.status || "").toUpperCase() === "BLOCKED";

  return (
    <div className="flex min-h-screen bg-white">
      <Suspense fallback={<SidebarFallback />}>
        <Sidebar />
      </Suspense>

      <main className="min-w-0 flex-1 p-4 pt-20 md:p-8">
        {isBlocked && <AccountRestrictedNotice className="mb-6" />}
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;