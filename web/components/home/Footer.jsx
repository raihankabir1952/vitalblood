
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Globe,
  Mail,
  Phone,
  MapPin,
  Heart,
} from "lucide-react";

const Footer = () => {
  const [currentYear, setCurrentYear] = useState("2026");

  useEffect(() => {
    setCurrentYear(new Date().getFullYear().toString());
  }, []);

  return (
    <footer className="bg-footer text-white">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-16 md:px-8">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white">
                <Image
                  src="/images/logo.png"
                  alt="VitalBlood Logo"
                  width={40}
                  height={40}
                  className="h-10 w-10 object-contain"
                />
              </div>

              <span className="text-2xl font-bold">
                Vital<span className="text-brand-accent">Blood</span>
              </span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-ink-subtle">
              Connecting blood donors with people in need.
              Together, we can make every donation count and
              save more lives.
            </p>

            {/* Social Links */}
            <div className="mt-6 flex gap-3">
              <a
                href="#"
                aria-label="Facebook"
                className="rounded-lg bg-white/10 p-2.5 transition hover:bg-brand-fill"
              >
                <Globe size={18} />
              </a>

              <a
                href="#"
                aria-label="Instagram"
                className="rounded-lg bg-white/10 p-2.5 transition hover:bg-brand-fill"
              >
                <Globe size={18} />
              </a>

              <a
                href="#"
                aria-label="LinkedIn"
                className="rounded-lg bg-white/10 p-2.5 transition hover:bg-brand-fill"
              >
                <Globe size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-6 text-lg font-bold">
              Quick Links
            </h3>

            <ul className="space-y-4 text-sm text-ink-subtle">
              <li>
                <Link href="/" className="transition hover:text-white">
                  Home
                </Link>
              </li>

              <li>
                <Link href="/donors" className="transition hover:text-white">
                  Find Donors
                </Link>
              </li>

              <li>
                <Link href="/register" className="transition hover:text-white">
                  Become a Donor
                </Link>
              </li>

              <li>
                <Link
                  href="/#how-it-works"
                  className="transition hover:text-white"
                >
                  How It Works
                </Link>
              </li>
            </ul>
          </div>

          {/* Useful Links */}
          <div>
            <h3 className="mb-6 text-lg font-bold">
              Useful Links
            </h3>

            <ul className="space-y-4 text-sm text-ink-subtle">
              <li>
                <Link
                  href="/#contact-us"
                  className="transition hover:text-white"
                >
                  Contact Us
                </Link>
              </li>

              <li>
                <Link
                  href="/dashboard"
                  className="transition hover:text-white"
                >
                  Dashboard
                </Link>
              </li>

              <li>
                <Link href="/login" className="transition hover:text-white">
                  Login
                </Link>
              </li>

              <li>
                <Link
                  href="/register"
                  className="transition hover:text-white"
                >
                  Register
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="mb-6 text-lg font-bold">
              Contact Information
            </h3>

            <ul className="space-y-5 text-sm text-ink-subtle">
              <li className="flex items-start gap-3">
                <MapPin
                  size={18}
                  className="mt-0.5 shrink-0 text-brand-accent"
                />
                <span>Bangladesh</span>
              </li>

              <li className="flex items-start gap-3">
                <Phone
                  size={18}
                  className="mt-0.5 shrink-0 text-brand-accent"
                />
                <span>+880 1798-546751</span>
              </li>

              <li className="flex items-start gap-3">
                <Mail
                  size={18}
                  className="mt-0.5 shrink-0 text-brand-accent"
                />
                <span>raihankabir1952@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="mt-14 border-t border-white/10 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 text-center text-sm text-ink-subtle md:flex-row">
            <p>
              © {currentYear} VitalBlood. All rights reserved.
            </p>

            <p className="flex items-center gap-1">
              Made with
              <Heart
                size={15}
                className="fill-brand-accent text-brand-accent"
              />
              for humanity
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
