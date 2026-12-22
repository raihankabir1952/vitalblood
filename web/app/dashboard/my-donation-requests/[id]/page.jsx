import { Suspense } from "react";
import { DonorRequestDetailsPage } from "@/components/dashboard/RequestDetailPages";

const RequestDetailsContent = async ({ params }) => {
  const { id } = await params;

  return <DonorRequestDetailsPage requestId={id} />;
};

const DonationRequestDetailsRoute = ({ params }) => {
  return (
    <Suspense fallback={<p className="p-6 text-ink-muted">Loading...</p>}>
      <RequestDetailsContent params={params} />
    </Suspense>
  );
};

export default DonationRequestDetailsRoute;
