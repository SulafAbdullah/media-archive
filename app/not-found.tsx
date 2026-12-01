import Link from "next/link";
import { SiteShell } from "@/components/Shells";

export default function NotFound() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="font-display text-4xl text-accent-ink sm:text-5xl">Not found</h1>
        <p className="mt-3 text-muted">That page, profile or item doesn’t exist (or isn’t public).</p>
        <Link href="/" className="btn-primary mt-6">Go home</Link>
      </div>
    </SiteShell>
  );
}
