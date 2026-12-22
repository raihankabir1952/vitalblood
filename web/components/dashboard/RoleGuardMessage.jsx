import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

const RoleGuardMessage = ({ title = "Access restricted", description }) => {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-2xl border border-brand/10 bg-surface px-6 py-16 text-center shadow-sm">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-accent/10 text-brand-accent">
        <ShieldAlert className="h-8 w-8" />
      </div>

      <h1 className="mt-4 text-xl font-bold text-brand">{title}</h1>

      <p className="mt-2 text-sm text-ink-muted-strong">
        {description ||
          "You do not have permission to view this page with your current role."}
      </p>

      <Link
        href="/dashboard"
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-fill px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-accent-fill"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>
    </div>
  );
};

export default RoleGuardMessage;
