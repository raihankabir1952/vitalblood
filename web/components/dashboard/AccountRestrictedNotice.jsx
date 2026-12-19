"use client";

import { ShieldAlert } from "lucide-react";

const AccountRestrictedNotice = ({ className = "" }) => (
  <div
    role="status"
    className={`flex items-start gap-3 rounded-2xl border border-[#DC2626]/30 bg-[#DC2626]/5 p-4 ${className}`}
  >
    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />

    <p className="text-sm font-medium text-[#7F1D1D]">
      Your account is currently restricted. You can browse information, but
      actions are disabled.
    </p>
  </div>
);

export default AccountRestrictedNotice;
