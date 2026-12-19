
"use client";

import { useEffect, useState } from "react";

import {
  Users,
  HeartHandshake,
  ClipboardList,
  HeartPulse,
  Wallet,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Animated Counter Component
const CountUp = ({ value, duration = 1800, prefix = "" }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime = null;
    let animationFrame;

    setCount(0);

    const animate = (timestamp) => {
      if (!startTime) {
        startTime = timestamp;
      }

      const progress = Math.min(
        (timestamp - startTime) / duration,
        1
      );

      // Smooth animation
      const easeOut = 1 - Math.pow(1 - progress, 3);

      const currentCount = Math.floor(value * easeOut);

      setCount(currentCount);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setCount(value);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, [value, duration]);

  return (
    <>
      {prefix}
      {count.toLocaleString("en-BD")}
    </>
  );
};

const Statistics = () => {
  const [statistics, setStatistics] = useState({
    totalUsers: 0,
    successfulDonations: 0,
    totalRequests: 0,
    livesImpacted: 0,
    totalFunds: 0,
  });

  const [loading, setLoading] = useState(true);

  // Fetch Statistics
  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const response = await fetch(`${API_URL}/statistics`);

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to fetch statistics."
          );
        }

        setStatistics({
          totalUsers: data.statistics?.totalUsers || 0,
          successfulDonations:
            data.statistics?.successfulDonations || 0,
          totalRequests: data.statistics?.totalRequests || 0,
          livesImpacted: data.statistics?.livesImpacted || 0,
          totalFunds: data.statistics?.totalFunds || 0,
        });
      } catch (error) {
        console.error("Statistics fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  // Statistics Data
  const statisticsData = [
    {
      title: "Total Users",
      value: statistics.totalUsers,
      description: "Registered active users on our platform",
      icon: Users,
    },
    {
      title: "Successful Donations",
      value: statistics.successfulDonations,
      description: "Lives helped through blood donations",
      icon: HeartHandshake,
    },
    {
      title: "Donation Requests",
      value: statistics.totalRequests,
      description: "Requests created across the platform",
      icon: ClipboardList,
    },
    {
      title: "Lives Impacted",
      value: statistics.livesImpacted,
      description: "People who received a new chance at life",
      icon: HeartPulse,
    },
    {
      title: "Total Funding",
      value: statistics.totalFunds,
      prefix: "৳ ",
      description: "Funds collected for blood donation",
      icon: Wallet,
    },
  ];

  return (
    <section className="relative overflow-hidden bg-[#F5F0E8] px-5 py-20 md:px-8">

      {/* Background Decoration */}
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-red-100/50 blur-3xl" />

      <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-red-100/50 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-14 text-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#7F1D1D]/10 bg-white px-5 py-2 text-sm font-semibold text-[#7F1D1D] shadow-sm">
            <HeartPulse size={17} />
            Our Impact
          </span>

          <h2 className="mb-4 text-3xl font-extrabold leading-tight text-[#252525] md:text-4xl lg:text-5xl">
            Together, We Can{" "}
            <span className="text-[#7F1D1D]">
              Save More Lives
            </span>
          </h2>

          <p className="mx-auto max-w-2xl text-base leading-relaxed text-gray-600 md:text-lg">
            Every donation makes a difference. See how our
            community is working together to save lives.
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">

          {statisticsData.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="group relative overflow-hidden rounded-2xl border border-[#7F1D1D]/10 bg-white px-5 py-8 text-center shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-[#7F1D1D]/30 hover:shadow-xl"
              >
                {/* Top Accent */}
                <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#7F1D1D] via-[#DC2626] to-[#FCA5A5] opacity-70" />

                {/* Icon */}
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#7F1D1D]/10 transition-all duration-300 group-hover:scale-110 group-hover:bg-[#7F1D1D]">
                  <Icon
                    size={34}
                    strokeWidth={1.8}
                    className="text-[#7F1D1D] transition-colors duration-300 group-hover:text-white"
                  />
                </div>

                {/* Animated Value */}
                <h3 className="mb-3 flex min-h-10 items-center justify-center text-3xl font-extrabold tracking-tight text-[#7F1D1D] md:text-4xl">
                  {loading ? (
                    "..."
                  ) : (
                    <CountUp
                      value={item.value}
                      prefix={item.prefix || ""}
                      duration={1800}
                    />
                  )}
                </h3>

                {/* Title */}
                <h4 className="mb-3 text-base font-bold text-[#252525]">
                  {item.title}
                </h4>

                {/* Description */}
                <p className="text-sm leading-relaxed text-gray-500">
                  {item.description}
                </p>

                {/* Bottom Decoration */}
                <div
                  className={`absolute -bottom-8 -right-8 h-20 w-20 rounded-full bg-[#7F1D1D]/5 transition-all duration-300 group-hover:scale-150 ${
                    index % 2 === 0 ? "bg-red-100/50" : ""
                  }`}
                />
              </div>
            );
          })}

        </div>
      </div>
    </section>
  );
};

export default Statistics;
