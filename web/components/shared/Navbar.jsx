
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const pathname = usePathname();

  const isAuthPage =
    pathname === "/register" || pathname === "/login";

  const showBackground = isScrolled || isAuthPage;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Donors", href: "/donors" },
    { name: "Donation Requests", href: "/donation-requests" },
    { name: "About Us", href: "/about" },
  ];

  const linkColor = showBackground
    ? "text-[#7F1D1D] hover:text-[#DC2626]"
    : "text-white hover:text-[#FCA5A5]";

  return (
    <header
      className={`fixed left-0 top-0 z-50 w-full transition-all duration-300 ${
        showBackground
          ? "border-b border-[#7F1D1D]/10 bg-[#F5F0E8] shadow-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 md:px-8">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 ${
              showBackground ? "bg-white shadow-sm" : "bg-white/95"
            }`}
          >
            <Image
              src="/images/logo.png"
              alt="VitalBlood Logo"
              width={40}
              height={40}
              priority
              className="h-9 w-9 object-contain"
            />
          </div>

          <span
            className={`text-2xl font-bold transition-colors duration-300 ${
              showBackground ? "text-[#7F1D1D]" : "text-white"
            }`}
          >
            VitalBlood
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`text-sm font-semibold transition-colors duration-300 ${linkColor}`}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Auth Buttons */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className={`rounded-lg border px-5 py-2 text-sm font-semibold transition-all duration-300 ${
              showBackground
                ? "border-[#7F1D1D] text-[#7F1D1D] hover:bg-[#7F1D1D] hover:text-white"
                : "border-white text-white hover:bg-white hover:text-[#7F1D1D]"
            }`}
          >
            Login
          </Link>

          <Link
            href="/register"
            className="rounded-lg bg-[#DC2626] px-5 py-2 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#B91C1C]"
          >
            Register
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`rounded-lg p-2 transition-colors duration-300 md:hidden ${
            showBackground
              ? "text-[#7F1D1D] hover:bg-[#7F1D1D]/10"
              : "text-white hover:bg-white/10"
          }`}
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
        >
          {isOpen ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18 18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
              />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="border-t border-[#7F1D1D]/10 bg-[#F5F0E8] px-5 py-5 shadow-lg md:hidden">
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="font-semibold text-[#7F1D1D] transition hover:text-[#DC2626]"
              >
                {link.name}
              </Link>
            ))}

            <div className="flex gap-3 border-t border-[#7F1D1D]/10 pt-4">
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="flex-1 rounded-lg border border-[#7F1D1D] py-2 text-center font-semibold text-[#7F1D1D] transition hover:bg-[#7F1D1D] hover:text-white"
              >
                Login
              </Link>

              <Link
                href="/register"
                onClick={() => setIsOpen(false)}
                className="flex-1 rounded-lg bg-[#7F1D1D] py-2 text-center font-semibold text-white transition hover:bg-[#DC2626]"
              >
                Register
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
