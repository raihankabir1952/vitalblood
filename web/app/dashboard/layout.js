import { Suspense } from "react";
import Sidebar from "@/components/dashboard/Sidebar";

const SidebarFallback = () => (
  <>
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

    <div className="fixed left-0 right-0 top-0 z-50 h-16 border-b border-[#7F1D1D]/10 bg-[#F5F0E8] md:hidden" />
  </>
);

const DashboardLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-white">
      <Suspense fallback={<SidebarFallback />}>
        <Sidebar />
      </Suspense>

      <main className="min-w-0 flex-1 p-4 pt-20 md:p-8">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
