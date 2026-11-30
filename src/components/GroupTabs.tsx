"use client";

import { useId, useRef, useState } from "react";

/**
 * Tabs like "All · Fashion · Home · Beauty · Tech". Each tab's content is made on the server
 * and passed in, so switching tabs is instant. Arrow keys move between tabs.
 */
export function GroupTabs({ label, tabs }: { label: string; tabs: { name: string; content: React.ReactNode }[] }) {
  const [current, setCurrent] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + tabs.length) % tabs.length;
    setCurrent(next);
    refs.current[next]?.focus();
  }

  return (
    <>
      <div role="tablist" aria-label={label} className="-mx-4 mb-3.5 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:gap-2 md:px-0">
        {tabs.map((t, i) => (
          <button
            key={t.name}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === current}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={i === current ? 0 : -1}
            onClick={() => setCurrent(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`flex-none whitespace-nowrap rounded-[3px] border px-3 py-[7px] text-sm md:px-3.5 ${
              i === current ? "btn-grad border-transparent" : "border-line bg-card hover:border-mute"
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div
          key={t.name}
          role="tabpanel"
          id={`${id}-panel-${i}`}
          aria-labelledby={`${id}-tab-${i}`}
          hidden={i !== current}
        >
          {t.content}
        </div>
      ))}
    </>
  );
}
