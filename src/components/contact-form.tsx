"use client";

import { useActionState } from "react";
import { Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitContactAction, type ContactState } from "@/app/contact/actions";

const inputCls =
  "h-11 w-full rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring";

export function ContactForm() {
  const [state, action, isPending] = useActionState<ContactState | null, FormData>(
    submitContactAction,
    null,
  );

  if (state?.ok) {
    return (
      <div className="rounded-lg border bg-emerald-50 p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h2 className="mt-4 text-xl font-semibold">Message sent</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Thanks — we&rsquo;ll get back to you within one business day.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Name</span>
          <input name="name" required maxLength={200} className={inputCls} />
          {state?.fieldErrors?.name ? (
            <p className="mt-1 text-xs text-destructive">{state.fieldErrors.name}</p>
          ) : null}
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Email</span>
          <input name="email" type="email" required className={inputCls} />
          {state?.fieldErrors?.email ? (
            <p className="mt-1 text-xs text-destructive">{state.fieldErrors.email}</p>
          ) : null}
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Subject</span>
        <input name="subject" required maxLength={200} className={inputCls} />
        {state?.fieldErrors?.subject ? (
          <p className="mt-1 text-xs text-destructive">{state.fieldErrors.subject}</p>
        ) : null}
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Message</span>
        <textarea
          name="message"
          required
          rows={6}
          maxLength={5000}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
        />
        {state?.fieldErrors?.message ? (
          <p className="mt-1 text-xs text-destructive">{state.fieldErrors.message}</p>
        ) : null}
      </label>

      {state && !state.ok && state.error ? (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" size="lg" disabled={isPending}>
        <Send /> {isPending ? "Sending..." : "Send message"}
      </Button>
    </form>
  );
}
