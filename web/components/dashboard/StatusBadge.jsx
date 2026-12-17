import { Badge } from "@/components/ui/badge";
import {
  STATUS_LABELS,
  STATUS_STYLES,
  USER_STATUS_STYLES,
  ROLE_STYLES,
  ROLE_LABELS,
} from "@/lib/donation-constants";

export const DonationStatusBadge = ({ status }) => {
  const key = (status || "PENDING").toUpperCase();

  return (
    <Badge
      variant="outline"
      className={`px-2.5 py-1 font-semibold ${STATUS_STYLES[key] || STATUS_STYLES.PENDING}`}
    >
      {STATUS_LABELS[key] || key}
    </Badge>
  );
};

export const UserStatusBadge = ({ status }) => {
  const key = (status || "ACTIVE").toUpperCase();

  return (
    <Badge
      variant="outline"
      className={`px-2.5 py-1 font-semibold ${USER_STATUS_STYLES[key] || USER_STATUS_STYLES.ACTIVE}`}
    >
      {key === "BLOCKED" ? "Blocked" : "Active"}
    </Badge>
  );
};

export const RoleBadge = ({ role }) => {
  const key = (role || "DONOR").toUpperCase();

  return (
    <Badge
      variant="outline"
      className={`px-2.5 py-1 font-semibold ${ROLE_STYLES[key] || ROLE_STYLES.DONOR}`}
    >
      {ROLE_LABELS[key] || key}
    </Badge>
  );
};
