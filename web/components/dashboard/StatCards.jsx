import { Users, Wallet, HeartHandshake } from "lucide-react";

// Static placeholder numbers for now. API integration will come later.
const stats = [
  {
    title: "Total Users (Donors)",
    value: "1,248",
    description: "Registered donors on the platform",
    icon: Users,
    iconBox: "bg-[#7F1D1D]/10 text-[#7F1D1D]",
  },
  {
    title: "Total Funding",
    value: "৳ 2,50,000",
    description: "Funds collected for blood donation",
    icon: Wallet,
    iconBox: "bg-[#DC2626]/10 text-[#DC2626]",
  },
  {
    title: "Total Blood Donation Requests",
    value: "356",
    description: "Requests created across the platform",
    icon: HeartHandshake,
    iconBox: "bg-amber-100 text-amber-800",
  },
];

const StatCards = () => {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="rounded-2xl border border-[#7F1D1D]/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  {stat.title}
                </p>
                <p className="mt-2 text-3xl font-bold text-[#7F1D1D]">
                  {stat.value}
                </p>
              </div>

              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.iconBox}`}
              >
                <Icon className="h-6 w-6" />
              </div>
            </div>

            <p className="mt-4 text-xs text-gray-500">{stat.description}</p>
          </div>
        );
      })}
    </div>
  );
};

export default StatCards;
