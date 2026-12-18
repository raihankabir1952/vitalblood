
"use client";

import { useEffect, useState } from "react";

import {
  Users,
  HeartHandshake,
  ClipboardList,
  HeartPulse,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const Statistics = () => {
  const [statistics, setStatistics] = useState({
    registeredDonors: 0,
    successfulDonations: 0,
    totalRequests: 0,
    livesImpacted: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const response = await fetch(`${API_URL}/statistics`);

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch statistics.");
        }

        setStatistics(data.statistics);
      } catch (error) {
        console.error("Statistics fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  const statisticsData = [
    {
      title: "Registered Donors",
      value: statistics.registeredDonors,
      icon: Users,
    },
    {
      title: "Successful Donations",
      value: statistics.successfulDonations,
      icon: HeartHandshake,
    },
    {
      title: "Donation Requests",
      value: statistics.totalRequests,
      icon: ClipboardList,
    },
    {
      title: "Lives Impacted",
      value: statistics.livesImpacted,
      icon: HeartPulse,
    },
  ];

  return (
    <section className="bg-[#F5F0E8] px-5 py-20 md:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-12 text-center">
          <span className="mb-3 inline-block rounded-full bg-[#7F1D1D]/10 px-4 py-2 text-sm font-semibold text-[#7F1D1D]">
            Our Impact
          </span>

          <h2 className="mb-4 text-3xl font-bold text-[#252525] md:text-4xl">
            Together, We Can Save More Lives
          </h2>

          <p className="mx-auto max-w-2xl text-gray-600">
            Every donation makes a difference. See how our community
            is working together to save lives.
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statisticsData.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="group rounded-2xl border border-[#7F1D1D]/10 bg-white p-7 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-lg"
              >
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#7F1D1D]/10 transition group-hover:bg-[#7F1D1D]">
                  <Icon
                    size={32}
                    className="text-[#7F1D1D] transition group-hover:text-white"
                  />
                </div>

                <h3 className="mb-2 text-3xl font-bold text-[#7F1D1D]">
                  {loading ? "..." : item.value.toLocaleString()}
                </h3>

                <p className="font-medium text-[#252525]">
                  {item.title}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Statistics;
