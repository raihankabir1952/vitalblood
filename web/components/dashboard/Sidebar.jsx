"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    UserRound,
    FilePlus2,
    ClipboardList,
    HeartHandshake,
    Users,
    LogOut,
    Menu,
    Wallet,
    SunMoon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
    Sheet,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import ThemeToggle from "@/components/theme/ThemeToggle";

import { authClient, useSession } from "@/lib/auth-client";
import { ROLE_LABELS } from "@/lib/donation-constants";
import { toast } from "sonner";

// Menu items allowed for each role
const ROLE_MENUS = {
    DONOR: [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        {
            name: "Create Donation Request",
            href: "/dashboard/create-donation-request",
            icon: FilePlus2,
        },
        {
            name: "My Donation Requests",
            href: "/dashboard/my-donation-requests",
            icon: ClipboardList,
        },
        {
            name: "Donation Requests",
            href: "/donation-requests",
            icon: HeartHandshake,
        },
        {
            name: "Funding",
            href: "/dashboard/funding",
            icon: Wallet,
        },
        { name: "My Profile", href: "/dashboard/profile", icon: UserRound },

    ],

    VOLUNTEER: [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        {
            name: "All Blood Donation Requests",
            href: "/dashboard/all-blood-donation-request",
            icon: HeartHandshake,
        },
        {
            name: "Donation Requests",
            href: "/donation-requests",
            icon: HeartHandshake,
        },
        {
            name: "Funding",
            href: "/dashboard/funding",
            icon: Wallet,
        },
        { name: "My Profile", href: "/dashboard/profile", icon: UserRound },
    ],

    ADMIN: [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { name: "All Users", href: "/dashboard/all-users", icon: Users },
        {
            name: "All Blood Donation Requests",
            href: "/dashboard/all-blood-donation-request",
            icon: HeartHandshake,
        },
        {
            name: "Donation Requests",
            href: "/donation-requests",
            icon: HeartHandshake,
        },
        {
            name: "Funding",
            href: "/dashboard/funding",
            icon: Wallet,
        },
        { name: "My Profile", href: "/dashboard/profile", icon: UserRound },
    ],
};

// Sidebar content
const SidebarContent = ({
    onNavigate,
    isPending,
    user,
    role,
    menuItems,
    pathname,
    onLogout,
}) => (
    <div className="flex h-full flex-col p-4">
        {/* Logo */}
        <Link
            href="/"
            onClick={onNavigate}
            className="mb-4 flex shrink-0 items-center gap-2"
        >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-fill text-xl font-bold text-white">
                V
            </div>

            <span className="text-xl font-bold text-brand">
                VitalBlood
            </span>
        </Link>

        <Separator className="mb-4 shrink-0 bg-brand/10" />

        {/* User info */}
        {!isPending && user && (
            <div className="mb-4 flex shrink-0 items-center gap-3 rounded-xl border border-brand/10 bg-surface p-3">
                {user.image ? (
                    <img
                        src={user.image}
                        alt={user.name || "User"}
                        className="h-9 w-9 shrink-0 rounded-full border border-brand/20 object-cover"
                    />
                ) : (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-fill text-sm font-bold text-white">
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                )}

                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                        {user.name}
                    </p>
                    <p className="text-xs font-medium text-brand">
                        {ROLE_LABELS[role] || "Donor"}
                    </p>
                </div>
            </div>
        )}

        {/* Appearance */}
        <div className="mb-4 flex shrink-0 items-center justify-between rounded-xl border border-brand/10 bg-surface px-3 py-2">
            <span className="flex items-center gap-2 text-sm font-medium text-ink-muted-strong">
                <SunMoon className="h-4 w-4 text-brand" />
                Theme
            </span>
            <ThemeToggle plain />
        </div>

        {/* Navigation */}
        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto">
            {isPending ? (
                // Loading placeholders to avoid flashing wrong links
                <div className="space-y-2">
                    {[0, 1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="h-9 w-full animate-pulse rounded-lg bg-brand/10"
                        />
                    ))}
                </div>
            ) : (
                menuItems.map((item) => {
                    const Icon = item.icon;

                    const isActive =
                        item.href === "/dashboard"
                            ? pathname === item.href
                            : pathname === item.href ||
                            pathname.startsWith(`${item.href}/`);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onNavigate}
                            className="block"
                        >
                            <Button
                                variant="ghost"
                                className={`h-auto w-full justify-start gap-3 whitespace-normal py-2 text-left ${isActive
                                    ? "bg-brand-fill text-white hover:bg-brand-fill hover:text-white"
                                    : "text-ink hover:bg-brand/10 hover:text-brand"
                                    }`}
                            >
                                <Icon className="h-5 w-5 shrink-0" />
                                {item.name}
                            </Button>
                        </Link>
                    );
                })
            )}
        </nav>

        <Separator className="my-3 shrink-0 bg-brand/10" />

        {/* Logout */}
        <Button
            onClick={() => {
                if (onNavigate) onNavigate();
                onLogout();
            }}
            variant="ghost"
            className="group h-11 w-full shrink-0 justify-start gap-3 rounded-xl border border-brand/10 bg-surface px-3 text-sm font-semibold text-brand shadow-sm transition-all hover:border-brand-accent/20 hover:bg-brand-accent/5 hover:text-brand-accent"
        >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand transition-colors group-hover:bg-brand-accent/10 group-hover:text-brand-accent">
                <LogOut className="h-4 w-4" />
            </span>
            Logout
        </Button>
    </div>
);

const Sidebar = () => {
    const pathname = usePathname();
    const router = useRouter();
    const [sheetOpen, setSheetOpen] = useState(false);

    const { data: session, isPending } = useSession();
    const user = session?.user;

    const role = (user?.role || "DONOR").toUpperCase();
    const menuItems = user ? ROLE_MENUS[role] || ROLE_MENUS.DONOR : [];

    // Handle logout
    const handleLogout = async () => {
        const toastId = toast.loading("Signing out...");

        try {
            const { error } = await authClient.signOut();

            if (error) {
                toast.error(error.message, { id: toastId });
                return;
            }

            sessionStorage.removeItem("accessToken");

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

    const sidebarProps = {
        isPending,
        user,
        role,
        menuItems,
        pathname,
        onLogout: handleLogout,
    };

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="hidden h-screen w-64 shrink-0 border-r border-brand/10 bg-sidebar-bg md:sticky md:top-0 md:block">
                <SidebarContent {...sidebarProps} />
            </aside>

            {/* Mobile Sidebar */}
            <div className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between border-b border-brand/10 bg-sidebar-bg p-3 md:hidden">
                <Link href="/" className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-fill text-lg font-bold text-white">
                        V
                    </div>

                    <span className="text-lg font-bold text-brand">
                        VitalBlood
                    </span>
                </Link>

                <div className="flex items-center gap-1">
                    <ThemeToggle />

                    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                        <SheetTrigger
                            type="button"
                            aria-label="Open navigation menu"
                            className="flex h-10 w-10 items-center justify-center rounded-md border border-brand/20 text-brand hover:bg-brand/10"
                        >
                            <Menu className="h-5 w-5" />
                        </SheetTrigger>

                        <SheetContent
                            side="left"
                            className="w-64 border-r border-brand/10 bg-sidebar-bg p-0"
                        >
                            <SheetTitle className="sr-only">
                                Navigation Menu
                            </SheetTitle>
                            <SidebarContent
                                {...sidebarProps}
                                onNavigate={() => setSheetOpen(false)}
                            />
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </>
    );
};

export default Sidebar;
