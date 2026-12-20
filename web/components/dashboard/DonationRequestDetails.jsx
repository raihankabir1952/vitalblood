import Link from "next/link";
import {
  ArrowLeft,
  UserRound,
  MapPin,
  CalendarDays,
  Clock,
  Droplet,
  MessageSquareText,
  Phone,
  Mail,
  HeartHandshake,
  Building2,
} from "lucide-react";

import { DonationStatusBadge } from "@/components/dashboard/StatusBadge";

const formatDate = (date) => {
  if (!date) return "—";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const formatTime = (time) => {
  if (!time) return "—";
  const [hours, minutes] = time.split(":");
  const parsed = new Date();
  parsed.setHours(Number(hours), Number(minutes), 0, 0);
  if (Number.isNaN(parsed.getTime())) return time;
  return parsed.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
};

const InfoRow = ({ icon: Icon, label, children }) => (
  <div className="flex items-start gap-3">
    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#7F1D1D]/10 text-[#7F1D1D]">
      <Icon className="h-4 w-4" />
    </div>

    <div className="min-w-0">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <div className="mt-0.5 text-sm font-semibold break-words text-[#252525]">
        {children}
      </div>
    </div>
  </div>
);

const DonationRequestDetails = ({
  request,
  backHref,
  backLabel,
  editHref = null,
}) => {
  const showAssignedDonor =
    (request.status === "INPROGRESS" || request.status === "DONE") &&
    Boolean(request.donorName || request.donorEmail);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#7F1D1D] transition hover:text-[#DC2626]"
        >
          <ArrowLeft className="h-4 w-4" />
          {backLabel}
        </Link>
      </div>

      {/* Header card */}
      <div className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">
              Donation Request Details
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#7F1D1D] sm:text-3xl">
              {request.recipientName}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <DonationStatusBadge status={request.status} />

              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DC2626] px-3 py-1 text-xs font-bold text-white">
                <Droplet className="h-3.5 w-3.5" />
                {request.bloodGroup}
              </span>
            </div>
          </div>

          {editHref && (
            <Link
              href={editHref}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-[#7F1D1D]/20 px-4 text-sm font-semibold text-[#7F1D1D] transition hover:bg-[#7F1D1D] hover:text-white"
            >
              Edit Request
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recipient & hospital */}
        <div className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-[#7F1D1D]">
            Recipient & Hospital
          </h2>

          <div className="mt-5 space-y-4">
            <InfoRow icon={UserRound} label="Recipient Name">
              {request.recipientName}
            </InfoRow>

            <InfoRow icon={MapPin} label="Recipient Location">
              {request.recipientDistrict}, {request.recipientUpazila}
            </InfoRow>

            <InfoRow icon={Building2} label="Hospital Name">
              {request.hospitalName || "—"}
            </InfoRow>

            <InfoRow icon={MapPin} label="Full Address">
              {request.fullAddress || "—"}
            </InfoRow>
          </div>
        </div>

        {/* Schedule */}
        <div className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-[#7F1D1D]">
            Donation Schedule
          </h2>

          <div className="mt-5 space-y-4">
            <InfoRow icon={CalendarDays} label="Donation Date">
              {formatDate(request.donationDate)}
            </InfoRow>

            <InfoRow icon={Clock} label="Donation Time">
              {formatTime(request.donationTime)}
            </InfoRow>

            <InfoRow icon={Droplet} label="Blood Group">
              {request.bloodGroup}
            </InfoRow>

            <InfoRow icon={HeartHandshake} label="Donation Status">
              <DonationStatusBadge status={request.status} />
            </InfoRow>
          </div>
        </div>

        {/* Requester */}
        <div className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-[#7F1D1D]">
            Requester Information
          </h2>

          <div className="mt-5 space-y-4">
            <InfoRow icon={UserRound} label="Requester Name">
              {request.requesterName || "—"}
            </InfoRow>

            <InfoRow icon={Mail} label="Requester Email">
              {request.requesterEmail || "—"}
            </InfoRow>
          </div>
        </div>

        {/* Donor information */}
        <div className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-[#7F1D1D]">
            Donor Information
          </h2>

          {showAssignedDonor ? (
            <div className="mt-5 space-y-4">
              <InfoRow icon={UserRound} label="Donor Name">
                {request.donorName || "—"}
              </InfoRow>

              <InfoRow icon={Phone} label="Donor Phone">
                {request.donorPhone || "—"}
              </InfoRow>

              <InfoRow icon={Mail} label="Donor Email">
                {request.donorEmail || "—"}
              </InfoRow>
            </div>
          ) : (
            <p className="mt-5 rounded-xl bg-[#F5F0E8] px-4 py-6 text-center text-sm text-gray-600">
              {request.status === "PENDING"
                ? "No donor has accepted this request yet."
                : "No donor is currently assigned to this request."}
            </p>
          )}
        </div>

        {/* Message */}
        <div className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm sm:p-6 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[#7F1D1D]">
            <MessageSquareText className="h-5 w-5" />
            Request Message
          </h2>

          <p className="mt-4 rounded-xl bg-[#F5F0E8] p-4 text-sm leading-7 text-[#252525]">
            {request.requestMessage || "No message provided."}
          </p>
        </div>
      </div>
    </div>
  );
};

export default DonationRequestDetails;
