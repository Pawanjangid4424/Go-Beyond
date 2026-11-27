import { Compass } from 'lucide-react'

export default function EmptyState({
  title = 'Nothing here yet',
  description = 'Try adjusting your filters or explore another city.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="rounded-3xl border border-[#E4DFD5] bg-white px-6 py-14 text-center shadow-[0_6px_24px_rgba(28,31,29,0.03)]">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8ECE2] text-[#1B3B2B]">
        <Compass className="h-5 w-5" />
      </div>
      <h2 className="mt-4 font-serif-editorial text-3xl font-semibold text-[#1C1F1D]">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#555C57]">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-[#1B3B2B] px-6 py-2.5 text-xs font-semibold tracking-wide text-[#FAF8F4] transition hover:bg-[#142E22] cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
