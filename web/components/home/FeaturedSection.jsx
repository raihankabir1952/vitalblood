
import {
  ShieldCheck,
  Search,
  ClipboardList,
  HeartHandshake,
  ArrowRight,
} from "lucide-react";

const features = [
  {
    icon: ShieldCheck,
    title: "Trusted Donor Community",
    description:
      "Connect with a community of registered donors who are ready to help people in need.",
  },
  {
    icon: Search,
    title: "Find Donors Easily",
    description:
      "Search for blood donors quickly using blood group and location filters.",
  },
  {
    icon: ClipboardList,
    title: "Quick Donation Requests",
    description:
      "Create and manage blood donation requests with a simple and user-friendly process.",
  },
  {
    icon: HeartHandshake,
    title: "Make a Real Difference",
    description:
      "Bring donors and recipients together and become part of a life-saving community.",
  },
];

const FeaturedSection = () => {
  return (
    <section className="bg-soft px-5 py-20 md:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <span className="mb-3 inline-block rounded-full bg-surface px-4 py-2 text-sm font-semibold text-brand">
            Why VitalBlood?
          </span>

          <h2 className="text-3xl font-bold text-ink md:text-4xl">
            Making Blood Donation
            <span className="block text-brand">
              Simple and Meaningful
            </span>
          </h2>

          <p className="mt-4 text-base leading-7 text-ink-muted-strong">
            We make it easier for donors and people in need to connect.
            Every connection brings us one step closer to saving a life.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-line-soft bg-surface p-7 transition-all duration-300 hover:-translate-y-2 hover:border-danger-line/60 hover:shadow-xl"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-danger-faint text-brand transition-colors duration-300 group-hover:bg-brand-fill group-hover:text-white">
                  <Icon size={28} strokeWidth={1.8} />
                </div>

                <h3 className="mb-3 text-lg font-bold text-ink">
                  {feature.title}
                </h3>

                <p className="mb-5 text-sm leading-7 text-ink-muted-strong">
                  {feature.description}
                </p>

                <div className="flex items-center gap-2 text-sm font-semibold text-brand">
                  <span>Learn More</span>
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturedSection;
