
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ConditionalLayout from "@/components/shared/ConditionalLayout";
import AIChatbot from "@/components/AIChatbot";
import ThemeProvider from "@/components/theme/ThemeProvider";
import AppToaster from "@/components/theme/AppToaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "VitalBlood",
  description: "Blood Donation Platform",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <ConditionalLayout>
            {children}
          </ConditionalLayout>

          <AIChatbot />

          <AppToaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
