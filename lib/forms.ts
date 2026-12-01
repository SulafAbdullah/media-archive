import { startTransition, type FormEvent } from "react";

/**
 * React 19 resets a <form action={...}> after every submit, which wipes
 * what the user typed when the server returns a validation error.
 * Submitting through onSubmit keeps the fields intact.
 */
export function submitWithoutReset(action: (formData: FormData) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  };
}
