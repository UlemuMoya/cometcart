import Link from "next/link";
import { Suspense } from "react";
import { HeaderSearch } from "@/components/HeaderSearch";
import { ActiveTabs, Tabs } from "@/components/NavTabs";

export function SiteHeader({ account }: { account: React.ReactNode }) {
  const logo = (
    <Link
      href="/"
      className="flex items-center gap-2.5 font-display text-[32px] font-bold tracking-[.01em]"
    >
      <span className="orbit" aria-hidden="true" />
      Cometcart
    </Link>
  );
  // The highlighted tab and the header search depend on the page address, known only per visit.
  return (
    <Suspense
      fallback={
        <header className="flex flex-wrap items-center justify-between gap-3">
          {logo}
          <nav aria-label="Main">
            <ul className="flex flex-wrap gap-1.5">
              <Tabs current={null} />
              <li>{account}</li>
            </ul>
          </nav>
        </header>
      }
    >
      <HeaderSearch logo={logo} tabs={<ActiveTabs />} account={account} />
    </Suspense>
  );
}
