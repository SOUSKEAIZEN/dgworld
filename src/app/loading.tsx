export default function LoadingPage() {
  return (
    <div className="dg-container py-10 space-y-8" aria-busy="true" aria-label="Loading page content">
      <div className="h-8 w-44 animate-pulse rounded-full bg-[#ECE3CE]/70" />
      <div className="h-14 w-96 max-w-full animate-pulse rounded-[18px] bg-[#ECE3CE]/80" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-[360px] animate-pulse rounded-[22px] border border-[#102B21]/8 bg-[#FFFCF5]"
          />
        ))}
      </div>
    </div>
  );
}
