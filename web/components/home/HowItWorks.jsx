
import {
  UserPlus,
  Search,
  HeartHandshake,
  ArrowRight,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Create an Account",
    description:
      "Join VitalBlood by creating an account and completing your donor profile.",
    icon: UserPlus,
  },
  {
    number: "02",
    title: "Find Blood Donors",
    description:
      "Search for available blood donors based on your required blood group and location.",
    icon: Search,
  },
  {
    number: "03",
    title: "Save a Life",
    description:
      "Connect with donors and help someone get the blood they urgently need.",
    icon: HeartHandshake,
  },
];

const HowItWorks = () => {
  return (
    <section className="bg-surface px-5 py-20 md:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <span className="mb-3 inline-block rounded-full bg-danger-faint px-4 py-2 text-sm font-semibold text-brand">
            Simple Process
          </span>

          <h2 className="text-3xl font-bold text-ink md:text-4xl">
            How <span className="text-brand">VitalBlood</span> Works
          </h2>

          <p className="mt-4 text-base leading-7 text-ink-muted-strong">
            Making blood donation easier with just three simple steps.
            Join our community and become someone's hope.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="group relative rounded-2xl border border-line-soft bg-soft/50 p-8 text-center transition-all duration-300 hover:-translate-y-2 hover:border-danger-line/60 hover:bg-surface hover:shadow-xl"
              >
                {/* Step Number */}
                <span className="absolute right-6 top-6 text-4xl font-bold text-brand/10">
                  {step.number}
                </span>

                {/* Icon */}
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-fill text-white transition-transform duration-300 group-hover:scale-110">
                  <Icon size={34} strokeWidth={1.8} />
                </div>

                <h3 className="mb-3 text-xl font-bold text-ink">
                  {step.title}
                </h3>

                <p className="text-sm leading-7 text-ink-muted-strong">
                  {step.description}
                </p>

                {index !== steps.length - 1 && (
                  <ArrowRight
                    className="absolute -right-6 top-1/2 hidden -translate-y-1/2 text-brand-accent/40 md:block"
                    size={28}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
