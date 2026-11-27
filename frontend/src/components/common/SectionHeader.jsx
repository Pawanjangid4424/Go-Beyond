import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  actionTo,
  align = 'left',
}) {
  return (
    <div
      className={`flex flex-col gap-4 ${
        align === 'center'
          ? 'mx-auto max-w-2xl items-center text-center'
          : 'md:flex-row md:items-end md:justify-between'
      }`}
    >
      <div className={align === 'center' ? '' : 'max-w-2xl'}>
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#4E5B46]">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-2 font-serif-editorial text-3xl font-semibold leading-[1.1] text-[#1C1F1D] sm:text-4xl lg:text-[2.75rem]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-3 text-base leading-relaxed text-[#555C57]">{subtitle}</p>
        )}
      </div>

      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#D8D2C5] bg-white px-5 py-2.5 text-xs font-semibold tracking-wide text-[#1B3B2B] transition hover:border-[#1B3B2B] hover:bg-[#1B3B2B] hover:text-[#FAF8F4] md:self-auto"
        >
          {actionLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  )
}
