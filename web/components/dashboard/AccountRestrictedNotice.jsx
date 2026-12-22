"use client";

import { ShieldAlert } from "lucide-react";

const AccountRestrictedNotice = ({ className = "" }) => (
  <div
    role="status"
    className={`flex items-start gap-3 rounded-2xl border border-brand-accent/30 bg-brand-accent/5 p-4 ${className}`}
  >
    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-brand-accent" />

    <p className="text-sm font-medium text-brand">
      Your account is currently restricted. You can browse information, but
      actions are disabled.
    </p>
  </div>
);

export default AccountRestrictedNotice;
