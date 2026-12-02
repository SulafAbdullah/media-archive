"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export type SwipeTab = { id: string; label: string; count?: number; content: ReactNode };

/**
 * Profile-style tabs (like X): an underlined tab bar on top, and panels you can
 * swipe between. The panels are a CSS scroll-snap row, so swiping is native;
 * the bar follows the scroll position and tapping a tab scrolls to its panel.
 */
export function SwipeTabs({ tabs, initial, label }: { tabs: SwipeTab[]; initial?: string; label: string }) {
  const startIndex = Math.max(0, tabs.findIndex((t) => t.id === initial));
  const [active, setActive] = useState(startIndex);
  const track = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);

  // Land on the requested tab without an animation.
  useEffect(() => {
    const el = track.current;
    if (el && startIndex > 0) el.scrollTo({ left: startIndex * el.clientWidth, behavior: "instant" });
  }, [startIndex]);

  // The row is only as tall as the visible panel, so a short panel doesn't leave a tall empty gap.
  const fitHeight = useCallback(() => {
    const el = track.current;
    const panel = panels.current[active];
    if (el && panel) el.style.height = `${panel.offsetHeight}px`;
  }, [active]);

  useEffect(() => {
    fitHeight();
    const panel = panels.current[active];
    if (!panel) return;
    const observer = new ResizeObserver(fitHeight);
    observer.observe(panel);
    return () => observer.disconnect();
  }, [active, fitHeight]);

  function onScroll() {
    const el = track.current;
    if (!el || el.clientWidth === 0) return;
    const index = Math.round(Math.abs(el.scrollLeft) / el.clientWidth);
    setActive((prev) => (prev === index ? prev : Math.min(index, tabs.length - 1)));
  }

  function go(index: number) {
    const el = track.current;
    if (el) el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const next = e.key === "ArrowRight" ? active + 1 : e.key === "ArrowLeft" ? active - 1 : null;
    if (next === null || next < 0 || next >= tabs.length) return;
    e.preventDefault();
    go(next);
    document.getElementById(`tab-${tabs[next].id}`)?.focus();
  }

  return (
    <div>
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="mb-5 flex border-b border-line">
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            role="tab"
            type="button"
            aria-selected={active === i}
            aria-controls={`panel-${tab.id}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => go(i)}
            className={`relative flex-1 px-4 py-3 text-center text-[15px] transition hover:bg-surface-2 sm:flex-none ${
              active === i ? "font-bold text-ink" : "text-muted"
            }`}
          >
            {tab.label}
            {tab.count !== undefined && <span className="ml-1.5 text-sm font-normal text-muted">{tab.count}</span>}
            {active === i && <span className="absolute inset-x-3 bottom-0 h-1 rounded-full bg-accent" aria-hidden="true" />}
          </button>
        ))}
      </div>

      <div
        ref={track}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory items-start overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((tab, i) => (
          <div
            key={tab.id}
            id={`panel-${tab.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${tab.id}`}
            ref={(el) => {
              panels.current[i] = el;
            }}
            inert={active !== i}
            className="w-full min-w-0 shrink-0 snap-start snap-always"
          >
            {tab.content}
          </div>
        ))}
      </div>
    </div>
  );
}
