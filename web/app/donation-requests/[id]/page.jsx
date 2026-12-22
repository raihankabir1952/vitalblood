import { Suspense } from "react";
import PublicDonationRequestDetailsPage from "@/components/dashboard/PublicDonationRequestDetailsPage";

const RequestDetailsContent = async ({ params }) => {
  const { id } = await params;

  return <PublicDonationRequestDetailsPage requestId={id} />;
};

const DonationRequestDetailsRoute = ({ params }) => {
  return (
    <Suspense fallback={<p className="p-6 text-ink-muted">Loading...</p>}>
      <RequestDetailsContent params={params} />
    </Suspense>
  );
};

export default DonationRequestDetailsRoute;
