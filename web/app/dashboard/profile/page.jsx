
"use client";

import { useEffect, useState } from "react";
import {
  Mail,
  Droplet,
  MapPin,
  ShieldCheck,
  UserRound,
  Pencil,
  X,
  Save,
  Camera,
} from "lucide-react";
import { toast } from "sonner";

import { useSession } from "@/lib/auth-client";
import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import {
  RoleBadge,
  UserStatusBadge,
} from "@/components/dashboard/StatusBadge";

import {
  districts,
  getUpazilasByDistrict,
} from "@/lib/location";

import { BLOOD_GROUPS } from "@/lib/donation-constants";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") ||
  "http://localhost:5000";

const ProfilePage = () => {
  const { data: session, isPending, refetch } = useSession();

  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [selectedDistrictId, setSelectedDistrictId] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    bloodGroup: "",
    district: "",
    upazila: "",
  });

  const isBlocked =
    (
      profile?.status ||
      session?.user?.status ||
      ""
    ).toUpperCase() === "BLOCKED";

  // Fetch user profile
  useEffect(() => {
    if (isPending) return;

    const fetchProfile = async () => {
      try {
        const token = sessionStorage.getItem("accessToken");

        if (!token) {
          throw new Error("Authentication token not found. Please login again.");
        }

        const response = await fetch(`${API_URL}/api/users/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load profile.");
        }

        setProfile(data.user);
      } catch (error) {
        toast.error(error.message || "Failed to load profile.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [isPending]);

  // Start editing
  const handleEdit = () => {
    if (!profile || isBlocked) return;

    const district = districts.find(
      (item) => item.name === profile.district
    );

    setFormData({
      name: profile.name || "",
      bloodGroup: profile.bloodGroup || "",
      district: profile.district || "",
      upazila: profile.upazila || "",
    });

    setSelectedDistrictId(district?.id || "");
    setSelectedImage(null);
    setImagePreview("");
    setIsEditing(true);
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle district change
  const handleDistrictChange = (e) => {
    const districtId = e.target.value;

    const district = districts.find(
      (item) => item.id === districtId
    );

    setSelectedDistrictId(districtId);

    setFormData((prev) => ({
      ...prev,
      district: district?.name || "",
      upazila: "",
    }));
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2MB.");
      e.target.value = "";
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Cancel editing
  const handleCancel = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(null);
    setImagePreview("");
    setSelectedDistrictId("");
    setIsEditing(false);
  };

  // Save profile
  const handleSave = async (e) => {
    e.preventDefault();

    if (isBlocked) return;

    if (!formData.name.trim()) {
      toast.error("Name is required.");
      return;
    }

    if (
      !formData.bloodGroup ||
      !formData.district ||
      !formData.upazila
    ) {
      toast.error("Please complete all required fields.");
      return;
    }

    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      toast.error("Please login again.");
      return;
    }

    setIsSaving(true);

    try {
      let imageUrl = profile.image || "";

      // Upload image to ImgBB
      if (selectedImage) {
        const uploadFormData = new FormData();

        uploadFormData.append("image", selectedImage);

        const uploadResponse = await fetch(
          `${API_URL}/api/upload/image`,
          {
            method: "POST",
            body: uploadFormData,
          }
        );

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok) {
          throw new Error(
            uploadData.message || "Image upload failed."
          );
        }

        imageUrl = uploadData.imageUrl;
      }

      // Update profile
      const response = await fetch(
        `${API_URL}/api/users/profile`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            bloodGroup: formData.bloodGroup,
            district: formData.district,
            upazila: formData.upazila,
            image: imageUrl,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update profile."
        );
      }

      // Update local profile
      setProfile((prev) => ({
        ...prev,
        ...formData,
        name: formData.name.trim(),
        image: imageUrl,
      }));

      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }

      setSelectedImage(null);
      setImagePreview("");
      setIsEditing(false);

      // Refresh the Better Auth session so shared UI uses the new name immediately
      await refetch();

      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error("Profile update error:", error);
      toast.error(error.message || "Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isPending || isLoading) {
    return (
      <div className="mx-auto max-w-4xl pb-6">
        <div className="mb-6">
          <div className="h-8 w-40 animate-pulse rounded-lg bg-[#7F1D1D]/10" />
          <div className="mt-2 h-4 w-64 max-w-full animate-pulse rounded bg-[#7F1D1D]/5" />
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#7F1D1D]/10 bg-white shadow-sm">
          <div className="border-b border-[#7F1D1D]/10 bg-[#F5F0E8]/60 px-5 py-7 sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="h-24 w-24 shrink-0 animate-pulse rounded-2xl bg-[#7F1D1D]/10 sm:h-28 sm:w-28" />
              <div className="flex-1 space-y-3">
                <div className="h-7 w-48 max-w-full animate-pulse rounded-lg bg-[#7F1D1D]/10" />
                <div className="flex gap-2">
                  <div className="h-6 w-20 animate-pulse rounded-full bg-[#7F1D1D]/10" />
                  <div className="h-6 w-20 animate-pulse rounded-full bg-[#7F1D1D]/10" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-8">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className={`flex items-start gap-4 rounded-2xl border border-[#7F1D1D]/10 bg-[#F5F0E8]/40 p-5 ${
                  index === 4 ? "sm:col-span-2" : ""
                }`}
              >
                <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-[#7F1D1D]/10" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-24 animate-pulse rounded bg-[#7F1D1D]/10" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-[#7F1D1D]/10" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-4xl pb-6">
        <DashboardPageHeader
          title="My Profile"
          description="Your account information from VitalBlood."
        />

        <div className="rounded-3xl border border-dashed border-[#7F1D1D]/20 bg-white px-6 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F0E8] text-[#7F1D1D] ring-1 ring-[#7F1D1D]/10">
            <UserRound className="h-8 w-8" />
          </div>

          <h2 className="mt-5 text-lg font-bold text-[#252525]">
            Unable to load profile
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-gray-500">
            Unable to load profile. Please login again.
          </p>
        </div>
      </div>
    );
  }

  const availableUpazilas = getUpazilasByDistrict(
    selectedDistrictId
  );

  const currentImage = imagePreview || profile.image;

  return (
    <div className="mx-auto max-w-4xl pb-6">
      <DashboardPageHeader
        title="My Profile"
        description="Manage your personal information and VitalBlood account details."
      />

      <div className="overflow-hidden rounded-3xl border border-[#7F1D1D]/10 bg-white shadow-sm shadow-[#7F1D1D]/5">

        {/* Profile Header */}
        <div className="relative overflow-hidden border-b border-[#7F1D1D]/10 bg-gradient-to-br from-[#F5F0E8] via-white to-[#FBF7F1] px-5 py-7 sm:px-8 sm:py-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#7F1D1D] via-[#DC2626] to-[#FCA5A5]" />
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#DC2626]/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-[#7F1D1D]/5 blur-3xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative w-fit shrink-0">
                {currentImage ? (
                  <img
                    src={currentImage}
                    alt={profile.name || "User"}
                    className="h-24 w-24 rounded-2xl border-4 border-white object-cover shadow-lg ring-1 ring-[#7F1D1D]/10 sm:h-28 sm:w-28"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-[#7F1D1D] to-[#DC2626] text-4xl font-bold text-white shadow-lg ring-1 ring-[#7F1D1D]/10 sm:h-28 sm:w-28">
                    {profile.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7F1D1D]/60">
                  VitalBlood Member
                </p>

                <h2 className="mt-1 break-words text-2xl font-bold tracking-tight text-[#252525] sm:text-3xl">
                  {profile.name}
                </h2>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <RoleBadge role={profile.role} />
                  <UserStatusBadge status={profile.status} />
                </div>
              </div>
            </div>

            {!isEditing && !isBlocked && (
              <button
                onClick={handleEdit}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7F1D1D] to-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#7F1D1D]/20 transition-all hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#7F1D1D]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7F1D1D] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* Edit Form */}
        {isEditing ? (
          <form onSubmit={handleSave} className="space-y-6 p-5 sm:p-8">

            {/* Profile Picture */}
            <section className="rounded-2xl border border-[#7F1D1D]/10 bg-[#F5F0E8]/50 p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#7F1D1D] shadow-sm ring-1 ring-[#7F1D1D]/10">
                  <Camera className="h-4 w-4" />
                </span>
                <label className="text-xs font-semibold uppercase tracking-wider text-[#7F1D1D]/70">
                  Profile Picture
                </label>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {currentImage ? (
                  <img
                    src={currentImage}
                    alt="Profile preview"
                    className="h-20 w-20 shrink-0 rounded-2xl border-4 border-white object-cover shadow-sm ring-1 ring-[#7F1D1D]/10"
                  />
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-[#7F1D1D]/10 text-[#7F1D1D] shadow-sm ring-1 ring-[#7F1D1D]/10">
                    <Camera size={26} />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="block w-full cursor-pointer rounded-xl border border-[#7F1D1D]/15 bg-white text-sm text-gray-500 shadow-sm file:mr-4 file:border-0 file:bg-[#7F1D1D]/10 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-[#7F1D1D] hover:file:bg-[#7F1D1D]/15 focus:outline-none focus:ring-2 focus:ring-[#7F1D1D]/20"
                  />

                  <p className="mt-2 text-xs text-gray-500">
                    Select an image. Maximum size: 2MB.
                  </p>
                </div>
              </div>
            </section>

            {/* Personal Information */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7F1D1D]">
                  Personal Information
                </h3>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {/* Name */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7F1D1D]/70">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-[#7F1D1D]/15 bg-white px-4 py-3 text-sm text-[#252525] shadow-sm outline-none transition placeholder:text-gray-400 focus:border-[#7F1D1D]/50 focus:ring-4 focus:ring-[#7F1D1D]/10"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7F1D1D]/70">
                    Email
                  </label>

                  <input
                    type="email"
                    value={profile.email || ""}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-[#7F1D1D]/10 bg-[#F5F0E8]/80 px-4 py-3 text-sm text-gray-500 shadow-sm outline-none"
                  />
                </div>

                {/* Blood Group */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7F1D1D]/70">
                    Blood Group
                  </label>

                  <select
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-[#7F1D1D]/15 bg-white px-4 py-3 text-sm text-[#252525] shadow-sm outline-none transition focus:border-[#7F1D1D]/50 focus:ring-4 focus:ring-[#7F1D1D]/10"
                  >
                    <option value="">Select Blood Group</option>

                    {BLOOD_GROUPS.map((group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* Location */}
            <section className="border-t border-[#7F1D1D]/10 pt-6">
              <div className="mb-4 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7F1D1D]">
                  Location
                </h3>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {/* District */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7F1D1D]/70">
                    District
                  </label>

                  <select
                    value={selectedDistrictId}
                    onChange={handleDistrictChange}
                    required
                    className="w-full rounded-xl border border-[#7F1D1D]/15 bg-white px-4 py-3 text-sm text-[#252525] shadow-sm outline-none transition focus:border-[#7F1D1D]/50 focus:ring-4 focus:ring-[#7F1D1D]/10"
                  >
                    <option value="">Select District</option>

                    {districts.map((district) => (
                      <option
                        key={district.id}
                        value={district.id}
                      >
                        {district.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Upazila */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7F1D1D]/70">
                    Upazila
                  </label>

                  <select
                    name="upazila"
                    value={formData.upazila}
                    onChange={handleChange}
                    required
                    disabled={!selectedDistrictId}
                    className="w-full rounded-xl border border-[#7F1D1D]/15 bg-white px-4 py-3 text-sm text-[#252525] shadow-sm outline-none transition focus:border-[#7F1D1D]/50 focus:ring-4 focus:ring-[#7F1D1D]/10 disabled:cursor-not-allowed disabled:bg-[#F5F0E8]/80 disabled:text-gray-400"
                  >
                    <option value="">Select Upazila</option>

                    {availableUpazilas.map((upazila) => (
                      <option
                        key={upazila.id}
                        value={upazila.name}
                      >
                        {upazila.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* Account Details */}
            <section className="border-t border-[#7F1D1D]/10 pt-6">
              <div className="mb-4 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7F1D1D]">
                  Account Details
                </h3>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {/* Role */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7F1D1D]/70">
                    Account Role
                  </label>

                  <input
                    type="text"
                    value={profile.role || "DONOR"}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-[#7F1D1D]/10 bg-[#F5F0E8]/80 px-4 py-3 text-sm text-gray-500 shadow-sm outline-none"
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#7F1D1D]/70">
                    Account Status
                  </label>

                  <input
                    type="text"
                    value={profile.status || "ACTIVE"}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-[#7F1D1D]/10 bg-[#F5F0E8]/80 px-4 py-3 text-sm text-gray-500 shadow-sm outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 border-t border-[#7F1D1D]/10 pt-6 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#7F1D1D]/15 bg-white px-5 text-sm font-semibold text-[#7F1D1D] shadow-sm transition-colors hover:bg-[#F5F0E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7F1D1D]/40 focus-visible:ring-offset-2 disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving || isBlocked}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7F1D1D] to-[#B91C1C] px-5 text-sm font-semibold text-white shadow-sm shadow-[#7F1D1D]/20 transition-all hover:shadow-md hover:shadow-[#7F1D1D]/25 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7F1D1D]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:brightness-100"
              >
                <Save size={16} />
                {isSaving ? "Saving..." : "Save Changes"}
              </button>

            </div>
          </form>
        ) : (

          /* Profile Information */
          <div className="p-5 sm:p-8">
            <div className="mb-5 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7F1D1D]">
                Profile Details
              </h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">

              <div className="flex items-start gap-4 rounded-2xl border border-[#7F1D1D]/10 bg-[#F5F0E8]/60 p-4 transition-colors hover:border-[#7F1D1D]/20 hover:bg-[#F5F0E8] sm:p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7F1D1D] shadow-sm ring-1 ring-[#7F1D1D]/10">
                  <UserRound className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7F1D1D]/60">
                    Full Name
                  </p>
                  <p className="mt-1 break-words text-sm font-semibold text-[#252525]">
                    {profile.name || "—"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-[#7F1D1D]/10 bg-[#F5F0E8]/60 p-4 transition-colors hover:border-[#7F1D1D]/20 hover:bg-[#F5F0E8] sm:p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7F1D1D] shadow-sm ring-1 ring-[#7F1D1D]/10">
                  <Mail className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7F1D1D]/60">
                    Email
                  </p>
                  <p className="mt-1 break-words text-sm font-semibold text-[#252525]">
                    {profile.email || "—"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-[#7F1D1D]/10 bg-[#F5F0E8]/60 p-4 transition-colors hover:border-[#7F1D1D]/20 hover:bg-[#F5F0E8] sm:p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#DC2626] shadow-sm ring-1 ring-[#7F1D1D]/10">
                  <Droplet className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7F1D1D]/60">
                    Blood Group
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#252525]">
                    {profile.bloodGroup || "Not Available"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-[#7F1D1D]/10 bg-[#F5F0E8]/60 p-4 transition-colors hover:border-[#7F1D1D]/20 hover:bg-[#F5F0E8] sm:p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7F1D1D] shadow-sm ring-1 ring-[#7F1D1D]/10">
                  <MapPin className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7F1D1D]/60">
                    Location
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#252525]">
                    {profile.district || profile.upazila
                      ? [profile.upazila, profile.district]
                        .filter(Boolean)
                        .join(", ")
                      : "—"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-[#7F1D1D]/10 bg-[#F5F0E8]/60 p-4 transition-colors hover:border-[#7F1D1D]/20 hover:bg-[#F5F0E8] sm:col-span-2 sm:p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#7F1D1D] shadow-sm ring-1 ring-[#7F1D1D]/10">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7F1D1D]/60">
                    Account Role
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#252525]">
                    {profile.role || "DONOR"}
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
