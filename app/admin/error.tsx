"use client"

import Link from "next/link"

import { primaryButtonClass } from "@/lib/buttonStyles"

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-screen w-[92%] max-w-xl items-center py-12">
      <section className="w-full rounded-[2rem] border border-[#173c2a]/10 bg-white p-8">
        <h1 className="font-display text-3xl font-semibold tracking-tight">Couldn’t open the dashboard.</h1>
        <p className="mt-4 text-sm leading-7 text-[#62716a]">Check your connection and try again. If this continues, check that your Supabase project is running and the database setup is complete.</p>
        <div className="mt-7 flex flex-wrap items-center gap-5">
          <button onClick={reset} className={`${primaryButtonClass} px-5 py-3 text-sm`}>Try again</button>
          <Link href="/admin/login" className="text-sm font-semibold underline underline-offset-4">Back to sign in</Link>
        </div>
      </section>
    </div>
  )
}
