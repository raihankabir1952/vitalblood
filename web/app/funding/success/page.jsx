import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

const FundingSuccessPage = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F0E8] px-4 pb-16 pt-28 sm:px-6">
      <div className="w-full max-w-lg rounded-2xl border border-[#7F1D1D]/10 bg-white p-6 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600">
          <CheckCircle2 className="h-11 w-11" />
        </div>

        <h1 className="mt-6 text-3xl font-bold text-[#7F1D1D]">
          Payment Successful!
        </h1>

        <p className="mt-3 text-base leading-7 text-gray-600">
          Thank you for supporting VitalBlood and helping us save lives.
        </p>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          Your funding history will update shortly after the payment
          confirmation is processed.
        </p>

        <Link
          href="/dashboard/funding"
          className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#7F1D1D] px-5 text-sm font-semibold text-white transition hover:bg-[#DC2626] sm:w-auto"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Funding Dashboard
        </Link>
      </div>
    </main>
  );
};

export default FundingSuccessPage;
