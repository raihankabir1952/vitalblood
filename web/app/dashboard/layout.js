
import Sidebar from "@/components/dashboard/Sidebar";

const DashboardLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />

      <main className="min-w-0 flex-1 p-4 pt-20 md:p-8">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
