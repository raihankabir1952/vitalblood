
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
} from "lucide-react";
import { toast } from "sonner";

import { useSession } from "@/lib/auth-client";
import DashboardPageHeader from "@/components/dashboard/DashboardPageHeader";
import { RoleBadge, UserStatusBadge } from "@/components/dashboard/StatusBadge";
import {
  districts,
  getUpazilasByDistrict,
} from "@/lib/location";
import { BLOOD_GROUPS } from "@/lib/donation-constants";

const ProfilePage = () => {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    bloodGroup: "",
    district: "",
    upazila: "",
  });

  // Fetch profile from backend
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = sessionStorage.getItem("accessToken");

        if (!token) {
          toast.error("Please login again.");
          return;
        }

        const response = await fetch(
          "http://localhost:5000/api/users/profile",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load profile.");
        }

        setProfile(data.user);
      } catch (error) {
        toast.error(error.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Start editing
  const handleEdit = () => {
    setFormData({
      name: profile?.name || "",
      bloodGroup: profile?.bloodGroup || "",
      district: profile?.district || "",
      upazila: profile?.upazila || "",
    });

    setEditing(true);
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "district" ? { upazila: "" } : {}),
    }));
  };

  // Cancel editing
  const handleCancel = () => {
    setEditing(false);
  };

  // Save profile changes
  const handleSave = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.bloodGroup ||
      !formData.district ||
      !formData.upazila
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setSaving(true);

    try {
      const token = sessionStorage.getItem("accessToken");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await fetch(
        "http://localhost:5000/api/users/profile",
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
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile.");
      }

      setProfile((prev) => ({
        ...prev,
        ...formData,
        name: formData.name.trim(),
      }));

      setEditing(false);
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(error.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (isPending || loading) {
    return <p className="p-6 text-gray-500">Loading profile...</p>;
  }

  if (!profile) {
    return (
      <p className="p-6 text-red-600">
        Unable to load profile. Please login again.
      </p>
    );
  }

  const selectedDistrict = districts.find(
    (district) => district.name === formData.district
  );

  const availableUpazilas = getUpazilasByDistrict(
    selectedDistrict?.id
  );

  return (
    <div className="mx-auto max-w-4xl">
      <DashboardPageHeader
        title="My Profile"
        description="Your account information from VitalBlood."
      />

      <div className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm sm:p-6">

        {/* Profile Header */}
        <div className="flex flex-col gap-4 border-b border-[#7F1D1D]/10 pb-6 sm:flex-row sm:items-center">
          {profile.image ? (
            <img
              src={profile.image}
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

          {!editing && (
            <button
              onClick={handleEdit}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#7F1D1D] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#DC2626]"
            >
              <Pencil size={16} />
              Edit Profile
            </button>
          )}
        </div>

        {/* Edit Form */}
        {editing ? (
          <form onSubmit={handleSave} className="mt-6 space-y-5">

            {/* Name */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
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
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>

              <input
                type="email"
                value={profile.email || ""}
                disabled
                className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500"
              />
            </div>

            {/* Blood Group */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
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
              <label className="mb-2 block text-sm font-medium text-gray-700">
                District
              </label>

              <select
                name="district"
                value={formData.district}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#7F1D1D]"
              >
                <option value="">Select District</option>

                {districts.map((district) => (
                  <option key={district.id} value={district.name}>
                    {district.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Upazila */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Upazila
              </label>

              <select
                name="upazila"
                value={formData.upazila}
                onChange={handleChange}
                required
                disabled={!formData.district}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#7F1D1D] disabled:cursor-not-allowed disabled:bg-gray-100"
              >
                <option value="">Select Upazila</option>

                {availableUpazilas.map((upazila) => (
                  <option key={upazila.id} value={upazila.name}>
                    {upazila.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Role */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Account Role
              </label>

              <input
                type="text"
                value={profile.role || "DONOR"}
                disabled
                className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500"
              />
            </div>

            {/* Status */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Account Status
              </label>

              <input
                type="text"
                value={profile.status || ""}
                disabled
                className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="flex items-center gap-2 rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-[#7F1D1D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#DC2626] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={16} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        ) : (

          /* Profile Information */
          <div className="mt-6 grid gap-5 sm:grid-cols-2">

            <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4">
              <UserRound className="mt-0.5 h-5 w-5 text-[#7F1D1D]" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">Full Name</p>
                <p className="mt-1 break-words text-sm font-semibold text-[#252525]">
                  {profile.name || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4">
              <Mail className="mt-0.5 h-5 w-5 text-[#7F1D1D]" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">Email</p>
                <p className="mt-1 break-words text-sm font-semibold text-[#252525]">
                  {profile.email || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4">
              <Droplet className="mt-0.5 h-5 w-5 text-[#DC2626]" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">Blood Group</p>
                <p className="mt-1 text-sm font-semibold text-[#252525]">
                  {profile.bloodGroup || "Not Available"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4">
              <MapPin className="mt-0.5 h-5 w-5 text-[#7F1D1D]" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">Location</p>
                <p className="mt-1 text-sm font-semibold text-[#252525]">
                  {[profile.upazila, profile.district]
                    .filter(Boolean)
                    .join(", ") || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 text-[#7F1D1D]" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">Account Role</p>
                <p className="mt-1 text-sm font-semibold text-[#252525]">
                  {profile.role || "DONOR"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#F5F0E8] p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 text-[#7F1D1D]" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">Account Status</p>
                <p className="mt-1 text-sm font-semibold text-[#252525]">
                  {profile.status || "—"}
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
