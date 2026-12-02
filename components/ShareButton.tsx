"use client";

import { useState } from "react";
import { Icon } from "./Icon";

/**
 * Shares the public archive link (site.com/username).
 * Phones/tablets: native share sheet. Desktop: copies the link.
 */
export function ShareButton({
  username,
  path,
  title,
  className = "btn-ghost",
  compact,
}: {
  username: string;
  /** Path to share instead of the profile, e.g. "/sam/lists/best-of-2026". */
  path?: string;
  /** Title for the native share sheet. */
  title?: string;
  className?: string;
  /** Icon-only on phones. */
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = `${window.location.origin}${path ?? `/${username}`}`;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;

    if (isTouch && navigator.share) {
      try {
        await navigator.share({ title: title ?? `@${username} · Media Archive`, url });
      } catch {
        // user closed the share sheet
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  return (
    <button type="button" onClick={share} className={className} aria-label={compact ? (path ? "Share list" : "Share my archive") : undefined}>
      <Icon name={copied ? "check" : "share"} />
      <span aria-live="polite" className={compact ? "hidden sm:inline" : undefined}>
        {copied ? "Link copied" : "Share"}
      </span>
    </button>
  );
}
