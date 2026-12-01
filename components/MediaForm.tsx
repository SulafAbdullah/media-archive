"use client";

import { useActionState, useState } from "react";
import { submitWithoutReset } from "@/lib/forms";
import { saveMedia } from "@/app/actions/media";
import { MAX_COVER_BYTES, MEDIA_TYPES, STATUS_LABELS, getMediaType } from "@/lib/media";
import { MEDIA_STATUS_VALUES, type FormState, type MediaItem, type MediaType } from "@/lib/types";
import { FormMessage } from "./FormMessage";
import { Icon } from "./Icon";

type Props = {
  item?: MediaItem;
  defaultType?: MediaType;
};

export function MediaForm({ item, defaultType = "book" }: Props) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveMedia, {});
  const [type, setType] = useState<MediaType>(item?.type ?? defaultType);
  const [preview, setPreview] = useState<string | null>(item?.cover_url ?? null);
  const [fileError, setFileError] = useState<string | null>(null);
  const config = getMediaType(type);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setFileError(null);
    if (!file) return;
    if (file.size > MAX_COVER_BYTES) {
      setFileError("Cover image must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }
    setPreview(URL.createObjectURL(file));
  }

  return (
    <form onSubmit={submitWithoutReset(formAction)} className="grid gap-6 md:grid-cols-[200px_1fr] lg:grid-cols-[220px_1fr]">
      {item && <input type="hidden" name="id" value={item.id} />}

      {/* Cover */}
      <div>
        <span className="label">Cover</span>
        <label
          className={`relative grid ${config?.aspect ?? "aspect-[2/3]"} w-full max-w-[160px] cursor-pointer md:max-w-[220px] place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-surface-2 text-muted transition hover:border-accent`}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- local blob preview
            <img src={preview} alt="Cover preview" className="absolute inset-0 size-full object-cover" />
          ) : (
            <span className="flex flex-col items-center gap-1 p-4 text-center text-sm">
              <Icon name="add_photo_alternate" className="text-4xl!" />
              Upload an image
            </span>
          )}
          <input type="file" name="cover" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onFileChange} className="sr-only" />
        </label>
        <p className="mt-1 text-xs text-muted">JPG, PNG, WEBP or GIF · max 5 MB</p>
        {fileError && <p className="mt-1 text-xs text-red-600">{fileError}</p>}
        {item?.cover_url && (
          <label className="mt-2 flex items-center gap-2 text-sm">
            <input type="checkbox" name="remove_cover" /> Remove cover
          </label>
        )}
      </div>

      {/* Details */}
      <div className="grid gap-4">
        <fieldset>
          <legend className="label">Type</legend>
          <div className="flex flex-wrap gap-2">
            {MEDIA_TYPES.map((t) => (
              <label
                key={t.value}
                className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition ${
                  type === t.value ? "border-accent bg-accent text-navy" : "border-line bg-surface hover:bg-surface-2"
                }`}
              >
                <input
                  type="radio"
                  name="type"
                  value={t.value}
                  checked={type === t.value}
                  onChange={() => setType(t.value)}
                  className="sr-only"
                />
                <Icon name={t.icon} className="text-lg!" />
                {t.singular}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="title" className="label">Title *</label>
            <input id="title" name="title" required maxLength={200} defaultValue={item?.title} className="field" dir="auto" />
          </div>
          <div>
            <label htmlFor="creator" className="label">{config?.creatorLabel ?? "Creator"}</label>
            <input id="creator" name="creator" maxLength={200} defaultValue={item?.creator ?? ""} className="field" dir="auto" />
          </div>
          <div>
            <label htmlFor="link" className="label">Link</label>
            <input id="link" name="link" type="url" placeholder="https://" defaultValue={item?.link ?? ""} className="field" />
          </div>
          <div>
            <label htmlFor="status" className="label">Status</label>
            <select id="status" name="status" defaultValue={item?.status ?? "done"} className="field">
              {MEDIA_STATUS_VALUES.map((s) => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="rating" className="label">Rating</label>
            <select id="rating" name="rating" defaultValue={item?.rating ?? ""} className="field">
              <option value="">No rating</option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{"★".repeat(n)} ({n})</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="consumed_on" className="label">Date</label>
            <input id="consumed_on" name="consumed_on" type="date" defaultValue={item?.consumed_on ?? ""} className="field" />
          </div>
          <div>
            <label htmlFor="tags" className="label">Tags</label>
            <input id="tags" name="tags" placeholder="summer-2024, sci-fi" defaultValue={item?.tags.join(", ") ?? ""} className="field" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="notes" className="label">Notes</label>
            <textarea id="notes" name="notes" rows={4} maxLength={5000} defaultValue={item?.notes ?? ""} className="field" dir="auto" />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_public" defaultChecked={item?.is_public ?? true} className="size-4 accent-[#ff6e43]" />
          Show on my public profile
        </label>

        <FormMessage state={state} />

        <div className="flex gap-2">
          <button type="submit" disabled={pending || Boolean(fileError)} className="btn-primary w-full sm:w-auto">
            <Icon name={pending ? "progress_activity" : "save"} className={pending ? "animate-spin" : ""} />
            {pending ? "Saving…" : item ? "Save changes" : "Add to archive"}
          </button>
        </div>
      </div>
    </form>
  );
}
