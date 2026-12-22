import { Suspense } from "react";
import { AllRequestDetailsPage } from "@/components/dashboard/RequestDetailPages";

const RequestDetailsContent = async ({ params }) => {
  const { id } = await params;

  return <AllRequestDetailsPage requestId={id} />;
};

const AllRequestDetailsRoute = ({ params }) => {
  return (
    <Suspense fallback={<p className="p-6 text-ink-muted">Loading...</p>}>
      <RequestDetailsContent params={params} />
    </Suspense>
  );
};

export default AllRequestDetailsRoute;
