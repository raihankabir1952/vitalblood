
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
      <p className="p-6 text-gray-500">
        Loading profile...
      </p>
    );
  }

  if (!profile) {
    return (
      <div className="p-6 text-center text-gray-500">
        Unable to load profile. Please login again.
      </div>
    );
  }

  const availableUpazilas = getUpazilasByDistrict(
    selectedDistrictId
  );

  const currentImage = imagePreview || profile.image;

  return (
    <div className="mx-auto max-w-4xl">
      <DashboardPageHeader
        title="My Profile"
        description="Your account information from VitalBlood."
      />

      <div className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm sm:p-6">

        {/* Profile Header */}
        <div className="flex flex-col gap-4 border-b border-[#7F1D1D]/10 pb-6 sm:flex-row sm:items-center">

          {currentImage ? (
            <img
              src={currentImage}
              alt={profile.name || "User"}
              className="h-20 w-20 rounded-full border-2 border-[#7F1D1D]/20 object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#7F1D1D] text-3xl font-bold text-white">
              {profile.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
          )}

          <div className="flex-1">
            <h2 className="text-xl font-bold text-[#252525]">
              {profile.name}
            </h2>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <RoleBadge role={profile.role} />
              <UserStatusBadge status={profile.status} />
            </div>
          </div>

          {!isEditing && !isBlocked && (
            <button
              onClick={handleEdit}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#7F1D1D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#641717]"
            >
              <Pencil size={16} />
              Edit Profile
            </button>
          )}
        </div>

        {/* Edit Form */}
        {isEditing ? (
          <form onSubmit={handleSave} className="mt-6 space-y-5">

            {/* Profile Picture */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#252525]">
                Profile Picture
              </label>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {currentImage ? (
                  <img
                    src={currentImage}
                    alt="Profile preview"
                    className="h-16 w-16 rounded-full border object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#7F1D1D]/10 text-[#7F1D1D]">
                    <Camera size={24} />
                  </div>
                )}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full rounded-lg border border-gray-200 p-3 text-sm"
                />
              </div>

              <p className="mt-1 text-xs text-gray-500">
                Select an image. Maximum size: 2MB.
              </p>
            </div>

            {/* Name */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#252525]">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#7F1D1D]"
              />
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#252525]">
                Email
              </label>

              <input
                type="email"
                value={profile.email || ""}
                readOnly
                className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500"
              />
            </div>

            {/* Blood Group */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#252525]">
                Blood Group
              </label>

              <select
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#7F1D1D]"
              >
                <option value="">Select Blood Group</option>

                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            {/* District */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#252525]">
                District
              </label>

              <select
                value={selectedDistrictId}
                onChange={handleDistrictChange}
                required
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#7F1D1D]"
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
              <label className="mb-2 block text-sm font-medium text-[#252525]">
                Upazila
              </label>

              <select
                name="upazila"
                value={formData.upazila}
                onChange={handleChange}
                required
                disabled={!selectedDistrictId}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#7F1D1D] disabled:cursor-not-allowed disabled:bg-gray-100"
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

            {/* Role */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#252525]">
                Account Role
              </label>

              <input
                type="text"
                value={profile.role || "DONOR"}
                readOnly
                className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500"
              />
            </div>

            {/* Status */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#252525]">
                Account Status
              </label>

              <input
                type="text"
                value={profile.status || "ACTIVE"}
                readOnly
                className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving}
                className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving || isBlocked}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#7F1D1D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#641717] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={16} />
                {isSaving ? "Saving..." : "Save Changes"}
              </button>

            </div>
          </form>
        ) : (

          /* Profile Information */
          <div className="mt-6 grid gap-5 sm:grid-cols-2">

            <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4">
              <UserRound className="mt-0.5 h-5 w-5 text-[#7F1D1D]" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">
                  Full Name
                </p>
                <p className="mt-1 break-words text-sm font-semibold text-[#252525]">
                  {profile.name || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4">
              <Mail className="mt-0.5 h-5 w-5 text-[#7F1D1D]" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">
                  Email
                </p>
                <p className="mt-1 break-words text-sm font-semibold text-[#252525]">
                  {profile.email || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4">
              <Droplet className="mt-0.5 h-5 w-5 text-[#DC2626]" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">
                  Blood Group
                </p>
                <p className="mt-1 text-sm font-semibold text-[#252525]">
                  {profile.bloodGroup || "Not Available"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4">
              <MapPin className="mt-0.5 h-5 w-5 text-[#7F1D1D]" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">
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

            <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4 sm:col-span-2">
              <ShieldCheck className="mt-0.5 h-5 w-5 text-[#7F1D1D]" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">
                  Account Role
                </p>
                <p className="mt-1 text-sm font-semibold text-[#252525]">
                  {profile.role || "DONOR"}
                </p>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
