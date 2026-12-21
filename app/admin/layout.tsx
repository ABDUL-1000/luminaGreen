import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Admin | Lumina Green 360",
  description: "Private product management for Lumina Green 360.",
  robots: { index: false, follow: false, nocache: true },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-[#f3f4f5] text-[#183328]">{children}</main>
}
