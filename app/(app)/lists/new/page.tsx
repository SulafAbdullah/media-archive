import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { ListForm } from "@/components/ListForm";

export const metadata: Metadata = { title: "New list" };

export default function NewListPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/lists" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <Icon name="arrow_back" className="text-base!" /> Back to lists
      </Link>
      <h1 className="mb-6 font-display text-3xl text-accent-ink sm:text-4xl">New list</h1>
      <section className="rounded-2xl border border-line bg-surface p-6">
        <ListForm />
      </section>
      <p className="mt-3 text-sm text-muted">You’ll add items on the next screen.</p>
    </div>
  );
}
