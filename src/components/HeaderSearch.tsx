"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { CATEGORIES } from "@/lib/categories";

// The same suggestions as the home search bar, so the header needs no extra database lookup.
const SUGGESTIONS = [...CATEGORIES, "air fryer under R1500", "wireless headphones", "55-inch TV"];

// Home and Discover have their own big search bar, so the header one would be a second box.
const HAS_OWN_SEARCH = ["/", "/discover"];

/**
 * The header's Search button and the box it opens just under the top bar, on every page except
 * Home and Discover. A plain form that sends people to Discover; without JavaScript, the button is
 * replaced by a link to Discover's own search.
 */
export function HeaderSearch({
  logo,
  tabs,
  account,
}: {
  logo: React.ReactNode;
  tabs: React.ReactNode;
  account: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openedOn, setOpenedOn] = useState(pathname);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const show = !HAS_OWN_SEARCH.includes(pathname);

  // Close it after moving to another page.
  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      {logo}
      <nav aria-label="Main">
        <ul className="flex flex-wrap gap-1.5">
          {tabs}
          {show && (
            <li>
              <button
                ref={button}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen((o) => !o)}
                className={`flex items-center gap-1.5 rounded-[3px] border px-3 py-[7px] ${
                  open ? "btn-grad border-transparent" : "border-line bg-card hover:border-mute"
                }`}
              >
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>
                <span className="sr-only md:not-sr-only">Search</span>
              </button>
              {/* Without JavaScript the button can't open the box, so this goes to Discover's search. */}
              <noscript>
                <a href="/discover" className="block rounded-[3px] border border-line bg-card px-3 py-[7px]">
                  Search
                </a>
              </noscript>
            </li>
          )}
          <li>{account}</li>
        </ul>
      </nav>
      {show && open && (
        <form
          id={panelId}
          action="/discover"
          role="search"
          onKeyDown={(e) => e.key === "Escape" && close()}
          className="flex basis-full gap-2"
        >
          <input
            ref={input}
            type="search"
            name="q"
            placeholder="Search any product, or paste a shop link"
            aria-label="Search for a product"
            list="header-search-suggestions"
            autoComplete="off"
            className="min-w-0 flex-1 rounded-[3px] border border-line bg-card px-4 py-2.5 placeholder:text-mute"
          />
          <datalist id="header-search-suggestions">
            {SUGGESTIONS.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
          <button type="submit" className="btn-grad rounded-[3px] px-4 py-2.5 font-semibold">
            Search
          </button>
        </form>
      )}
    </header>
  );
}
