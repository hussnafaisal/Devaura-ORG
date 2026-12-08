"use client";
import { useActionState } from "react";
import type { FormState } from "@/app/(auth)/actions";

export function AuthForm({ action, children, cta }: { action: (s: FormState, f: FormData) => Promise<FormState>; children: React.ReactNode; cta: string }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-4">
      {children}
      {state.error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{state.error}</p>}
      {state.message && <p role="status" className="rounded-xl border border-gold/30 bg-gold/10 px-3 py-2 text-sm text-champagne">{state.message}</p>}
      <button disabled={pending} className="btn-gold w-full">{pending ? "Please wait…" : cta}</button>
    </form>
  );
}
export const Field = ({ name, label, type = "text", ...rest }: { name: string; label: string; type?: string; autoComplete?: string; defaultValue?: string }) => (
  <div><label htmlFor={name} className="label">{label}</label><input id={name} name={name} type={type} required className="input" {...rest} /></div>
);
