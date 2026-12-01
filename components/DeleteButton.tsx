"use client";

import { useFormStatus } from "react-dom";
import { Icon } from "./Icon";

/** Submit button for a delete <form>; asks for confirmation first. */
export function DeleteButton({ title }: { title: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn-danger"
      onClick={(e) => {
        if (!confirm(`Delete “${title}”? This can’t be undone.`)) e.preventDefault();
      }}
    >
      <Icon name="delete" /> {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
