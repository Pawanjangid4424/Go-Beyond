import { Link } from 'react-router-dom'
import { Clock, ExternalLink, MapPin, Ticket, X } from 'lucide-react'
import EditorialImage from '../common/EditorialImage'

export default function DestinationPreviewModal({ destination, onClose }) {
  if (!destination) return null

  const gallery = Array.from(
    new Set(
      [destination.cover_image, ...(destination.gallery_images || destination.gallery || [])].filter(
        Boolean
      )
    )
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#142E22]/65 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#E4DFD5] bg-[#FAF8F4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E4DFD5] bg-[#FAF8F4] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="rounded-full bg-[#E8ECE2] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#1B3B2B]">
              Editorial Preview · {destination.status}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {destination.status === 'published' && (
              <Link
                to={`/destination/${destination.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD7CA] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1B3B2B] hover:border-[#1B3B2B]"
              >
                Live Page <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="rounded-full bg-white p-2 text-[#555C57] hover:text-[#1C1F1D] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="aspect-[16/9] overflow-hidden rounded-3xl bg-[#ECE7DD]">
            <EditorialImage
              src={destination.cover_image}
              fallbackSrc={destination.fallback_image}
              citySlug={destination.city_slug}
              alt={destination.name}
              className="h-full w-full object-cover"
            />
          </div>

          {gallery.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {gallery.slice(0, 4).map((img, i) => (
                <div key={i} className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#ECE7DD]">
                  <EditorialImage
                    src={img}
                    fallbackSrc={destination.fallback_image}
                    citySlug={destination.city_slug}
                    alt={`${destination.name} ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B86A3C]">
              <span>{destination.city}</span>
              <span>•</span>
              <span className="text-[#1B3B2B]">{destination.category}</span>
            </div>
            <h2 className="mt-2 font-serif-editorial text-4xl font-semibold text-[#1C1F1D]">
              {destination.name}
            </h2>
            <p className="mt-2 text-base text-[#555C57]">{destination.short_description}</p>
          </div>

          <div className="mt-6 grid gap-3 rounded-2xl border border-[#E4DFD5] bg-white p-5 text-xs sm:grid-cols-3">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B86A3C]" />
              <div>
                <p className="font-semibold text-[#1C1F1D]">Address &amp; Coords</p>
                <p className="text-[#555C57]">{destination.address}</p>
                <p className="mt-0.5 font-mono text-[11px] text-[#6E7B63]">
                  {destination.latitude ?? destination.lat}, {destination.longitude ?? destination.lng}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B2B]" />
              <div>
                <p className="font-semibold text-[#1C1F1D]">Best Time &amp; Hours</p>
                <p className="text-[#555C57]">
                  {destination.best_time_to_visit || destination.best_time}
                </p>
                <p className="text-[#6E7B63]">{destination.opening_hours}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Ticket className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B2B]" />
              <div>
                <p className="font-semibold text-[#1C1F1D]">Entry Fee</p>
                <p className="text-[#555C57]">
                  {destination.entry_fee || destination.entry_note}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="font-serif-editorial text-2xl font-semibold text-[#1C1F1D]">
              Full Story
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#363B37] whitespace-pre-line">
              {destination.full_description}
            </p>
          </div>

          {destination.travel_tips && destination.travel_tips.length > 0 && (
            <div className="mt-6 rounded-2xl border border-[#E4DFD5] bg-[#F2EFE9] p-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#4E5B46]">
                Travel Tips
              </h4>
              <ul className="mt-2.5 space-y-1.5 text-sm text-[#363B37]">
                {destination.travel_tips.map((tip, i) => (
                  <li key={i}>• {tip}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
