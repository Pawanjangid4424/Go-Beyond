import { AlertTriangle, RotateCcw } from 'lucide-react'

export default function ErrorState({
  title = 'Unable to load destinations',
  message = 'Something went wrong while fetching data. Please check your connection and try again.',
  onRetry,
}) {
  return (
    <div className="rounded-3xl border border-[#E5C5B9] bg-[#FDF6F3] px-6 py-12 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F7E3DB] text-[#B86A3C]">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h2 className="mt-4 font-serif-editorial text-3xl font-semibold text-[#1C1F1D]">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#555C57]">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1B3B2B] px-6 py-2.5 text-xs font-semibold text-[#FAF8F4] transition hover:bg-[#142E22] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Try Again
        </button>
      )}
    </div>
  )
}
