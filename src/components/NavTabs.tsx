"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/wishlist", label: "Wishlist" },
];

/** The main tabs. `current` is the highlighted tab, or null while it's unknown. */
export function Tabs({ current }: { current: string | null }) {
  return TABS.map((tab) => {
    // Also highlight the tab on its inner pages. Gift registries live inside Wishlist.
    const page = current?.startsWith("/registry") ? "/wishlist" : current;
    const isCurrent = page === tab.href || (tab.href !== "/" && !!page?.startsWith(`${tab.href}/`));
    return (
      // On phones these tabs move to the bottom of the screen (BottomNav).
      <li key={tab.href} className="hidden md:block">
        <Link
          href={tab.href}
          aria-current={isCurrent ? "page" : undefined}
          className={`block rounded-[3px] border px-3.5 py-[7px] ${
            isCurrent ? "btn-grad border-transparent" : "border-line bg-card hover:border-mute"
          }`}
        >
          {tab.label}
        </Link>
      </li>
    );
  });
}

export function ActiveTabs() {
  return <Tabs current={usePathname()} />;
}
