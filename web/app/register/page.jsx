
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  User,
  Mail,
  Lock,
  MapPin,
  Droplet,
  Camera,
  Eye,
  EyeOff,
  Heart,
} from "lucide-react";

import districtsJson from "@/data/districts.json";
import upazilasJson from "@/data/upazilas.json";

// Extract district and upazila data from JSON files
const districts =
  districtsJson.find((item) => item.type === "table" && item.name === "districts")
    ?.data || [];

const upazilas =
  upazilasJson.find((item) => item.type === "table" && item.name === "upazilas")
    ?.data || [];

const bloodGroups = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export default function RegisterPage() {
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    bloodGroup: "",
    district: "",
    upazila: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  // Find upazilas according to selected district
  const filteredUpazilas = useMemo(() => {
    if (!formData.district) return [];

    return upazilas.filter(
      (upazila) => upazila.district_id === formData.district
    );
  }, [formData.district]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setError("");

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "district" ? { upazila: "" } : {}),
    }));
  };

  // Handle avatar selection
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must be less than 2MB.");
      return;
    }

    setError("");
    setAvatar(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  // Handle registration form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      toast.error("Password must be at least 8 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      toast.error("Passwords do not match.");
      return;
    }

    if (!formData.district || !formData.upazila) {
      setError("Please select your district and upazila.");
      toast.error("Please select your district and upazila.");
      return;
    }

    const selectedDistrict = districts.find(
      (district) => district.id === formData.district
    );

    const selectedUpazila = upazilas.find(
      (upazila) => upazila.id === formData.upazila
    );

    if (!selectedDistrict || !selectedUpazila) {
      toast.error("Invalid district or upazila selection.");
      return;
    }

    setIsLoading(true);
    const toastId = toast.loading("Creating your account...");

    try {
      let imageUrl;

      // Upload avatar if selected
      if (avatar) {
        toast.loading("Uploading profile image...", {
          id: toastId,
        });

        const uploadData = new FormData();
        uploadData.append("image", avatar);

        const API_URL =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

        const uploadResponse = await fetch(`${API_URL}/upload/image`, {
          method: "POST",
          body: uploadData,
        });

        const uploadResult = await uploadResponse.json();
        console.log("Upload Status:", uploadResponse.status);
        console.log("Upload Result:", JSON.stringify(uploadResult, null, 2));

        if (!uploadResponse.ok || !uploadResult.success) {
          throw new Error(
            uploadResult.message || "Image upload failed."
          );
        }

        imageUrl = uploadResult.imageUrl;
      }

      // Create user account
      toast.loading("Creating your account...", {
        id: toastId,
      });

      const { error } = await authClient.signUp.email({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        bloodGroup: formData.bloodGroup,
        district: selectedDistrict.name,
        upazila: selectedUpazila.name,
        ...(imageUrl && { image: imageUrl }),
      });

      if (error) {
        toast.error(error.message, { id: toastId });
        return;
      }

      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const tokenResponse = await fetch(`${apiUrl}/auth/token`, {
        method: "POST",
        credentials: "include",
      });
      
      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok || !tokenData.token) {
        sessionStorage.removeItem("accessToken");
        throw new Error(tokenData.message || "Failed to generate token.");
      }

      sessionStorage.setItem("accessToken", tokenData.token);

      toast.success("Account created successfully!", {
        id: toastId,
      });

      window.location.href = "/dashboard";
    } catch (error) {
      console.error("Registration error:", error);

      toast.error(error.message || "Something went wrong. Please try again.", {
        id: toastId,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-page px-4 py-10 pt-28 sm:px-6">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-2xl bg-surface shadow-xl lg:grid-cols-2">

        {/* Left Branding Section */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-brand-fill p-12 text-white lg:flex">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[40px] border-white/5" />
          <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full border-[50px] border-white/5" />

          <div className="relative z-10">
            <div className="mb-10 flex items-center gap-3">
              <Image
                src="/images/logo.png"
                alt="VitalBlood Logo"
                width={48}
                height={48}
                className="rounded-full"
              />
              <span className="text-2xl font-bold">VitalBlood</span>
            </div>

            <h1 className="mb-6 text-4xl leading-tight font-bold">
              Be a Hero.
              <br />
              Save a Life.
            </h1>

            <p className="max-w-md leading-7 text-white/80">
              Join our blood donor community and become someone&apos;s reason
              to smile. Your one donation can make a life-changing difference.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
              <Heart size={24} />
            </div>
            <div>
              <p className="font-semibold">Every Drop Matters</p>
              <p className="text-sm text-white/70">
                Together, we can save lives.
              </p>
            </div>
          </div>
        </div>

        {/* Registration Form */}
        <div className="px-6 py-10 sm:px-10 lg:px-12">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-brand">
              Create an Account
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Join VitalBlood and start making a difference.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Avatar Upload */}
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-brand/40 bg-soft">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Avatar Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User size={36} className="text-brand/50" />
                  )}
                </div>

                <label
                  htmlFor="avatar"
                  className="absolute right-0 bottom-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-brand-accent-fill text-white shadow-md transition hover:bg-brand-fill"
                >
                  <Camera size={16} />
                </label>

                <input
                  id="avatar"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </div>

              <p className="mt-2 text-xs text-ink-muted">
                Upload profile picture (Max 2MB)
              </p>
            </div>

            {/* Full Name */}
            <div>
              <label className="mb-2 block text-sm font-medium text-ink-soft">
                Full Name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle"
                />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  className="w-full rounded-lg border border-line bg-surface py-3 pr-4 pl-10 text-sm text-ink outline-none transition placeholder:text-ink-subtle focus:border-brand"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-ink-soft">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle"
                />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                  className="w-full rounded-lg border border-line bg-surface py-3 pr-4 pl-10 text-sm text-ink outline-none transition placeholder:text-ink-subtle focus:border-brand"
                />
              </div>
            </div>

            {/* Blood Group */}
            <div>
              <label className="mb-2 block text-sm font-medium text-ink-soft">
                Blood Group
              </label>

              <div className="relative">
                <Droplet
                  size={18}
                  className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle"
                />
                <select
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleChange}
                  required
                  className="w-full appearance-none rounded-lg border border-line bg-surface py-3 pr-4 pl-10 text-sm text-ink outline-none transition focus:border-brand"
                >
                  <option value="">Select your blood group</option>
                  {bloodGroups.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* District and Upazila */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              {/* District */}
              <div>
                <label className="mb-2 block text-sm font-medium text-ink-soft">
                  District
                </label>

                <div className="relative">
                  <MapPin
                    size={18}
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle"
                  />
                  <select
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    required
                    className="w-full appearance-none rounded-lg border border-line bg-surface py-3 pr-3 pl-10 text-sm text-ink outline-none transition focus:border-brand"
                  >
                    <option value="">Select district</option>

                    {districts.map((district) => (
                      <option key={district.id} value={district.id}>
                        {district.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Upazila */}
              <div>
                <label className="mb-2 block text-sm font-medium text-ink-soft">
                  Upazila
                </label>

                <div className="relative">
                  <MapPin
                    size={18}
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle"
                  />
                  <select
                    name="upazila"
                    value={formData.upazila}
                    onChange={handleChange}
                    required
                    disabled={!formData.district}
                    className="w-full appearance-none rounded-lg border border-line bg-surface py-3 pr-3 pl-10 text-sm text-ink outline-none transition focus:border-brand disabled:cursor-not-allowed disabled:bg-elevated"
                  >
                    <option value="">
                      {formData.district
                        ? "Select upazila"
                        : "Select district first"}
                    </option>

                    {filteredUpazilas.map((upazila) => (
                      <option key={upazila.id} value={upazila.id}>
                        {upazila.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-ink-soft">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  minLength={8}
                  required
                  className="w-full rounded-lg border border-line bg-surface py-3 pr-11 pl-10 text-sm text-ink outline-none transition placeholder:text-ink-subtle focus:border-brand"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-ink-subtle hover:text-brand"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-ink-soft">
                Confirm Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-subtle"
                />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  required
                  className="w-full rounded-lg border border-line bg-surface py-3 pr-11 pl-10 text-sm text-ink outline-none transition placeholder:text-ink-subtle focus:border-brand"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-ink-subtle hover:text-brand"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <p className="rounded-lg bg-danger-faint px-4 py-3 text-sm text-brand-accent">
                {error}
              </p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-lg bg-brand-fill py-3 font-semibold text-white transition hover:bg-brand-accent-fill disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          {/* Login Link */}
          <p className="mt-6 text-center text-sm text-ink-muted-strong">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-brand hover:text-brand-accent"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
