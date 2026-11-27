import { Link } from 'react-router-dom'
import { ArrowUpRight, Bookmark, MapPin } from 'lucide-react'
import EditorialImage from '../common/EditorialImage'
import { useSaved } from '../../hooks/useSaved'

export default function DestinationCard({ destination, variant = 'default' }) {
  const { isSaved, toggleSaved } = useSaved()
  const saved = isSaved(destination.slug)

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-3xl border border-[#E4DFD5] bg-white shadow-[0_4px_20px_rgba(28,31,29,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-[#CFC8B9] hover:shadow-[0_18px_40px_rgba(20,46,34,0.09)] ${
        variant === 'featured' ? 'lg:flex-row' : ''
      }`}
    >
      {/* Image-led showcase */}
      <div
        className={`relative overflow-hidden bg-[#ECE7DD] ${
          variant === 'featured'
            ? 'aspect-[4/3] lg:aspect-auto lg:w-[54%]'
            : 'aspect-[4/3] w-full'
        }`}
      >
        <Link
          to={`/destination/${destination.slug}`}
          className="block h-full w-full"
          aria-label={`View details for ${destination.name}`}
        >
          <EditorialImage
            src={destination.cover_image}
            fallbackSrc={destination.fallback_image}
            citySlug={destination.city_slug}
            alt={destination.name}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        {/* Minimalist scrim only along bottom edge for quiet legibility */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#142E22]/50 to-transparent" />

        {/* Category Badge & Save Toggle */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
          <Link
            to={`/category/${destination.category_slug}`}
            className="inline-flex items-center rounded-full bg-[#FAF8F4] px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#1B3B2B] shadow-sm transition hover:bg-white"
          >
            {destination.category}
          </Link>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault()
              toggleSaved(destination.slug)
            }}
            aria-label={
              saved ? `Remove ${destination.name} from saved` : `Save ${destination.name}`
            }
            title={saved ? 'Saved to Field Notes' : 'Save to Field Notes'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition cursor-pointer ${
              saved
                ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                : 'bg-[#FAF8F4] text-[#1C1F1D] hover:bg-white'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* City Label on image edge */}
        <div className="pointer-events-none absolute bottom-3.5 left-4 flex items-center gap-2 text-xs font-medium text-[#FAF8F4]">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-[#D9C398]" />
            {destination.city}
          </span>
          {destination.is_hidden_gem && (
            <span className="rounded-full bg-[#142E22]/85 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#D9C398]">
              Hidden Gem
            </span>
          )}
        </div>
      </div>

      {/* Editorial Card Body */}
      <div
        className={`flex flex-1 flex-col p-6 ${
          variant === 'featured' ? 'lg:justify-between lg:p-8' : ''
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6E7B63]">
            <Link
              to={`/explore/${destination.city_slug}`}
              className="hover:text-[#1B3B2B] transition-colors"
            >
              {destination.neighborhood || destination.city}
            </Link>
            <span>{destination.best_time?.split('·')[0] || 'Morning'}</span>
          </div>

          <Link to={`/destination/${destination.slug}`} className="group/title block mt-2">
            <h3
              className={`font-serif-editorial font-semibold leading-[1.15] text-[#1C1F1D] transition-colors group-hover/title:text-[#1B3B2B] ${
                variant === 'featured' ? 'text-3xl sm:text-4xl' : 'text-2xl'
              }`}
            >
              {destination.name}
            </h3>
          </Link>

          <p
            className={`mt-2.5 text-sm leading-relaxed text-[#555C57] ${
              variant === 'featured' ? 'line-clamp-4 sm:text-base' : 'line-clamp-2'
            }`}
          >
            {destination.short_description}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[#EFECE5] pt-4">
          <span className="text-xs font-medium text-[#6E7B63]">
            {destination.ideal_duration || '1.5 Hours'}
          </span>
          <Link
            to={`/destination/${destination.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B3B2B] transition-all group-hover:gap-2"
          >
            View Details
            <ArrowUpRight className="h-4 w-4 text-[#B86A3C]" />
          </Link>
        </div>
      </div>
    </article>
  )
}
