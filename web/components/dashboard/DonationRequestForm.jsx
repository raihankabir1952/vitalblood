"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ShieldAlert, Send, Save } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useSession } from "@/lib/auth-client";
import {
  districts,
  upazilas,
  getUpazilasByDistrict,
} from "@/lib/location";
import { BLOOD_GROUPS } from "@/lib/donation-constants";

const inputClass =
  "h-10 bg-white focus-visible:border-[#7F1D1D] focus-visible:ring-[#7F1D1D]/20";
const selectClass =
  "h-10 w-full bg-white focus-visible:border-[#7F1D1D] focus-visible:ring-[#7F1D1D]/20";

const initialFormState = {
  recipientName: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  fullAddress: "",
  bloodGroup: "",
  donationDate: "",
  donationTime: "",
  requestMessage: "",
};

const DonationRequestForm = ({ mode = "create", initialData = null }) => {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const isEdit = mode === "edit";
  const isBlocked = (user?.status || "").toUpperCase() === "BLOCKED";

  // Convert saved district/upazila names back to IDs (used by the edit page)
  const initialDistrictId = useMemo(() => {
    if (!initialData?.recipientDistrict) return "";
    return (
      districts.find(
        (district) => district.name === initialData.recipientDistrict
      )?.id || ""
    );
  }, [initialData]);

  const initialUpazilaId = useMemo(() => {
    if (!initialData?.recipientUpazila) return "";
    return (
      upazilas.find(
        (upazila) =>
          upazila.name === initialData.recipientUpazila &&
          upazila.district_id === initialDistrictId
      )?.id || ""
    );
  }, [initialData, initialDistrictId]);

  const [formData, setFormData] = useState(() => ({
    ...initialFormState,
    ...(initialData
      ? {
          recipientName: initialData.recipientName || "",
          recipientDistrict: initialDistrictId,
          recipientUpazila: initialUpazilaId,
          hospitalName: initialData.hospitalName || "",
          fullAddress: initialData.fullAddress || "",
          bloodGroup: initialData.bloodGroup || "",
          donationDate: initialData.donationDate || "",
          donationTime: initialData.donationTime || "",
          requestMessage: initialData.requestMessage || "",
        }
      : {}),
  }));

  const [errors, setErrors] = useState({});

  const requesterName = isEdit
    ? initialData?.requesterName || user?.name || ""
    : user?.name || "";
  const requesterEmail = isEdit
    ? initialData?.requesterEmail || user?.email || ""
    : user?.email || "";

  // Upazilas depend on the selected district
  const filteredUpazilas = useMemo(
    () => getUpazilasByDistrict(formData.recipientDistrict),
    [formData.recipientDistrict]
  );

  const updateField = (name, value) => {
    setErrors((prev) => ({ ...prev, [name]: "" }));

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "recipientDistrict" ? { recipientUpazila: "" } : {}),
    }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.recipientName.trim()) {
      newErrors.recipientName = "Recipient name is required.";
    }
    if (!formData.recipientDistrict) {
      newErrors.recipientDistrict = "Please select a district.";
    }
    if (!formData.recipientUpazila) {
      newErrors.recipientUpazila = "Please select an upazila.";
    }
    if (!formData.hospitalName.trim()) {
      newErrors.hospitalName = "Hospital name is required.";
    }
    if (!formData.fullAddress.trim()) {
      newErrors.fullAddress = "Full address is required.";
    }
    if (!formData.bloodGroup) {
      newErrors.bloodGroup = "Please select a blood group.";
    }
    if (!formData.donationDate) {
      newErrors.donationDate = "Donation date is required.";
    }
    if (!formData.donationTime) {
      newErrors.donationTime = "Donation time is required.";
    }
    if (!formData.requestMessage.trim()) {
      newErrors.requestMessage = "Request message is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isBlocked) return;

    if (!validate()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    // Frontend demonstration only. No API call is made here.
    const selectedDistrict = districts.find(
      (district) => district.id === formData.recipientDistrict
    );
    const selectedUpazila = upazilas.find(
      (upazila) => upazila.id === formData.recipientUpazila
    );

    console.log(isEdit ? "Demo update payload:" : "Demo create payload:", {
      ...formData,
      recipientDistrict: selectedDistrict?.name || "",
      recipientUpazila: selectedUpazila?.name || "",
      requesterName,
      requesterEmail,
    });

    toast.success(
      isEdit
        ? "Donation request updated (demo only)."
        : "Donation request submitted (demo only)."
    );

    router.push("/dashboard/my-donation-requests");
  };

  if (isPending && !isEdit) {
    return (
      <div className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-6 shadow-sm">
        <div className="space-y-4">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-10 w-full animate-pulse rounded-lg bg-[#7F1D1D]/10"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {isBlocked && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#DC2626]/30 bg-[#DC2626]/5 p-4 text-[#7F1D1D]">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
          <div>
            <p className="font-semibold">Your account is blocked</p>
            <p className="mt-1 text-sm text-gray-600">
              Blocked users cannot create or update donation requests. Please
              contact an administrator for assistance.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm sm:p-6"
      >
        <fieldset disabled={isBlocked} className="space-y-6">
          {/* Requester information (from Better Auth session) */}
          <div>
            <h2 className="text-lg font-semibold text-[#7F1D1D]">
              Requester Information
            </h2>

            <div className="mt-4 grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="requesterName">Requester Name</Label>
                <Input
                  id="requesterName"
                  value={requesterName}
                  readOnly
                  placeholder="Not available"
                  className={`${inputClass} cursor-not-allowed bg-gray-50 text-gray-600`}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="requesterEmail">Requester Email</Label>
                <Input
                  id="requesterEmail"
                  type="email"
                  value={requesterEmail}
                  readOnly
                  placeholder="Not available"
                  className={`${inputClass} cursor-not-allowed bg-gray-50 text-gray-600`}
                />
              </div>
            </div>
          </div>

          <div className="h-px bg-[#7F1D1D]/10" />

          {/* Recipient information */}
          <div>
            <h2 className="text-lg font-semibold text-[#7F1D1D]">
              Recipient & Hospital Information
            </h2>

            <div className="mt-4 grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="recipientName">Recipient Name</Label>
                <Input
                  id="recipientName"
                  value={formData.recipientName}
                  onChange={(e) =>
                    updateField("recipientName", e.target.value)
                  }
                  placeholder="Enter recipient's full name"
                  aria-invalid={Boolean(errors.recipientName)}
                  className={inputClass}
                />
                {errors.recipientName && (
                  <p className="text-xs text-[#DC2626]">
                    {errors.recipientName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Blood Group</Label>
                <Select
                  items={BLOOD_GROUPS.map((group) => ({
                    label: group,
                    value: group,
                  }))}
                  value={formData.bloodGroup || null}
                  onValueChange={(value) =>
                    updateField("bloodGroup", value || "")
                  }
                  disabled={isBlocked}
                >
                  <SelectTrigger
                    aria-invalid={Boolean(errors.bloodGroup)}
                    className={selectClass}
                  >
                    <SelectValue placeholder="Select blood group" />
                  </SelectTrigger>
                  <SelectContent>
                    {BLOOD_GROUPS.map((group) => (
                      <SelectItem key={group} value={group}>
                        {group}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.bloodGroup && (
                  <p className="text-xs text-[#DC2626]">{errors.bloodGroup}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Recipient District</Label>
                <Select
                  items={districts.map((district) => ({
                    label: district.name,
                    value: district.id,
                  }))}
                  value={formData.recipientDistrict || null}
                  onValueChange={(value) =>
                    updateField("recipientDistrict", value || "")
                  }
                  disabled={isBlocked}
                >
                  <SelectTrigger
                    aria-invalid={Boolean(errors.recipientDistrict)}
                    className={selectClass}
                  >
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    {districts.map((district) => (
                      <SelectItem key={district.id} value={district.id}>
                        {district.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.recipientDistrict && (
                  <p className="text-xs text-[#DC2626]">
                    {errors.recipientDistrict}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Recipient Upazila</Label>
                <Select
                  items={filteredUpazilas.map((upazila) => ({
                    label: upazila.name,
                    value: upazila.id,
                  }))}
                  value={formData.recipientUpazila || null}
                  onValueChange={(value) =>
                    updateField("recipientUpazila", value || "")
                  }
                  disabled={isBlocked || !formData.recipientDistrict}
                >
                  <SelectTrigger
                    aria-invalid={Boolean(errors.recipientUpazila)}
                    className={selectClass}
                  >
                    <SelectValue
                      placeholder={
                        formData.recipientDistrict
                          ? "Select upazila"
                          : "Select district first"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredUpazilas.map((upazila) => (
                      <SelectItem key={upazila.id} value={upazila.id}>
                        {upazila.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.recipientUpazila && (
                  <p className="text-xs text-[#DC2626]">
                    {errors.recipientUpazila}
                  </p>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="hospitalName">Hospital Name</Label>
                <Input
                  id="hospitalName"
                  value={formData.hospitalName}
                  onChange={(e) =>
                    updateField("hospitalName", e.target.value)
                  }
                  placeholder="Enter hospital name"
                  aria-invalid={Boolean(errors.hospitalName)}
                  className={inputClass}
                />
                {errors.hospitalName && (
                  <p className="text-xs text-[#DC2626]">
                    {errors.hospitalName}
                  </p>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="fullAddress">Full Address</Label>
                <Textarea
                  id="fullAddress"
                  value={formData.fullAddress}
                  onChange={(e) => updateField("fullAddress", e.target.value)}
                  placeholder="Enter the full hospital address"
                  aria-invalid={Boolean(errors.fullAddress)}
                  className="min-h-20 bg-white focus-visible:border-[#7F1D1D] focus-visible:ring-[#7F1D1D]/20"
                />
                {errors.fullAddress && (
                  <p className="text-xs text-[#DC2626]">
                    {errors.fullAddress}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="h-px bg-[#7F1D1D]/10" />

          {/* Donation schedule and message */}
          <div>
            <h2 className="text-lg font-semibold text-[#7F1D1D]">
              Donation Details
            </h2>

            <div className="mt-4 grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="donationDate">Donation Date</Label>
                <Input
                  id="donationDate"
                  type="date"
                  value={formData.donationDate}
                  onChange={(e) =>
                    updateField("donationDate", e.target.value)
                  }
                  aria-invalid={Boolean(errors.donationDate)}
                  className={inputClass}
                />
                {errors.donationDate && (
                  <p className="text-xs text-[#DC2626]">
                    {errors.donationDate}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="donationTime">Donation Time</Label>
                <Input
                  id="donationTime"
                  type="time"
                  value={formData.donationTime}
                  onChange={(e) =>
                    updateField("donationTime", e.target.value)
                  }
                  aria-invalid={Boolean(errors.donationTime)}
                  className={inputClass}
                />
                {errors.donationTime && (
                  <p className="text-xs text-[#DC2626]">
                    {errors.donationTime}
                  </p>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="requestMessage">Request Message</Label>
                <Textarea
                  id="requestMessage"
                  value={formData.requestMessage}
                  onChange={(e) =>
                    updateField("requestMessage", e.target.value)
                  }
                  placeholder="Describe why blood is needed and any other important details"
                  aria-invalid={Boolean(errors.requestMessage)}
                  className="min-h-24 bg-white focus-visible:border-[#7F1D1D] focus-visible:ring-[#7F1D1D]/20"
                />
                {errors.requestMessage && (
                  <p className="text-xs text-[#DC2626]">
                    {errors.requestMessage}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#7F1D1D]/10 pt-5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isBlocked}
              className="h-10 border-[#7F1D1D]/20 px-5 text-[#7F1D1D]"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isBlocked}
              className="h-10 bg-[#7F1D1D] px-5 text-white hover:bg-[#DC2626]"
            >
              {isEdit ? (
                <>
                  <Save className="h-4 w-4" />
                  Update Donation Request
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Request
                </>
              )}
            </Button>
          </div>
        </fieldset>
      </form>
    </div>
  );
};

export default DonationRequestForm;
