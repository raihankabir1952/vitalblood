import Link from "next/link";
import { RotateCcw, XCircle } from "lucide-react";

const FundingCancelPage = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-page px-4 pb-16 pt-28 sm:px-6">
      <div className="w-full max-w-lg rounded-2xl border border-brand/10 bg-surface p-6 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-accent/10 text-brand-accent">
          <XCircle className="h-11 w-11" />
        </div>

        <h1 className="mt-6 text-3xl font-bold text-brand">
          Payment Cancelled
        </h1>

        <p className="mt-3 text-base leading-7 text-ink-muted-strong">
          Your payment was cancelled and no successful funding was recorded.
        </p>

        <p className="mt-2 text-sm leading-6 text-ink-muted">
          You can return to the funding dashboard whenever you are ready to
          try again.
        </p>

        <Link
          href="/dashboard/funding"
          className="mt-8 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-fill px-5 text-sm font-semibold text-white transition hover:bg-brand-accent-fill sm:w-auto"
        >
          <RotateCcw className="h-4 w-4" />
          Try Again
        </Link>
      </div>
    </main>
  );
};

export default FundingCancelPage;
