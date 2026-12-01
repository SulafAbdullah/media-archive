import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="font-display text-5xl text-accent-ink">Not found</h1>
      <p className="mt-3 text-muted">That page or item doesn’t exist (or isn’t public).</p>
      <Link href="/" className="btn-primary mt-6">Go home</Link>
    </div>
  );
}
