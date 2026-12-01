"use client";

import { Suspense, useState } from "react";
import { ActiveNavLinks } from "./ActiveNavLinks";
import { Icon } from "./Icon";
import { NavList } from "./NavLinks";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-expanded={open}
        className="grid size-10 place-items-center rounded-xl text-ink hover:bg-surface-2"
      >
        <Icon name="menu" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu">
          <button aria-label="Close menu" className="absolute inset-0 bg-black/40" onClick={close} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85%] overflow-y-auto bg-surface p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-2xl text-accent-ink">Media Archive</span>
              <button
                type="button"
                onClick={close}
                aria-label="Close menu"
                className="grid size-10 place-items-center rounded-xl hover:bg-surface-2"
              >
                <Icon name="close" />
              </button>
            </div>
            <Suspense fallback={<NavList />}>
              <ActiveNavLinks onNavigate={close} />
            </Suspense>
          </div>
        </div>
      )}
    </div>
  );
}
