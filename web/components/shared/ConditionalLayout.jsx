"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "@/components/home/Footer";

// Keep URL hook reads inside Suspense boundaries so dynamic routes can prerender
const PublicNavbar = () => {
  const pathname = usePathname();
  if (pathname.startsWith("/dashboard")) return null;
  return <Navbar />;
};

const PublicFooter = () => {
  const pathname = usePathname();
  if (pathname.startsWith("/dashboard")) return null;
  return <Footer />;
};

const ConditionalLayout = ({ children }) => {
  return (
    <>
      <Suspense fallback={null}>
        <PublicNavbar />
      </Suspense>

      {children}

      <Suspense fallback={null}>
        <PublicFooter />
      </Suspense>
    </>
  );
};

export default ConditionalLayout;
