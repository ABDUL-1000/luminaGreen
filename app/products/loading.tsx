export default function ProductsLoading() {
  return (
    <main className="mx-auto min-h-screen w-[92%] max-w-[1360px] py-24" aria-busy="true" aria-label="Loading products">
      <p className="mb-10 text-center text-[#526158]">Loading the Lumina shop…</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => <div key={index} className="h-[430px] motion-safe:animate-pulse rounded-[1.7rem] bg-white" />)}
      </div>
    </main>
  )
}
