
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    UserRound,
    HeartHandshake,
    History,
    Settings,
    LogOut,
    Menu,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
    Sheet,
    SheetContent,
    SheetTrigger,
} from "@/components/ui/sheet";

import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

const Sidebar = () => {
    const pathname = usePathname();
    const router = useRouter();

    const menuItems = [
        {
            name: "Overview",
            href: "/dashboard",
            icon: LayoutDashboard,
        },
        {
            name: "My Profile",
            href: "/dashboard/profile",
            icon: UserRound,
        },
        {
            name: "Donation Requests",
            href: "/dashboard/requests",
            icon: HeartHandshake,
        },
        {
            name: "Donation History",
            href: "/dashboard/history",
            icon: History,
        },
        {
            name: "Settings",
            href: "/dashboard/settings",
            icon: Settings,
        },
    ];

    // Handle logout
    const handleLogout = async () => {
        const toastId = toast.loading("Signing out...");

        try {
            const { error } = await authClient.signOut();

            if (error) {
                toast.error(error.message, { id: toastId });
                return;
            }

            toast.success("Logged out successfully!", {
                id: toastId,
            });

            router.push("/");
            router.refresh();
        } catch (error) {
            console.error("Logout error:", error);

            toast.error("Something went wrong. Please try again.", {
                id: toastId,
            });
        }
    };

    // Sidebar content
    const SidebarContent = ({ onNavigate }) => (
        <div className="flex h-full flex-col p-4">
            {/* Logo */}
            <Link
                href="/"
                onClick={onNavigate}
                className="mb-4 flex shrink-0 items-center gap-2"
            >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#7F1D1D] text-xl font-bold text-white">
                    V
                </div>

                <span className="text-xl font-bold text-[#7F1D1D]">
                    VitalBlood
                </span>
            </Link>

            <Separator className="mb-4 shrink-0 bg-[#7F1D1D]/10" />

            {/* Navigation */}
            <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto">
                {menuItems.map((item) => {
                    const Icon = item.icon;

                    const isActive =
                        item.href === "/dashboard"
                            ? pathname === item.href
                            : pathname.startsWith(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onNavigate}
                            className="block"
                        >
                            <Button
                                variant="ghost"
                                className={`w-full justify-start gap-3 ${isActive
                                        ? "bg-[#7F1D1D] text-white hover:bg-[#7F1D1D] hover:text-white"
                                        : "text-[#252525] hover:bg-[#7F1D1D]/10 hover:text-[#7F1D1D]"
                                    }`}
                            >
                                <Icon className="h-5 w-5" />
                                {item.name}
                            </Button>
                        </Link>
                    );
                })}
            </nav>

            <Separator className="my-3 shrink-0 bg-[#7F1D1D]/10" />

            {/* Logout */}
            <Button
                onClick={handleLogout}
                variant="ghost"
                className="w-full shrink-0 justify-start gap-3 text-[#7F1D1D] hover:bg-[#7F1D1D]/10"
            >
                <LogOut className="h-5 w-5" />
                Logout
            </Button>
        </div>
    );

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="hidden h-screen w-64 shrink-0 border-r border-[#7F1D1D]/10 bg-[#F5F0E8] md:block">
                <SidebarContent />
            </aside>

            {/* Mobile Sidebar */}
            <div className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between border-b border-[#7F1D1D]/10 bg-[#F5F0E8] p-3 md:hidden">
                <Link href="/" className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#7F1D1D] text-lg font-bold text-white">
                        V
                    </div>

                    <span className="text-lg font-bold text-[#7F1D1D]">
                        VitalBlood
                    </span>
                </Link>

                <Sheet>
                    <SheetTrigger
                        type="button"
                        aria-label="Open navigation menu"
                        className="flex h-10 w-10 items-center justify-center rounded-md border border-[#7F1D1D]/20 text-[#7F1D1D] hover:bg-[#7F1D1D]/10"
                    >
                        <Menu className="h-5 w-5" />
                    </SheetTrigger>

                    <SheetContent
                        side="left"
                        className="w-64 border-r border-[#7F1D1D]/10 bg-[#F5F0E8] p-0"
                    >
                        <SidebarContent onNavigate={() => { }} />
                    </SheetContent>
                </Sheet>
            </div>
        </>
    );
};

export default Sidebar;
