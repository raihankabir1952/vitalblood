"use client";

import { useTheme } from "next-themes";
import { Toaster } from "sonner";

export default function AppToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      position="top-center"
      richColors
      closeButton
      duration={2000}
      theme={resolvedTheme === "dark" ? "dark" : "light"}
    />
  );
}
