
import Image from "next/image";
import Link from "next/link";
import { Home, LayoutDashboard, Droplets } from "lucide-react";

export default function NotFound() {
    return (
        <main className="min-h-screen bg-page flex items-center justify-center px-6 py-12">
            <div className="w-full max-w-xl text-center">

                {/* Logo */}
                <Link href="/" className="inline-block mb-10">
                    <Image
                        src="/images/logo.png"
                        alt="VitalBlood Logo"
                        width={180}
                        height={70}
                        priority
                        className="mx-auto object-contain"
                    />
                </Link>

                {/* 404 Illustration */}
                <div className="relative mb-6">
                    <h1 className="text-[110px] sm:text-[150px] font-extrabold leading-none tracking-tighter text-brand">
                        404
                    </h1>

                    <div className="absolute top-0 right-10 sm:right-20 animate-bounce">
                        <Droplets
                            size={38}
                            className="text-brand-accent fill-brand-accent"
                        />
                    </div>
                </div>

                {/* Message */}
                <h2 className="text-2xl sm:text-3xl font-bold text-ink mb-4">
                    Oops! This blood drop got lost! 🩸
                </h2>

                <p className="text-ink-muted-strong text-base sm:text-lg leading-relaxed max-w-md mx-auto mb-9">
                    Looks like this page has gone missing. Don't worry!
                    Even blood drops need directions sometimes.
                    Let's get you back on track.
                </p>

                {/* Navigation Buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link
                        href="/"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-lg bg-brand-fill text-white font-semibold hover:bg-brand-fill-deep transition-all duration-300 hover:-translate-y-1 shadow-md"
                    >
                        <Home size={18} />
                        Back to Home
                    </Link>

                    <Link
                        href="/dashboard"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-lg border-2 border-brand text-brand font-semibold hover:bg-brand-fill hover:text-white transition-all duration-300"
                    >
                        <LayoutDashboard size={18} />
                        Go to Dashboard
                    </Link>
                </div>

                {/* Footer */}
                <p className="mt-14 text-sm text-ink-muted">
                    © 2026 VitalBlood. Every drop counts. ❤️        </p>
            </div>
        </main>
    );
}
