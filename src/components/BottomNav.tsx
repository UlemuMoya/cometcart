"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Phone-only tabs along the bottom of the screen, within thumb reach. Wider screens keep the top tabs.
const TABS = [
  { href: "/", label: "Home", icon: <path d="M3 11 12 4l9 7v9H3z" /> },
  {
    href: "/discover",
    label: "Discover",
    icon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
  },
  { href: "/wishlist", label: "Wishlist", icon: <path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z" /> },
];

/** `current` is the highlighted tab, or null while the page address isn't known yet. */
export function BottomTabs({ current }: { current: string | null }) {
  return (
    <nav
      aria-label="Main (phone)"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-[rgba(8,16,52,.97)] pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-3">
        {TABS.map((tab) => {
          // Gift registries live inside Wishlist, so Wishlist stays highlighted there too.
          const page = current?.startsWith("/registry") ? "/wishlist" : current;
          const on = page === tab.href || (tab.href !== "/" && !!page?.startsWith(`${tab.href}/`));
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={on ? "page" : undefined}
                className={`flex min-h-[60px] flex-col items-center justify-center gap-1 text-xs ${
                  on ? "font-semibold text-warm" : "text-mute"
                }`}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  {tab.icon}
                </svg>
                {/* Longer labels like "Add a product" wrap neatly onto two short lines. */}
                <span className="px-1 text-center leading-tight">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function BottomNav() {
  return <BottomTabs current={usePathname()} />;
}
