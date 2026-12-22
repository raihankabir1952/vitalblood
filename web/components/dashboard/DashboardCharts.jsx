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
  PENDING: "var(--vb-chart-warning)",
  INPROGRESS: "var(--vb-chart-info)",
  DONE: "var(--vb-chart-success)",
  CANCELED: "var(--vb-chart-brand)",
};

const ROLE_LABELS = {
  DONOR: "Donor",
  VOLUNTEER: "Volunteer",
  ADMIN: "Admin",
};

const ROLE_COLORS = {
  DONOR: "var(--vb-chart-brand)",
  VOLUNTEER: "var(--vb-chart-accent)",
  ADMIN: "var(--vb-chart-neutral)",
};

const DONATION_SERIES = [
  { key: "requests", name: "Requests", color: "var(--vb-chart-brand)" },
  { key: "completed", name: "Completed", color: "var(--vb-chart-success)" },
];

const axisProps = {
  tick: { fill: "var(--vb-chart-tick)", fontSize: 12 },
  axisLine: { stroke: "var(--vb-chart-axis)" },
  tickLine: false,
};

const legendStyle = {
  fontSize: "12px",
  paddingTop: "8px",
  color: "var(--vb-chart-tick)",
};

const tooltipProps = {
  contentStyle: {
    borderRadius: "12px",
    background: "var(--vb-chart-tooltip-bg)",
    border: "1px solid var(--vb-chart-tooltip-border)",
    boxShadow: "var(--vb-chart-tooltip-shadow)",
    fontSize: "12px",
    color: "var(--vb-ink)",
  },
  labelStyle: { color: "var(--vb-chart-label)", fontWeight: 700 },
  itemStyle: { color: "var(--vb-chart-tick)" },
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
      className={`rounded-2xl border border-brand/10 bg-surface p-5 shadow-sm ${className}`}
    >
      <h3 className="text-base font-bold text-brand">{title}</h3>
      <p className="mt-1 text-xs text-ink-muted">{description}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
};

const EmptyState = ({ message }) => {
  return (
    <div className="flex h-72 items-center justify-center rounded-xl bg-soft px-4 text-center text-sm text-ink-muted">
      {message}
    </div>
  );
};

const AnalyticsHeader = () => {
  return (
    <div>
      <h2 className="text-xl font-bold text-brand">
        Analytics Overview
      </h2>
      <p className="mt-1 text-sm text-ink-muted-strong">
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
          <Legend iconType="circle" iconSize={10} wrapperStyle={legendStyle} />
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
            stroke="var(--vb-chart-grid)"
          />
          <XAxis
            dataKey="label"
            tickFormatter={formatMonthTick}
            interval="preserveStartEnd"
            {...axisProps}
          />
          <YAxis width={44} allowDecimals={false} {...axisProps} />
          <Tooltip {...tooltipProps} />
          <Legend iconType="circle" iconSize={10} wrapperStyle={legendStyle} />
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
            stroke="var(--vb-chart-grid)"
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
    <div className="flex h-72 flex-col items-center justify-center rounded-xl bg-soft px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-accent/10 text-brand-accent">
        <Wallet className="h-7 w-7" />
      </div>
      <p className="mt-4 text-sm font-medium text-ink-muted-strong">
        Total Successful Funding
      </p>
      <p className="mt-1 text-3xl font-bold text-brand">
        {formatTaka(totalFunds)}
      </p>
      <p className="mt-2 text-xs text-ink-muted">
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
          className={`rounded-2xl border border-brand/10 bg-surface p-5 shadow-sm ${
            item > 2 ? "lg:col-span-2" : ""
          }`}
        >
          <div className="h-4 w-40 rounded bg-line" />
          <div className="mt-2 h-3 w-56 max-w-full rounded bg-elevated" />
          <div className="mt-4 h-72 rounded-xl bg-soft" />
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
        <section className="rounded-2xl border border-brand-accent/20 bg-surface p-8 text-center shadow-sm">
          <p className="text-sm font-semibold text-ink">
            We could not load the dashboard analytics.
          </p>
          <p className="mt-1 text-sm text-ink-muted">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-brand-fill px-5 text-sm font-semibold text-white transition hover:bg-brand-accent-fill"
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
    color: STATUS_COLORS[item.status] || "var(--vb-chart-brand)",
  }));

  const userRoleData = (charts.userRoles || []).map((item) => ({
    name: ROLE_LABELS[item.role] || item.role,
    value: Number(item.count || 0),
    color: ROLE_COLORS[item.role] || "var(--vb-chart-brand)",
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
              color="var(--vb-chart-accent)"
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
            color="var(--vb-chart-success)"
            emptyMessage="No completed donations have been recorded in the last 12 months."
          />
        </ChartCard>
      </div>
    </div>
  );
};

export default DashboardCharts;
