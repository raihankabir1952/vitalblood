
"use client";

import { useEffect, useState } from "react";
import { Users, Wallet, HeartHandshake } from "lucide-react";
import { toast } from "sonner";

const API_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
  }/statistics`;

const StatCards = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRequests: 0,
    totalFunds: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const token = sessionStorage.getItem("accessToken");

        if (!token) {
          throw new Error("Please login again.");
        }

        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to fetch statistics."
          );
        }

        const statistics = result.statistics;

        if (!statistics) {
          throw new Error("Statistics data not found.");
        }

        setStats({
          totalUsers: statistics.totalUsers || 0,
          totalRequests: statistics.totalRequests || 0,
          totalFunds: statistics.totalFunds || 0,
        });
      } catch (error) {
        console.error("Statistics fetch error:", error);
        toast.error(error.message || "Failed to load statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers.toLocaleString("en-BD"),
      description: "Registered active users on the platform",
      icon: Users,
      iconBox: "bg-brand/10 text-brand",
    },
    {
      title: "Total Funding",
      value: `৳ ${stats.totalFunds.toLocaleString("en-BD")}`,
      description: "Successful funds collected",
      icon: Wallet,
      iconBox: "bg-brand-accent/10 text-brand-accent",
    },
    {
      title: "Total Blood Donation Requests",
      value: stats.totalRequests.toLocaleString("en-BD"),
      description: "Requests created across the platform",
      icon: HeartHandshake,
      iconBox: "bg-warning-soft text-warning",
    },
  ];

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {statCards.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="rounded-2xl border border-brand/10 bg-surface p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-ink-muted-strong">
                  {stat.title}
                </p>

                <p className="mt-2 text-3xl font-bold text-brand">
                  {loading ? "..." : stat.value}
                </p>
              </div>

              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.iconBox}`}
              >
                <Icon className="h-6 w-6" />
              </div>
            </div>

            <p className="mt-4 text-xs text-ink-muted">
              {stat.description}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default StatCards;
