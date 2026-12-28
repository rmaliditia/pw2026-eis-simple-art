export default function TentangLoading() {
  return (
    <main className="min-h-screen bg-[#FAF7F2]">
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <div className="h-48 animate-pulse rounded-[12px] border border-[#E8E1D7] bg-[#E8E1D7]/70" />
        <div className="h-52 animate-pulse rounded-[12px] border border-[#E8E1D7] bg-[#E8E1D7]/70" />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-44 animate-pulse rounded-[12px] border border-[#E8E1D7] bg-[#E8E1D7]/70" />
          <div className="h-44 animate-pulse rounded-[12px] border border-[#E8E1D7] bg-[#E8E1D7]/70" />
        </div>
      </div>
    </main>
  );
}
