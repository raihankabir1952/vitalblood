
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Send, Save, ShieldAlert } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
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

const DonationRequestForm = ({
  mode = "create",
  initialData = null,
  role = "DONOR",
}) => {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const user = session?.user;
  const isEdit = mode === "edit";
  const isAdmin = role === "ADMIN";
  const isBlocked = user?.status?.toUpperCase() === "BLOCKED";

  const [formData, setFormData] = useState(() => ({
    ...initialFormState,
    ...(initialData
      ? {
          recipientName: initialData.recipientName || "",
          recipientDistrict: String(
            districts.find(
              (district) =>
                district.name === initialData.recipientDistrict
            )?.id || ""
          ),
          recipientUpazila: String(
            upazilas.find(
              (upazila) =>
                upazila.name === initialData.recipientUpazila
            )?.id || ""
          ),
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  const requesterName =
    isEdit && isAdmin
      ? initialData?.requesterName || ""
      : user?.name || "";

  const requesterEmail =
    isEdit && isAdmin
      ? initialData?.requesterEmail || ""
      : user?.email || "";

  // Filter upazilas according to selected district
  const filteredUpazilas = useMemo(
    () => getUpazilasByDistrict(formData.recipientDistrict),
    [formData.recipientDistrict]
  );

  const selectedDistrictName =
    districts.find(
      (district) =>
        String(district.id) === String(formData.recipientDistrict)
    )?.name || "";

  const selectedUpazilaName =
    filteredUpazilas.find(
      (upazila) =>
        String(upazila.id) === String(formData.recipientUpazila)
    )?.name || "";

  const updateField = (name, value) => {
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "recipientDistrict"
        ? { recipientUpazila: "" }
        : {}),
    }));
  };

  // Form validation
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

  // Create or update donation request
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isBlocked || isSubmitting) return;

    if (!validate()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      toast.error("Please login again.");
      router.push("/login");
      return;
    }

    // Convert selected IDs into names
    const selectedDistrict = districts.find(
      (district) =>
        String(district.id) === String(formData.recipientDistrict)
    );

    const selectedUpazila = filteredUpazilas.find(
      (upazila) =>
        String(upazila.id) === String(formData.recipientUpazila)
    );

    if (!selectedDistrict || !selectedUpazila) {
      toast.error("Please select a valid district and upazila.");
      return;
    }

    const donationData = {
      recipientName: formData.recipientName.trim(),
      recipientDistrict: selectedDistrict.name,
      recipientUpazila: selectedUpazila.name,
      hospitalName: formData.hospitalName.trim(),
      fullAddress: formData.fullAddress.trim(),
      bloodGroup: formData.bloodGroup,
      donationDate: formData.donationDate,
      donationTime: formData.donationTime,
      requestMessage: formData.requestMessage.trim(),
    };

    const url = isEdit
      ? isAdmin
        ? `http://localhost:5000/api/donations/admin/${initialData.id}`
        : `http://localhost:5000/api/donations/${initialData.id}`
      : "http://localhost:5000/api/donations";

    const method = isEdit ? "PUT" : "POST";

    try {
      setIsSubmitting(true);

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(donationData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to save donation request."
        );
      }

      toast.success(
        isEdit
          ? "Donation request updated successfully."
          : "Donation request created successfully."
      );

      router.push(
        isAdmin
          ? "/dashboard/all-blood-donation-request"
          : "/dashboard/my-donation-requests"
      );
    } catch (error) {
      console.error("Save donation request error:", error);
      toast.error(error.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isPending) {
    return (
      <div className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-6">
        <p className="text-sm text-gray-500">Loading form...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {isBlocked && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#DC2626]/30 bg-[#DC2626]/5 p-4">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
          <div>
            <p className="font-semibold text-[#7F1D1D]">
              Your account is blocked
            </p>
            <p className="mt-1 text-sm text-gray-600">
              Blocked users cannot create or edit donation requests.
              Please contact an administrator.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm sm:p-6"
      >
        <fieldset
          disabled={isBlocked || isSubmitting}
          className="space-y-7"
        >
          {/* Requester Information */}
          <section>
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
                  className={`${inputClass} cursor-not-allowed bg-gray-50`}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="requesterEmail">Requester Email</Label>
                <Input
                  id="requesterEmail"
                  value={requesterEmail}
                  readOnly
                  className={`${inputClass} cursor-not-allowed bg-gray-50`}
                />
              </div>
            </div>
          </section>

          {/* Recipient Information */}
          <section>
            <h2 className="text-lg font-semibold text-[#7F1D1D]">
              Recipient Information
            </h2>

            <div className="mt-4 grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="recipientName">Recipient Name</Label>
                <Input
                  id="recipientName"
                  placeholder="Enter recipient name"
                  value={formData.recipientName}
                  onChange={(e) =>
                    updateField("recipientName", e.target.value)
                  }
                  className={inputClass}
                />
                {errors.recipientName && (
                  <p className="text-sm text-red-600">
                    {errors.recipientName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Blood Group</Label>
                <Select
                  value={formData.bloodGroup}
                  onValueChange={(value) =>
                    updateField("bloodGroup", value)
                  }
                >
                  <SelectTrigger className={selectClass}>
                    <span>
                      {formData.bloodGroup || "Select blood group"}
                    </span>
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
                  <p className="text-sm text-red-600">
                    {errors.bloodGroup}
                  </p>
                )}
              </div>

              {/* District */}
              <div className="space-y-2">
                <Label>Recipient District</Label>
                <Select
                  value={formData.recipientDistrict}
                  onValueChange={(value) =>
                    updateField("recipientDistrict", value)
                  }
                >
                  <SelectTrigger className={selectClass}>
                    <span>
                      {selectedDistrictName || "Select district"}
                    </span>
                  </SelectTrigger>

                  <SelectContent>
                    {districts.map((district) => (
                      <SelectItem
                        key={district.id}
                        value={String(district.id)}
                      >
                        {district.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {errors.recipientDistrict && (
                  <p className="text-sm text-red-600">
                    {errors.recipientDistrict}
                  </p>
                )}
              </div>

              {/* Upazila */}
              <div className="space-y-2">
                <Label>Recipient Upazila</Label>
                <Select
                  value={formData.recipientUpazila}
                  onValueChange={(value) =>
                    updateField("recipientUpazila", value)
                  }
                  disabled={!formData.recipientDistrict}
                >
                  <SelectTrigger className={selectClass}>
                    <span>
                      {selectedUpazilaName || "Select upazila"}
                    </span>
                  </SelectTrigger>

                  <SelectContent>
                    {filteredUpazilas.map((upazila) => (
                      <SelectItem
                        key={upazila.id}
                        value={String(upazila.id)}
                      >
                        {upazila.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {errors.recipientUpazila && (
                  <p className="text-sm text-red-600">
                    {errors.recipientUpazila}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="hospitalName">Hospital Name</Label>
                <Input
                  id="hospitalName"
                  placeholder="Enter hospital name"
                  value={formData.hospitalName}
                  onChange={(e) =>
                    updateField("hospitalName", e.target.value)
                  }
                  className={inputClass}
                />
                {errors.hospitalName && (
                  <p className="text-sm text-red-600">
                    {errors.hospitalName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="fullAddress">Full Address</Label>
                <Textarea
                  id="fullAddress"
                  placeholder="Enter full address"
                  value={formData.fullAddress}
                  onChange={(e) =>
                    updateField("fullAddress", e.target.value)
                  }
                  className="min-h-10 bg-white focus-visible:border-[#7F1D1D] focus-visible:ring-[#7F1D1D]/20"
                />
                {errors.fullAddress && (
                  <p className="text-sm text-red-600">
                    {errors.fullAddress}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Donation Details */}
          <section>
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
                  className={inputClass}
                />
                {errors.donationDate && (
                  <p className="text-sm text-red-600">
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
                  className={inputClass}
                />
                {errors.donationTime && (
                  <p className="text-sm text-red-600">
                    {errors.donationTime}
                  </p>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="requestMessage">Request Message</Label>
                <Textarea
                  id="requestMessage"
                  placeholder="Write your donation request message"
                  value={formData.requestMessage}
                  onChange={(e) =>
                    updateField("requestMessage", e.target.value)
                  }
                  className="min-h-24 bg-white focus-visible:border-[#7F1D1D] focus-visible:ring-[#7F1D1D]/20"
                />
                {errors.requestMessage && (
                  <p className="text-sm text-red-600">
                    {errors.requestMessage}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-[#7F1D1D]/10 pt-5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isSubmitting}
              className="h-10 border-[#7F1D1D]/20 px-5 text-[#7F1D1D]"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isBlocked || isSubmitting}
              className="h-10 bg-[#7F1D1D] px-5 text-white hover:bg-[#DC2626]"
            >
              {isSubmitting ? (
                "Please wait..."
              ) : isEdit ? (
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
