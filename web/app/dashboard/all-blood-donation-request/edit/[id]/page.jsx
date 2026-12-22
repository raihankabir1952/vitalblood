import { Suspense } from "react";
import { AdminEditRequestPage } from "@/components/dashboard/RequestDetailPages";

const EditRequestContent = async ({ params }) => {
  const { id } = await params;

  return <AdminEditRequestPage requestId={id} />;
};

const AdminEditDonationRequestRoute = ({ params }) => {
  return (
    <Suspense fallback={<p className="p-6 text-ink-muted">Loading...</p>}>
      <EditRequestContent params={params} />
    </Suspense>
  );
};

export default AdminEditDonationRequestRoute;
