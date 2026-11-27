export function DestinationCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-[#E4DFD5] bg-white">
      <div className="aspect-[4/3] w-full bg-[#ECE7DD] skeleton-shimmer" />
      <div className="p-6 space-y-3">
        <div className="h-3 w-24 rounded-full bg-[#ECE7DD] skeleton-shimmer" />
        <div className="h-7 w-3/4 rounded-lg bg-[#ECE7DD] skeleton-shimmer" />
        <div className="space-y-2 pt-1">
          <div className="h-3.5 w-full rounded-full bg-[#F2EFE9] skeleton-shimmer" />
          <div className="h-3.5 w-5/6 rounded-full bg-[#F2EFE9] skeleton-shimmer" />
        </div>
        <div className="pt-4 flex items-center justify-between border-t border-[#F2EFE9]">
          <div className="h-3 w-20 rounded-full bg-[#F2EFE9] skeleton-shimmer" />
          <div className="h-8 w-24 rounded-full bg-[#ECE7DD] skeleton-shimmer" />
        </div>
      </div>
    </div>
  )
}

export function CityCardSkeleton() {
  return (
    <div className="aspect-[3/4] w-full rounded-3xl bg-[#ECE7DD] skeleton-shimmer" />
  )
}

export function DetailPageSkeleton() {
  return (
    <div className="pb-20">
      <div className="border-b border-[#E4DFD5] bg-[#F2EFE9] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="h-3 w-48 rounded-full bg-[#E2DDD2] skeleton-shimmer" />
          <div className="h-12 w-2/3 rounded-xl bg-[#E2DDD2] skeleton-shimmer" />
          <div className="h-5 w-1/2 rounded-full bg-[#E7E2D8] skeleton-shimmer" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="aspect-[16/10] rounded-3xl bg-[#ECE7DD] skeleton-shimmer lg:col-span-8" />
          <div className="grid grid-cols-2 gap-4 lg:col-span-4 lg:grid-cols-1">
            <div className="aspect-[4/3] lg:aspect-auto rounded-3xl bg-[#ECE7DD] skeleton-shimmer" />
            <div className="aspect-[4/3] lg:aspect-auto rounded-3xl bg-[#ECE7DD] skeleton-shimmer" />
          </div>
        </div>
        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="h-8 w-52 rounded-lg bg-[#ECE7DD] skeleton-shimmer" />
            <div className="h-4 w-full rounded-full bg-[#F2EFE9] skeleton-shimmer" />
            <div className="h-4 w-11/12 rounded-full bg-[#F2EFE9] skeleton-shimmer" />
            <div className="h-4 w-4/5 rounded-full bg-[#F2EFE9] skeleton-shimmer" />
          </div>
          <div className="h-72 rounded-3xl bg-[#ECE7DD] skeleton-shimmer lg:col-span-4" />
        </div>
      </div>
    </div>
  )
}
