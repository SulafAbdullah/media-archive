import type { ReactNode } from "react";
import { SiteShell } from "@/components/Shells";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
