export default function AdminLoading() {
  return (
    <div role="status" className="mx-auto w-[92%] max-w-[1440px] py-12">
      <p className="text-sm text-[#62716a]">Loading your catalogue…</p>
      <div aria-hidden="true" className="mt-8 space-y-4 motion-safe:animate-pulse">
        <div className="h-12 w-64 rounded-xl bg-[#e7eae8]" />
        <div className="h-24 rounded-2xl bg-white" />
        <div className="h-80 rounded-2xl bg-white" />
      </div>
    </div>
  )
}
