import { Suspense } from "react";
import { DonorEditRequestPage } from "@/components/dashboard/RequestDetailPages";

const EditRequestContent = async ({ params }) => {
  const { id } = await params;

  return <DonorEditRequestPage requestId={id} />;
};

const EditDonationRequestRoute = ({ params }) => {
  return (
    <Suspense fallback={<p className="p-6 text-ink-muted">Loading...</p>}>
      <EditRequestContent params={params} />
    </Suspense>
  );
};

export default EditDonationRequestRoute;
