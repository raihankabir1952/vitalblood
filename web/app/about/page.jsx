
import Link from "next/link";
import {
  Heart,
  Target,
  Eye,
  Users,
  Search,
  HandHeart,
  ShieldCheck,
  ArrowRight,
  HeartPulse,
  Droplet,
} from "lucide-react";

const features = [
  {
    icon: Search,
    title: "Find Blood Donors",
    description:
      "Search for available blood donors by blood group and location.",
  },
  {
    icon: Heart,
    title: "Request Blood",
    description:
      "Create donation requests and connect with people who are ready to help.",
  },
  {
    icon: ShieldCheck,
    title: "Safe Community",
    description:
      "Role-based access and account management help maintain a responsible community.",
  },
  {
    icon: HeartPulse,
    title: "AI Assistance",
    description:
      "Get helpful educational information about blood donation through our AI assistant.",
  },
];

const steps = [
  {
    number: "01",
    title: "Join VitalBlood",
    description: "Create an account and become part of our blood donation community.",
  },
  {
    number: "02",
    title: "Find or Request",
    description: "Find donors by location and blood group, or create a donation request.",
  },
  {
    number: "03",
    title: "Connect",
    description: "Connect with potential donors and coordinate blood donation.",
  },
  {
    number: "04",
    title: "Save Lives",
    description: "Your contribution can make a meaningful difference in someone's life.",
  },
];

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-page text-ink">
      {/* Hero Section */}
      <section className="relative bg-brand-fill px-6 py-24 text-white md:py-32">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-brand-accent/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

        <div className="relative mx-auto max-w-6xl text-center">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium">
            <Heart size={16} className="text-brand-soft" />
            About VitalBlood
          </span>

          <h1 className="mx-auto max-w-4xl text-4xl font-bold leading-tight md:text-6xl">
            Connecting Blood Donors.
            <span className="mt-2 block text-brand-soft">Saving Lives.</span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-white/80 md:text-lg">
            Every drop of blood carries hope. VitalBlood brings donors and
            people in need closer together to make blood donation easier and
            more accessible.
          </p>

          <Link
            href="/donors"
            className="mt-9 inline-flex items-center gap-2 rounded-lg bg-white px-7 py-3.5 font-semibold text-[#7F1D1D] transition hover:bg-[#F5F0E8]"
          >
            Find a Donor <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* About Section */}
      <section className="px-6 py-20 md:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
          <div>
            <span className="text-sm font-bold uppercase tracking-[3px] text-brand-accent">
              Who We Are
            </span>

            <h2 className="mt-4 text-3xl font-bold leading-tight text-brand md:text-4xl">
              Making blood donation simpler and more accessible.
            </h2>

            <p className="mt-6 leading-8 text-ink-muted-strong">
              VitalBlood is a blood donation platform designed to connect
              blood donors with people who need blood. We believe that finding
              a blood donor should be easier, faster, and more organized.
            </p>

            <p className="mt-4 leading-8 text-ink-muted-strong">
              Our platform allows users to discover donors, create blood
              donation requests, manage donation activities, and learn more
              about blood donation through educational AI assistance.
            </p>
          </div>

          <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-brand-fill to-brand-accent-fill p-10 text-white">
            <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border-[30px] border-white/10" />
            <div className="absolute -bottom-16 -left-10 h-56 w-56 rounded-full border-[30px] border-white/10" />

            <div className="relative text-center">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-white/15 backdrop-blur-sm">
                <Droplet size={54} className="fill-white text-white" />
              </div>

              <h3 className="mt-7 text-3xl font-bold">
                Every Drop Matters
              </h3>
              <p className="mt-3 text-white/80">
                A small act of kindness can create a big difference.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="bg-surface px-6 py-20 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <span className="text-sm font-bold uppercase tracking-[3px] text-brand-accent">
              Our Purpose
            </span>
            <h2 className="mt-4 text-3xl font-bold text-brand md:text-4xl">
              Driven by Humanity
            </h2>
          </div>

          <div className="grid gap-7 md:grid-cols-2">
            <div className="rounded-2xl border border-danger-line/60 bg-soft p-8 md:p-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-fill text-white">
                <Target size={28} />
              </div>

              <h3 className="mt-6 text-2xl font-bold text-brand">
                Our Mission
              </h3>

              <p className="mt-4 leading-8 text-ink-muted-strong">
                To make blood donation more accessible by connecting donors
                and recipients through a simple, organized, and user-friendly
                digital platform.
              </p>
            </div>

            <div className="rounded-2xl border border-danger-line/60 bg-soft p-8 md:p-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-accent-fill text-white">
                <Eye size={28} />
              </div>

              <h3 className="mt-6 text-2xl font-bold text-brand">
                Our Vision
              </h3>

              <p className="mt-4 leading-8 text-ink-muted-strong">
                To build a connected and responsible blood donation community
                where finding a potential donor becomes easier for everyone.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20 md:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[3px] text-brand-accent">
              What We Offer
            </span>
            <h2 className="mt-4 text-3xl font-bold text-brand md:text-4xl">
              More Than Just a Platform
            </h2>
            <p className="mt-4 leading-7 text-ink-muted-strong">
              Everything is designed to make the blood donation journey
              simpler and more organized.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-danger-line/60 bg-surface p-7 transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand/10 text-brand transition group-hover:bg-brand-fill group-hover:text-white">
                    <Icon size={27} />
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-brand">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-ink-muted-strong">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-surface px-6 py-20 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <span className="text-sm font-bold uppercase tracking-[3px] text-brand-accent">
              Simple Process
            </span>
            <h2 className="mt-4 text-3xl font-bold text-brand md:text-4xl">
              How VitalBlood Works
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div key={step.number} className="relative">
                <span className="text-5xl font-extrabold text-brand-accent/20">
                  {step.number}
                </span>

                <h3 className="mt-5 text-xl font-bold text-brand">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-ink-muted-strong">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community Section */}
      <section className="px-6 py-20 md:py-24">
        <div className="mx-auto max-w-5xl rounded-3xl bg-brand-fill px-7 py-14 text-center text-white md:px-16 md:py-20">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
            <Users size={32} />
          </div>

          <h2 className="mt-7 text-3xl font-bold md:text-4xl">
            Be Someone's Reason to Smile
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-white/80">
            One donation can make a difference. Join the VitalBlood community
            and become part of something meaningful.
          </p>

          <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-7 py-3.5 font-semibold text-[#7F1D1D] transition hover:bg-[#F5F0E8]"
            >
              <HandHeart size={19} />
              Become a Donor
            </Link>

            <Link
              href="/donors"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/40 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10"
            >
              Explore Donors <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
