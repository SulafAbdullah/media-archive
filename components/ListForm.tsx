"use client";

import { useActionState, useState, type ChangeEvent } from "react";
import { saveList } from "@/app/actions/lists";
import { submitWithoutReset } from "@/lib/forms";
import type { FormState, List } from "@/lib/types";
import { FormMessage } from "./FormMessage";
import { Icon } from "./Icon";

/** Create (no `list`) or edit a list's title, description, cover and visibility. */
export function ListForm({ list }: { list?: List }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveList, {});
  const [preview, setPreview] = useState<string | null>(list?.cover_url ?? null);

  function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) setPreview(URL.createObjectURL(file));
  }

  return (
    <form onSubmit={submitWithoutReset(formAction)} className="grid max-w-lg gap-4">
      {list && <input type="hidden" name="id" value={list.id} />}
      <div>
        <label htmlFor="title" className="label">Title</label>
        <input id="title" name="title" required maxLength={80} defaultValue={list?.title ?? ""} className="field" dir="auto" placeholder="Best of 2026" />
      </div>
      <div>
        <label htmlFor="description" className="label">Description <span className="text-muted">(optional)</span></label>
        <textarea id="description" name="description" rows={3} maxLength={500} defaultValue={list?.description ?? ""} className="field" dir="auto" />
      </div>

      <div>
        <span className="label">Cover <span className="text-muted">(optional)</span></span>
        <div className="flex items-center gap-3">
          <div className="relative aspect-[3/2] w-32 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Cover preview" className="absolute inset-0 size-full object-cover" />
            ) : (
              <span className="grid size-full place-items-center px-2 text-center text-xs text-muted">Collage of the first items</span>
            )}
          </div>
          <div className="grid gap-2 text-sm">
            <label className="btn-ghost cursor-pointer">
              <Icon name="upload" /> {preview ? "Change" : "Upload"}
              <input type="file" name="cover" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onFileChange} className="sr-only" />
            </label>
            {list?.cover_url && (
              <label className="flex items-center gap-2">
                <input type="checkbox" name="remove_cover" className="size-4 accent-accent" /> Use the collage instead
              </label>
            )}
          </div>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_public" defaultChecked={list?.is_public ?? true} className="size-4 accent-accent" />
        Public: anyone with the link can see it (private items inside stay hidden)
      </label>
      <FormMessage state={state} />
      <div>
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Saving…" : list ? "Save list" : "Create list"}
        </button>
      </div>
    </form>
  );
}
