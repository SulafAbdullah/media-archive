"use client";

import { useActionState, useState } from "react";
import { submitWithoutReset } from "@/lib/forms";
import { saveMedia } from "@/app/actions/media";
import { slugify } from "@/lib/categories";
import {
  CATEGORY_PRESETS,
  COVER_ASPECT_CLASS,
  COVER_ASPECT_LABELS,
  DEFAULT_CATEGORY_ICON,
  DEFAULT_CREATOR_LABEL,
  ICON_CHOICES,
  MAX_COVER_BYTES,
  STATUS_LABELS,
} from "@/lib/media";
import {
  COVER_ASPECT_VALUES,
  MEDIA_STATUS_VALUES,
  type Category,
  type CoverAspect,
  type FormState,
  type MediaItem,
} from "@/lib/types";
import { FormMessage } from "./FormMessage";
import { Icon } from "./Icon";

type Props = {
  item?: MediaItem;
  /** The user's existing categories. */
  categories: Category[];
  /** Category name to preselect (e.g. when adding from a filtered archive). */
  defaultCategory?: string;
};

export function MediaForm({ item, categories, defaultCategory = "" }: Props) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveMedia, {});
  const [category, setCategory] = useState(
    categories.find((c) => c.id === item?.category_id)?.name ?? defaultCategory,
  );
  const [preview, setPreview] = useState<string | null>(item?.cover_url ?? null);
  const [fileError, setFileError] = useState<string | null>(null);

  // Settings for a brand-new category (ignored by the server if it already exists).
  const [newIcon, setNewIcon] = useState<string | null>(null);
  const [newAspect, setNewAspect] = useState<CoverAspect | null>(null);
  const [newLabel, setNewLabel] = useState<string | null>(null);

  const slug = slugify(category);
  const trimmed = category.trim();
  const existing = trimmed
    ? categories.find((c) => c.slug === slug || c.name.toLowerCase() === trimmed.toLowerCase())
    : undefined;
  const preset = CATEGORY_PRESETS.find((p) => p.slug === slug);
  const isNew = Boolean(trimmed) && !existing;

  const icon = existing?.icon ?? newIcon ?? preset?.icon ?? DEFAULT_CATEGORY_ICON;
  const aspect = existing?.cover_aspect ?? newAspect ?? preset?.cover_aspect ?? "portrait";
  const creatorLabel = existing?.creator_label ?? newLabel ?? preset?.creator_label ?? DEFAULT_CREATOR_LABEL;

  // Quick picks: the user's categories, then starter ideas they don't have yet.
  const suggestions = CATEGORY_PRESETS.filter((p) => !categories.some((c) => c.slug === p.slug));
  const chips = [
    ...categories.map((c) => ({ key: c.id, name: c.name, icon: c.icon })),
    ...suggestions.map((p) => ({ key: p.slug, name: p.name, icon: p.icon })),
  ];

  function pick(name: string) {
    setCategory(name);
    setNewIcon(null);
    setNewAspect(null);
    setNewLabel(null);
  }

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
          className={`relative grid ${COVER_ASPECT_CLASS[aspect]} w-full max-w-[160px] cursor-pointer md:max-w-[220px] place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-surface-2 text-muted transition hover:border-accent`}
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
          <legend className="label">Category *</legend>
          {chips.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-2">
              {chips.map((c) => {
                const active = c.name.toLowerCase() === trimmed.toLowerCase();
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => pick(c.name)}
                    aria-pressed={active}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition ${
                      active ? "border-accent bg-accent text-navy" : "border-line bg-surface hover:bg-surface-2"
                    }`}
                  >
                    <Icon name={c.icon} className="text-lg!" />
                    {c.name}
                  </button>
                );
              })}
            </div>
          )}
          <input
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            maxLength={40}
            placeholder="Pick one above, or type a new one (Podcasts, Games…)"
            className="field"
            dir="auto"
            aria-label="Category"
          />

          {isNew && (
            <div className="mt-3 grid gap-3 rounded-2xl border border-dashed border-line p-3 sm:grid-cols-2">
              <p className="text-sm text-muted sm:col-span-2">
                “{trimmed}” is new, so it will be created. It disappears again when its last item is removed.
              </p>
              <div>
                <label htmlFor="category_aspect" className="label">Cover shape</label>
                <select
                  id="category_aspect"
                  name="category_aspect"
                  value={aspect}
                  onChange={(e) => setNewAspect(e.target.value as CoverAspect)}
                  className="field"
                >
                  {COVER_ASPECT_VALUES.map((a) => (
                    <option key={a} value={a}>{COVER_ASPECT_LABELS[a]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="category_creator_label" className="label">Creator is called</label>
                <input
                  id="category_creator_label"
                  name="category_creator_label"
                  value={creatorLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  maxLength={30}
                  placeholder="Author, Artist, Developer…"
                  className="field"
                  dir="auto"
                />
              </div>
              <div className="sm:col-span-2">
                <span className="label">Icon</span>
                <input type="hidden" name="category_icon" value={icon} />
                <div className="flex flex-wrap gap-1.5">
                  {ICON_CHOICES.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setNewIcon(name)}
                      aria-label={name.replace(/_/g, " ")}
                      aria-pressed={icon === name}
                      className={`grid size-9 place-items-center rounded-xl border transition ${
                        icon === name ? "border-accent bg-accent text-navy" : "border-line bg-surface hover:bg-surface-2"
                      }`}
                    >
                      <Icon name={name} className="text-xl!" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="title" className="label">Title *</label>
            <input id="title" name="title" required maxLength={200} defaultValue={item?.title} className="field" dir="auto" />
          </div>
          <div>
            <label htmlFor="creator" className="label">{creatorLabel || DEFAULT_CREATOR_LABEL}</label>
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
