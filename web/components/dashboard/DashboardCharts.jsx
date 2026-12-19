"use client";

import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const STATUS_LABELS = {
  PENDING: "Pending",
  INPROGRESS: "In Progress",
  DONE: "Completed",
  CANCELED: "Canceled",
};

const STATUS_COLORS = {
  PENDING: "#D97706",
  INPROGRESS: "#2563EB",
  DONE: "#16A34A",
  CANCELED: "#DC2626",
};

const ROLE_LABELS = {
  DONOR: "Donor",
  VOLUNTEER: "Volunteer",
  ADMIN: "Admin",
};

const ROLE_COLORS = {
  DONOR: "#7F1D1D",
  VOLUNTEER: "#DC2626",
  ADMIN: "#252525",
};

const DONATION_SERIES = [
  { key: "requests", name: "Requests", color: "#7F1D1D" },
  { key: "completed", name: "Completed", color: "#16A34A" },
];

const axisProps = {
  tick: { fill: "#252525", fontSize: 12 },
  axisLine: { stroke: "#D6D3D1" },
  tickLine: false,
};

const tooltipProps = {
  contentStyle: {
    borderRadius: "12px",
    border: "1px solid rgba(127, 29, 29, 0.15)",
    boxShadow: "0 8px 24px rgba(37, 37, 37, 0.08)",
    fontSize: "12px",
  },
  labelStyle: { color: "#7F1D1D", fontWeight: 700 },
};

// Format BDT amount
const formatTaka = (amount) => {
  return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
};

// Show short month names on the X axis (for example "Jan")
const formatMonthTick = (label) => {
  return String(label || "").split(" ")[0];
};

// Shared card wrapper for every chart
const ChartCard = ({ title, description, className = "", children }) => {
  return (
    <section
      className={`rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm ${className}`}
    >
      <h3 className="text-base font-bold text-[#7F1D1D]">{title}</h3>
      <p className="mt-1 text-xs text-gray-500">{description}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
};

const EmptyState = ({ message }) => {
  return (
    <div className="flex h-72 items-center justify-center rounded-xl bg-[#F5F0E8] px-4 text-center text-sm text-gray-500">
      {message}
    </div>
  );
};

const AnalyticsHeader = () => {
  return (
    <div>
      <h2 className="text-xl font-bold text-[#7F1D1D]">
        Analytics Overview
      </h2>
      <p className="mt-1 text-sm text-gray-600">
        Live insights from donation requests, users, and successful funding
        payments.
      </p>
    </div>
  );
};

// Reusable donut chart for status and role counts
const DonutChart = ({ data, emptyMessage }) => {
  const total = data.reduce((sum, item) => sum + Number(item.value || 0), 0);

  if (!total) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="50%"
            outerRadius="76%"
            paddingAngle={2}
          >
            {data.map((item) => (
              <Cell key={item.name} fill={item.color} />
            ))}
          </Pie>
          <Tooltip {...tooltipProps} />
          <Legend
            iconType="circle"
            iconSize={10}
            wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

// Reusable monthly bar chart
const MonthlyBarChart = ({ data, series, emptyMessage }) => {
  const hasData = data.some((item) =>
    series.some((line) => Number(item[line.key] || 0) > 0)
  );

  if (!hasData) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#E7E5E4"
          />
          <XAxis
            dataKey="label"
            tickFormatter={formatMonthTick}
            interval="preserveStartEnd"
            {...axisProps}
          />
          <YAxis width={44} allowDecimals={false} {...axisProps} />
          <Tooltip {...tooltipProps} />
          <Legend
            iconType="circle"
            iconSize={10}
            wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
          />
          {series.map((line) => (
            <Bar
              key={line.key}
              dataKey={line.key}
              name={line.name}
              fill={line.color}
              radius={[6, 6, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// Reusable monthly line chart
const MonthlyLineChart = ({
  data,
  dataKey,
  name,
  color,
  valueFormatter,
  emptyMessage,
}) => {
  const hasData = data.some((item) => Number(item[dataKey] || 0) > 0);

  if (!hasData) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 8, right: 16, left: valueFormatter ? 4 : -8, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#E7E5E4"
          />
          <XAxis
            dataKey="label"
            tickFormatter={formatMonthTick}
            interval="preserveStartEnd"
            {...axisProps}
          />
          <YAxis
            width={valueFormatter ? 76 : 44}
            allowDecimals={false}
            tickFormatter={valueFormatter}
            {...axisProps}
          />
          <Tooltip
            {...tooltipProps}
            formatter={(value) => [
              valueFormatter ? valueFormatter(value) : value,
              name,
            ]}
          />
          <Line
            type="monotone"
            dataKey={dataKey}
            name={name}
            stroke={color}
            strokeWidth={3}
            dot={{ r: 4, fill: color }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

const FundingSummary = ({ totalFunds }) => {
  const hasFunding = Number(totalFunds || 0) > 0;

  return (
    <div className="flex h-72 flex-col items-center justify-center rounded-xl bg-[#F5F0E8] px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#DC2626]/10 text-[#DC2626]">
        <Wallet className="h-7 w-7" />
      </div>
      <p className="mt-4 text-sm font-medium text-gray-600">
        Total Successful Funding
      </p>
      <p className="mt-1 text-3xl font-bold text-[#7F1D1D]">
        {formatTaka(totalFunds)}
      </p>
      <p className="mt-2 text-xs text-gray-500">
        {hasFunding
          ? "Only successful payments are included."
          : "No successful funding payments have been recorded yet."}
      </p>
    </div>
  );
};

const ChartsSkeleton = () => {
  return (
    <div className="grid animate-pulse gap-5 lg:grid-cols-2">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className={`rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm ${
            item > 2 ? "lg:col-span-2" : ""
          }`}
        >
          <div className="h-4 w-40 rounded bg-gray-200" />
          <div className="mt-2 h-3 w-56 max-w-full rounded bg-gray-100" />
          <div className="mt-4 h-72 rounded-xl bg-[#F5F0E8]" />
        </div>
      ))}
    </div>
  );
};

const DashboardCharts = ({ role }) => {
  const [statistics, setStatistics] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const isAdmin = role === "ADMIN";

  useEffect(() => {
    let cancelled = false;

    const fetchDashboardCharts = async () => {
      try {
        const token = sessionStorage.getItem("accessToken");

        if (!token) {
          throw new Error("Please login again.");
        }

        const response = await fetch(`${API_URL}/statistics/dashboard`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to fetch dashboard analytics."
          );
        }

        if (!result.statistics || !result.charts) {
          throw new Error("Dashboard analytics data not found.");
        }

        if (!cancelled) {
          setStatistics(result.statistics);
          setCharts(result.charts);
        }
      } catch (fetchError) {
        console.error("Dashboard analytics fetch error:", fetchError);

        if (!cancelled) {
          setError(
            fetchError.message || "Failed to fetch dashboard analytics."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDashboardCharts();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  if (loading) {
    return (
      <div className="mt-8 space-y-5">
        <AnalyticsHeader />
        <ChartsSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-8 space-y-5">
        <AnalyticsHeader />
        <section className="rounded-2xl border border-[#DC2626]/20 bg-white p-8 text-center shadow-sm">
          <p className="text-sm font-semibold text-[#252525]">
            We could not load the dashboard analytics.
          </p>
          <p className="mt-1 text-sm text-gray-500">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[#7F1D1D] px-5 text-sm font-semibold text-white transition hover:bg-[#DC2626]"
          >
            Try Again
          </button>
        </section>
      </div>
    );
  }

  const donationStatusData = (charts.donationStatus || []).map((item) => ({
    name: STATUS_LABELS[item.status] || item.status,
    value: Number(item.count || 0),
    color: STATUS_COLORS[item.status] || "#7F1D1D",
  }));

  const userRoleData = (charts.userRoles || []).map((item) => ({
    name: ROLE_LABELS[item.role] || item.role,
    value: Number(item.count || 0),
    color: ROLE_COLORS[item.role] || "#7F1D1D",
  }));

  const monthlyDonations = Array.isArray(charts.monthlyDonations)
    ? charts.monthlyDonations
    : [];

  const monthlyFunding = Array.isArray(charts.monthlyFunding)
    ? charts.monthlyFunding
    : [];

  if (isAdmin) {
    return (
      <div className="mt-8 space-y-5">
        <AnalyticsHeader />

        <div className="grid gap-5 lg:grid-cols-2">
          <ChartCard
            title="Donation Status Overview"
            description="Donation requests grouped by their current status."
          >
            <DonutChart
              data={donationStatusData}
              emptyMessage="No donation requests have been recorded yet."
            />
          </ChartCard>

          <ChartCard
            title="User Role Distribution"
            description="Registered users grouped by their account role."
          >
            <DonutChart
              data={userRoleData}
              emptyMessage="No user accounts have been recorded yet."
            />
          </ChartCard>

          <ChartCard
            className="lg:col-span-2"
            title="Monthly Donation Trends"
            description="Donation requests and completed donations over the last 12 months."
          >
            <MonthlyBarChart
              data={monthlyDonations}
              series={DONATION_SERIES}
              emptyMessage="No donation requests have been recorded in the last 12 months."
            />
          </ChartCard>

          <ChartCard
            className="lg:col-span-2"
            title="Monthly Funding Overview"
            description="Successful funding amounts received over the last 12 months."
          >
            <MonthlyLineChart
              data={monthlyFunding}
              dataKey="amount"
              name="Successful Funding"
              color="#DC2626"
              valueFormatter={formatTaka}
              emptyMessage="No successful funding has been recorded in the last 12 months."
            />
          </ChartCard>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-5">
      <AnalyticsHeader />

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard
          className="lg:col-span-2"
          title="Donation Activity"
          description="Monthly donation requests compared with completed donations."
        >
          <MonthlyBarChart
            data={monthlyDonations}
            series={DONATION_SERIES}
            emptyMessage="No donation activity has been recorded in the last 12 months."
          />
        </ChartCard>

        <ChartCard
          title="Donation Status Overview"
          description="Donation requests grouped by their current status."
        >
          <DonutChart
            data={donationStatusData}
            emptyMessage="No donation requests have been recorded yet."
          />
        </ChartCard>

        <ChartCard
          title="Funding Summary"
          description="Total successful funding collected for VitalBlood."
        >
          <FundingSummary totalFunds={statistics?.totalFunds || 0} />
        </ChartCard>

        <ChartCard
          className="lg:col-span-2"
          title="Monthly Donation Trends"
          description="Completed donations over the last 12 months."
        >
          <MonthlyLineChart
            data={monthlyDonations}
            dataKey="completed"
            name="Completed Donations"
            color="#16A34A"
            emptyMessage="No completed donations have been recorded in the last 12 months."
          />
        </ChartCard>
      </div>
    </div>
  );
};

export default DashboardCharts;
