
interface MovieCardSkeletonProps {
  count?: number;
}

export default function MovieCardSkeleton({
  count = 6,
}: MovieCardSkeletonProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-xl border border-white/10 bg-[#14141f]"
        >
          <div className="aspect-[2/3] animate-pulse bg-[#292938]" />

          <div className="space-y-3 p-3">
            <div className="h-4 w-4/5 animate-pulse rounded bg-[#292938]" />

            <div className="flex justify-between">
              <div className="h-3 w-1/4 animate-pulse rounded bg-[#292938]" />
              <div className="h-3 w-1/4 animate-pulse rounded bg-[#292938]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
