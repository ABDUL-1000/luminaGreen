"use client"

import { useActionState } from "react"

import { loginAction } from "@/app/admin/actions"
import { primaryButtonClass } from "@/lib/buttonStyles"

const fieldClass = "mt-2 w-full rounded-xl border border-[#173c2a]/15 bg-[#f8f9f9] px-4 py-3 text-base outline-none transition focus:border-[#248252] focus:ring-2 focus:ring-[#248252]/15 disabled:opacity-60"

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {})

  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="admin-email" className="text-sm font-semibold">Email address</label>
        <input id="admin-email" name="email" type="email" autoComplete="username" required maxLength={254} disabled={pending} className={fieldClass} placeholder="you@example.com" />
      </div>
      <div>
        <label htmlFor="admin-password" className="text-sm font-semibold">Password</label>
        <input id="admin-password" name="password" type="password" autoComplete="current-password" required disabled={pending} className={fieldClass} />
      </div>
      {state.error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-800">{state.error}</p>}
      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-full px-6 py-3.5 text-sm`}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-xs leading-5 text-[#79847e]">Need access or a password reset? Contact the person who manages your Supabase project.</p>
    </form>
  )
}
