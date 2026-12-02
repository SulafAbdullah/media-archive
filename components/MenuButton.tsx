"use client";

import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icon";
import { Logo } from "./Logo";

/**
 * Desktop (≥1024px): shows/hides the sidebar and remembers the choice.
 * Smaller screens: opens the menu as a slide-in drawer.
 */
export function MenuButton({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  function onClick() {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      const collapsed = document.documentElement.classList.toggle("nav-collapsed");
      try {
        localStorage.setItem("nav", collapsed ? "collapsed" : "open");
      } catch {
        // ignore
      }
    } else {
      setOpen(true);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        aria-label="Toggle menu"
        title="Toggle menu"
        className="grid size-9 shrink-0 place-items-center rounded-xl text-ink hover:bg-surface-2"
      >
        <Icon name="menu" />
      </button>

      {/* Portaled to <body>: the header's backdrop-blur would otherwise make it
          the containing block for this fixed overlay and squeeze it into 56px. */}
      {open &&
        createPortal(
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button aria-label="Close menu" className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div
            className="absolute inset-y-0 left-0 w-64 max-w-[85%] overflow-y-auto bg-surface p-3 shadow-xl"
            // Close the drawer after following a link.
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) setOpen(false);
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="grid size-9 place-items-center rounded-xl hover:bg-surface-2"
              >
                <Icon name="close" />
              </button>
            </div>
            {children}
          </div>
        </div>,
          document.body,
        )}
    </>
  );
}
