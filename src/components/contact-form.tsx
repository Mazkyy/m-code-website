"use client";

import { useActionState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/fi";
import { sendContact, type ContactState } from "@/app/[lang]/contact/actions";
import { cn } from "@/lib/cn";

const field =
  "w-full rounded-xl border border-border bg-bg-elevated px-4 py-3 text-fg outline-none transition-colors placeholder:text-fg-subtle hover:border-border-strong focus:border-accent";

export function ContactForm({ t }: { t: Dictionary["contact"] }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, { status: "idle" });

  if (state.status === "success") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-accent/40 bg-accent-soft p-10 text-center" role="status">
        <CheckCircle2 className="size-10 text-accent" />
        <p className="text-lg text-fg">{t.success}</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5 rounded-2xl border border-border bg-surface p-6 sm:p-8" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm text-fg-muted">{t.name}</span>
          <input name="name" required minLength={2} autoComplete="name" className={field} />
        </label>
        <label className="space-y-2">
          <span className="text-sm text-fg-muted">{t.email}</span>
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>
      </div>
      <label className="block space-y-2">
        <span className="text-sm text-fg-muted">{t.message}</span>
        <textarea name="message" required minLength={10} rows={6} className={cn(field, "resize-y")} />
      </label>
      {/* Honeypot */}
      <div aria-hidden className="hidden">
        <input name="company" tabIndex={-1} autoComplete="off" />
      </div>
      {(state.status === "invalid" || state.status === "error") && (
        <p role="alert" className="text-sm text-danger">
          {state.status === "invalid" ? t.invalid : t.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-accent-fg transition-all hover:shadow-[0_0_32px_-4px_var(--accent)] disabled:opacity-60"
      >
        {pending ? t.sending : t.send}
        <Send className="size-4" />
      </button>
    </form>
  );
}
