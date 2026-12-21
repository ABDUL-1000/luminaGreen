import Link from "next/link"

import { LoginForm } from "@/components/admin/LoginForm"
import { isSupabaseConfigured } from "@/lib/supabase/config"

export const dynamic = "force-dynamic"

export default function AdminLoginPage() {
  const configured = isSupabaseConfigured()

  return (
    <div className="mx-auto flex min-h-screen w-[92%] max-w-[1360px] flex-col">
      <header className="flex items-center justify-between gap-4 border-b border-[#173c2a]/10 py-6 sm:py-8">
        <Link href="/" className="font-display text-xl font-semibold tracking-tight">
          Lumina Green <span className="text-[#248252]">360</span>
        </Link>
        <Link href="/products" className="rounded-full border border-[#173c2a]/15 bg-white px-4 py-2 text-sm font-medium hover:border-[#248252] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#248252]">
          Back to shop
        </Link>
      </header>
      <div className="grid flex-1 items-center gap-10 py-12 lg:grid-cols-2 lg:gap-24 lg:py-20">
        <div className="max-w-xl">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#62716a]">The Lumina shop · Admin</p>
          <h1 className="font-display text-[clamp(2.6rem,5vw,4.8rem)] font-semibold leading-[1.02] tracking-[-0.055em]">
            A little care for<br className="hidden sm:block" /> your catalogue.
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-[#62716a] sm:text-lg">
            Keep your products, pictures and prices up to date. Your changes go straight to the shop.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#62716a]">
            <span>Products</span><span>Pictures</span><span>Prices</span>
          </div>
        </div>
        <section aria-labelledby="sign-in-heading" className="w-full max-w-lg rounded-[2rem] border border-[#173c2a]/10 bg-white p-6 shadow-[0_20px_70px_rgba(24,51,40,0.04)] sm:p-10 lg:justify-self-end">
          <h2 id="sign-in-heading" className="font-display text-3xl font-semibold tracking-[-0.035em]">Welcome back.</h2>
          <p className="mb-8 mt-2 text-sm leading-6 text-[#62716a]">Sign in with your approved administrator account.</p>
          {configured ? <LoginForm /> : (
            <div role="status" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950">
              <p className="font-semibold">Connect Supabase first</p>
              <p className="mt-2">Add the Supabase project URL and publishable key to this environment, then restart the site.</p>
              <p className="mt-2">Follow <code className="break-all">docs/admin-setup.md</code> to create the database and your administrator account.</p>
            </div>
          )}
          <p className="mt-7 border-t border-[#173c2a]/10 pt-5 text-xs leading-5 text-[#79847e]">Private access only. Customers do not need an account to shop.</p>
        </section>
      </div>
    </div>
  )
}
