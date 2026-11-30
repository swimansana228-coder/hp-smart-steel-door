"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  requestPasswordResetAction,
  signInAction,
  updatePasswordAction,
  type FormState,
} from "@/app/admin/actions/auth";
import { inputClass, labelClass } from "@/components/admin/AuthCard";
import { AdminButton } from "@/components/admin/ui";

function Feedback({ state }: { state: FormState }) {
  if (state.error) {
    return (
      <p role="alert" className="rounded-sm border border-red-500/40 bg-red-500/10 px-3 py-2.5 text-sm text-red-200">
        {state.error}
      </p>
    );
  }
  if (state.message) {
    return (
      <p role="status" className="rounded-sm border border-emerald-400/30 bg-emerald-400/10 px-3 py-2.5 text-sm text-emerald-200">
        {state.message}
      </p>
    );
  }
  return null;
}

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState(signInAction, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      {notice && !state.error && <Feedback state={{ message: notice }} />}
      <Feedback state={state} />
      <input type="hidden" name="next" value={next ?? "/admin"} />
      <div>
        <label htmlFor="email" className={labelClass}>Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </div>
      <AdminButton type="submit" variant="primary" className="w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </AdminButton>
      <p className="text-center text-sm">
        <Link href="/admin/forgot-password" className="text-steel-300 underline decoration-white/20 underline-offset-4 hover:text-white">
          Forgot your password?
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordResetAction, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <Feedback state={state} />
      <div>
        <label htmlFor="email" className={labelClass}>Staff email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </div>
      <AdminButton type="submit" variant="primary" className="w-full" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </AdminButton>
      <p className="text-center text-sm">
        <Link href="/admin/login" className="text-steel-300 underline decoration-white/20 underline-offset-4 hover:text-white">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(updatePasswordAction, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <Feedback state={state} />
      <div>
        <label htmlFor="password" className={labelClass}>New password (min. 12 characters)</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={12} required className={inputClass} />
      </div>
      <div>
        <label htmlFor="confirm" className={labelClass}>Confirm password</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={12} required className={inputClass} />
      </div>
      <AdminButton type="submit" variant="primary" className="w-full" disabled={pending}>
        {pending ? "Saving…" : "Save password"}
      </AdminButton>
    </form>
  );
}
