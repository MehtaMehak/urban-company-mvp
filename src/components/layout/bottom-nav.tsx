"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CalendarCheck2,
  Compass,
  House,
  UserRound,
} from "lucide-react";
import { useDemo } from "@/lib/store";
import { cn, getUpcomingReminders } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: House, match: "home" },
  {
    href: "/services",
    label: "My Services",
    icon: CalendarCheck2,
    match: "services",
  },
  { href: "/explore", label: "Explore", icon: Compass, match: "explore" },
  { href: "/reminders", label: "Reminders", icon: Bell, match: "reminders" },
  { href: "/profile", label: "Profile", icon: UserRound, match: "profile" },
];

export function BottomNav() {
  const pathname = usePathname();
  const { customer } = useDemo();
  const upcoming = getUpcomingReminders(customer.reminders).length;

  function isActive(item: (typeof navItems)[number]) {
    if (item.match === "home") return pathname === "/";
    if (item.match === "services") {
      return (
        pathname.startsWith("/services") || pathname.startsWith("/feedback")
      );
    }
    return pathname.startsWith(item.href);
  }

  if (pathname === "/feedback" || pathname.startsWith("/feedback/")) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto w-full max-w-[500px] border-t border-line bg-paper/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_24px_rgba(34,33,30,0.05)] backdrop-blur-md"
      >
        <ul className="grid grid-cols-5 items-end">
          {navItems.map((item) => {
            const active = isActive(item);
            const Icon = item.icon;
            return (
              <li key={item.href} className="flex justify-center">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex min-w-0 flex-col items-center gap-1 rounded-xl px-1.5 py-1 text-[10px] font-semibold transition-colors",
                    active ? "text-ink" : "text-muted",
                  )}
                >
                  <span
                    className={cn(
                      "relative flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                      active
                        ? "bg-ink text-paper"
                        : "bg-transparent text-muted group-hover:bg-mist",
                    )}
                  >
                    <Icon
                      size={18}
                      strokeWidth={active ? 2.2 : 1.9}
                      aria-hidden="true"
                    />
                    {item.match === "reminders" && upcoming > 0 ? (
                      <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-paper bg-teal-dark px-1 text-[8px] font-bold leading-none text-white">
                        {upcoming}
                      </span>
                    ) : null}
                  </span>
                  <span className="max-w-[64px] truncate whitespace-nowrap">
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
