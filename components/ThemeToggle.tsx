"use client";

import { Icon } from "./Icon";

/**
 * Sliding light/dark switch. The visual state is driven purely by the
 * `dark` class on <html> (set before paint in the root layout), so there
 * is no flash or hydration mismatch.
 */
export function ThemeToggle() {
  function toggle() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      // storage unavailable (private mode): the switch still works for this visit
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      className="relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border border-line bg-sky/40 transition-colors hover:border-accent dark:bg-navy"
    >
      <span className="absolute left-0.5 top-1/2 grid size-[26px] -translate-y-1/2 place-items-center rounded-full bg-white shadow-sm transition-transform duration-200 dark:translate-x-6 dark:bg-surface">
        {/* Visibility lives on wrappers: the icon font's own CSS sets `display` on the icon itself. */}
        <span className="grid place-items-center dark:hidden">
          <Icon name="light_mode" filled className="text-[18px]! text-accent-ink" />
        </span>
        <span className="hidden place-items-center dark:grid">
          <Icon name="dark_mode" filled className="text-[18px]! text-sky" />
        </span>
      </span>
    </button>
  );
}
