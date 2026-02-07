"use client";

import { useActionState } from "react";

type AuthAction = (
  prevState: unknown,
  formData: FormData,
) => Promise<{ error: string } | undefined>;

export function AuthForm({
  action,
  submitText,
  pendingText,
}: {
  action: AuthAction;
  submitText: string;
  pendingText: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg">
          {state.error}
        </div>
      )}
      <div>
        <label htmlFor="email" className="block text-sm font-medium mb-2">
          Email
        </label>
        <input
          type="email"
          id="email"
          name="email"
          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white focus:outline-none focus:border-neutral-400 transition-colors"
          placeholder="you@example.com"
          required
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium mb-2">
          Password
        </label>
        <input
          type="password"
          id="password"
          name="password"
          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white focus:outline-none focus:border-neutral-400 transition-colors"
          placeholder="Your password"
          required
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full px-6 py-3 bg-neutral-900 text-white rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {pending ? pendingText : submitText}
      </button>
    </form>
  );
}
