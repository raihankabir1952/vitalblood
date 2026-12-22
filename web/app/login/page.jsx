
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Heart,
  LogIn,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setError("");

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle login form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.password) {
      setError("Please enter your email and password.");
      toast.error("Please enter your email and password.");
      return;
    }

    setLoading(true);

    const toastId = toast.loading("Logging in...");

    try {
      // Better Auth Login
      const { error } = await authClient.signIn.email({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        setError(error.message);
        toast.error(error.message, { id: toastId });
        return;
      }

      // Generate JWT Token
      const response = await fetch("/api/auth/token", {
        method: "POST",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to generate token.");
      }

      // Store JWT Token
      sessionStorage.setItem("accessToken", data.token);

      toast.success("Login successful!", {
        id: toastId,
      });

      window.location.href = "/dashboard";
    } catch (error) {
      console.error("Login error:", error);

      setError(error.message || "Something went wrong. Please try again.");

      toast.error(error.message || "Something went wrong. Please try again.", {
        id: toastId,
      });
    } finally {
      setLoading(false);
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

              <span className="text-2xl font-bold">
                VitalBlood
              </span>
            </div>

            <h1 className="mb-6 text-4xl leading-tight font-bold">
              Welcome Back.
              <br />
              Save More Lives.
            </h1>

            <p className="max-w-md leading-7 text-white/80">
              Sign in to your VitalBlood account and continue being a part
              of our life-saving donor community.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
              <Heart size={24} />
            </div>

            <div>
              <p className="font-semibold">
                Every Drop Matters
              </p>

              <p className="text-sm text-white/70">
                Together, we can save lives.
              </p>
            </div>
          </div>
        </div>

        {/* Right Login Section */}
        <div className="flex items-center justify-center px-6 py-16 sm:px-10 lg:px-12">
          <div className="w-full max-w-md">

            {/* Heading */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-brand">
                Welcome Back!
              </h2>

              <p className="mt-2 text-sm text-ink-muted">
                Login to access your VitalBlood account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Email Address */}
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
                    autoComplete="email"
                    className="w-full rounded-lg border border-line bg-surface py-3 pr-4 pl-10 text-sm text-ink outline-none transition placeholder:text-ink-subtle focus:border-brand focus:ring-1 focus:ring-brand"
                  />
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
                    required
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-line bg-surface py-3 pr-11 pl-10 text-sm text-ink outline-none transition placeholder:text-ink-subtle focus:border-brand focus:ring-1 focus:ring-brand"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-ink-subtle transition hover:text-brand"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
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

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-fill py-3 font-semibold text-white transition hover:bg-brand-accent-fill disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  "Logging in..."
                ) : (
                  <>
                    <LogIn size={18} />
                    Login
                  </>
                )}
              </button>
            </form>

            {/* Register Link */}
            <p className="mt-8 text-center text-sm text-ink-muted-strong">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-brand transition hover:text-brand-accent"
              >
                Create Account
              </Link>
            </p>

          </div>
        </div>

      </div>
    </main>
  );
}
