"use client";

export function ErrorView({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <h1 className="font-display text-4xl text-accent-ink sm:text-5xl">Something went wrong</h1>
      <p className="mt-3 text-muted">{error.message || "Unexpected error."}</p>
      <button type="button" onClick={() => retry()} className="btn-primary mt-6">
        Try again
      </button>
    </div>
  );
}
