import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, totalPages, totalItems, pageSize, onPageChange }) {
  if (totalPages <= 1) return null

  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, totalItems)
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#E4DFD5] pt-8 sm:flex-row">
      <p className="text-xs font-medium text-[#555C57]">
        Showing <span className="font-semibold text-[#1C1F1D]">{start}–{end}</span> of{' '}
        <span className="font-semibold text-[#1C1F1D]">{totalItems}</span> curated places
      </p>

      <nav aria-label="Pagination" className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DDD7CA] bg-white text-[#1C1F1D] transition hover:border-[#1B3B2B] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-xs font-semibold transition cursor-pointer ${
              p === page
                ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                : 'border border-[#DDD7CA] bg-white text-[#555C57] hover:border-[#1B3B2B] hover:text-[#1C1F1D]'
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DDD7CA] bg-white text-[#1C1F1D] transition hover:border-[#1B3B2B] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  )
}
