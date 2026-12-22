
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import ThemeToggle from "@/components/theme/ThemeToggle";

// User Profile
const UserProfile = ({ user, onDarkBackdrop, mobile = false, onNavigate }) => (
  <div
    className={`flex items-center ${
      mobile ? "flex-col items-start gap-4" : "gap-3"
    }`}
  >
    <div className="flex items-center gap-2">
      {user?.image ? (
        <img
          src={user.image}
          alt={user.name || "User"}
          className={`h-10 w-10 rounded-full border-2 object-cover ${
            onDarkBackdrop ? "border-white/40" : "border-brand/20"
          }`}
        />
      ) : (
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-fill font-bold text-white">
          {user?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
      )}

      <span
        className={`max-w-32 truncate text-sm font-semibold ${
          onDarkBackdrop ? "text-white" : "text-brand"
        }`}
      >
        Hello, {user?.name}
      </span>
    </div>

    <div className={`flex items-center gap-2 ${mobile ? "w-full" : ""}`}>
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
          onDarkBackdrop
            ? "border-white/70 text-white hover:border-white hover:bg-white hover:text-[#7F1D1D] focus-visible:ring-white focus-visible:ring-offset-0"
            : "border-brand text-brand hover:bg-brand-fill hover:text-white focus-visible:ring-brand focus-visible:ring-offset-page"
        }`}
      >
        Dashboard
      </Link>

      <button
        onClick={onNavigate}
        className={`rounded-lg border px-4 py-2 text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
          onDarkBackdrop
            ? "border-white/50 bg-white/15 hover:border-white hover:bg-white hover:text-[#7F1D1D] focus-visible:ring-white focus-visible:ring-offset-0"
            : "border-brand bg-brand-fill hover:border-brand-accent hover:bg-brand-accent-fill focus-visible:ring-brand focus-visible:ring-offset-page"
        }`}
      >
        Logout
      </button>
    </div>
  </div>
);

// Public Navbar Content
const NavbarContent = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = useSession();
  const user = session?.user;

  const isAuthPage =
    pathname === "/register" || pathname === "/login";

  const showBackground = isScrolled || isAuthPage;

  // Handle scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu after navigation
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
    ? "text-brand hover:text-brand-accent"
    : "text-white hover:text-[#FCA5A5]";

  // Logout
  const handleLogout = async () => {
    const toastId = toast.loading("Signing out...");

    try {
      const { error } = await authClient.signOut();

      if (error) {
        toast.error(error.message, { id: toastId });
        return;
      }

      sessionStorage.removeItem("accessToken");

      toast.success("Logged out successfully!", {
        id: toastId,
      });

      setIsOpen(false);
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);

      toast.error("Something went wrong. Please try again.", {
        id: toastId,
      });
    }
  };

  return (
    <header
      className={`fixed left-0 top-0 z-50 w-full transition-all duration-300 ${
        showBackground
          ? "border-b border-brand/10 bg-page shadow-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 md:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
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
            className={`text-2xl font-bold ${
              showBackground ? "text-brand" : "text-white"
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
              className={`text-sm font-semibold transition-colors ${linkColor}`}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle onDark={!showBackground} />

          {isPending ? (
            <div className="h-10 w-24 animate-pulse rounded-lg bg-brand/10" />
          ) : user ? (
            <UserProfile
              user={user}
              onDarkBackdrop={!showBackground}
              onNavigate={handleLogout}
            />
          ) : (
            <>
              <Link
                href="/login"
                className={`rounded-lg border px-5 py-2 text-sm font-semibold transition ${
                  showBackground
                    ? "border-brand text-brand hover:bg-brand-fill hover:text-white"
                    : "border-white text-white hover:bg-white hover:text-[#7F1D1D]"
                }`}
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-lg bg-brand-accent-fill px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-fill-strong"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle onDark={!showBackground} />

          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`rounded-lg p-2 ${
              showBackground
                ? "text-brand hover:bg-brand/10"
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
        </div>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="border-t border-line bg-page px-5 py-5 shadow-lg md:hidden">
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="font-semibold text-brand transition hover:text-brand-accent"
              >
                {link.name}
              </Link>
            ))}

            <div className="border-t border-line pt-4">
              {isPending ? (
                <div className="h-10 w-24 animate-pulse rounded-lg bg-brand/10" />
              ) : user ? (
                <UserProfile
                  user={user}
                  onDarkBackdrop={false}
                  mobile
                  onNavigate={handleLogout}
                />
              ) : (
                <div className="flex gap-3">
                  <Link
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 rounded-lg border border-brand py-2 text-center font-semibold text-brand transition hover:bg-brand-fill hover:text-white"
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 rounded-lg bg-brand-fill py-2 text-center font-semibold text-white transition hover:bg-brand-accent-fill"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

// Main Navbar Wrapper
const Navbar = () => {
  const pathname = usePathname();

  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  return <NavbarContent />;
};

export default Navbar;
