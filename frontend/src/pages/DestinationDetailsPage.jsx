import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  Lightbulb,
  MapPin,
  Share2,
  Ticket,
  X,
} from 'lucide-react'
import { dataService } from '../services/dataService'
import { useSaved } from '../hooks/useSaved'
import EditorialImage from '../components/common/EditorialImage'
import DestinationMap from '../components/maps/DestinationMap'
import DestinationCard from '../components/destinations/DestinationCard'
import { DetailPageSkeleton } from '../components/common/Skeletons'
import ErrorState from '../components/common/ErrorState'

export default function DestinationDetailsPage() {
  const { slug } = useParams()
  const { isSaved, toggleSaved } = useSaved()

  const [destination, setDestination] = useState(null)
  const [relatedDestinations, setRelatedDestinations] = useState([])
  const [activePhotoIndex, setActivePhotoIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDestination = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const item = await dataService.getDestinationBySlug(slug)
      setDestination(item)
      setActivePhotoIndex(0)
      if (item) {
        const related = await dataService.getRelatedDestinations(item, 3)
        setRelatedDestinations(related)
      } else {
        setRelatedDestinations([])
      }
    } catch (err) {
      setError(err.message || 'Failed to load destination details.')
    } finally {
      setLoading(false)
    }
  }, [slug])

  useEffect(() => {
    let active = true
    dataService
      .getDestinationBySlug(slug)
      .then(async (item) => {
        if (!active) return
        setDestination(item)
        setActivePhotoIndex(0)
        setError('')
        if (item) {
          const related = await dataService.getRelatedDestinations(item, 3)
          if (active) setRelatedDestinations(related)
        } else {
          setRelatedDestinations([])
        }
        if (active) setLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Failed to load destination details.')
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [slug])

  const galleryImages = useMemo(() => {
    if (!destination) return []
    const imgs = [destination.cover_image, ...(destination.gallery || [])].filter(Boolean)
    return Array.from(new Set(imgs))
  }, [destination])

  useEffect(() => {
    if (!lightboxOpen) return
    function onKeyDown(e) {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowRight') {
        setActivePhotoIndex((i) => (i + 1) % galleryImages.length)
      }
      if (e.key === 'ArrowLeft') {
        setActivePhotoIndex((i) => (i - 1 + galleryImages.length) % galleryImages.length)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxOpen, galleryImages.length])

  function handleShare() {
    const url = window.location.href
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2200)
      })
    }
  }

  if (loading) {
    return <DetailPageSkeleton />
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState message={error} onRetry={loadDestination} />
      </div>
    )
  }

  if (!destination) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
        <Compass className="mx-auto h-10 w-10 text-[#6E7B63]" />
        <h1 className="mt-4 font-serif-editorial text-4xl font-semibold text-[#1C1F1D]">
          Destination Not Found
        </h1>
        <p className="mt-3 text-base text-[#555C57]">
          This hidden corner may have moved or been archived from our field journal.
        </p>
        <Link
          to="/destinations"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1B3B2B] px-6 py-3 text-sm font-semibold text-[#FAF8F4]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Destinations
        </Link>
      </div>
    )
  }

  const saved = isSaved(destination.slug)
  const activePhoto = galleryImages[activePhotoIndex] || destination.cover_image

  return (
    <div className="pb-20">
      {/* Editorial Header */}
      <section className="border-b border-[#E4DFD5] bg-[#F2EFE9] py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#555C57]"
          >
            <Link to="/" className="hover:text-[#1B3B2B]">
              Home
            </Link>
            <span>/</span>
            <Link to={`/explore/${destination.city_slug}`} className="hover:text-[#1B3B2B]">
              {destination.city}
            </Link>
            <span>/</span>
            <Link to={`/category/${destination.category_slug}`} className="hover:text-[#1B3B2B]">
              {destination.category}
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#1C1F1D]">{destination.name}</span>
          </nav>

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={`/category/${destination.category_slug}`}
                  className="inline-flex items-center rounded-full bg-[#1B3B2B] px-3.5 py-1 text-xs font-semibold text-[#FAF8F4] transition hover:bg-[#142E22]"
                >
                  {destination.category}
                </Link>
                {destination.is_hidden_gem && (
                  <span className="inline-flex items-center rounded-full bg-[#E8ECE2] px-3 py-1 text-xs font-semibold text-[#4E5B46]">
                    Hidden Gem
                  </span>
                )}
                <Link
                  to={`/explore/${destination.city_slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#B86A3C] hover:underline"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  {destination.neighborhood}, {destination.city}
                </Link>
              </div>

              <h1 className="mt-3 font-serif-editorial text-4xl font-semibold leading-[1.06] text-[#1C1F1D] sm:text-5xl lg:text-6xl">
                {destination.name}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[#555C57] sm:text-lg">
                {destination.short_description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => toggleSaved(destination.slug)}
                className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-xs font-semibold transition cursor-pointer ${saved
                  ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                  : 'border border-[#DDD7CA] bg-white text-[#1C1F1D] hover:border-[#1B3B2B]'
                  }`}
              >
                <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                {saved ? 'Saved in Field Notes' : 'Save Spot'}
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#DDD7CA] bg-white px-5 text-xs font-semibold text-[#1C1F1D] transition hover:border-[#1B3B2B] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#1B3B2B]" />
                    Link Copied
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    Share
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {/* Immersive Asymmetric Gallery */}
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="group relative block aspect-[16/10] w-full overflow-hidden rounded-3xl bg-[#ECE7DD] cursor-zoom-in"
            >
              <EditorialImage
                src={activePhoto}
                fallbackSrc={destination.fallback_image}
                citySlug={destination.city_slug}
                alt={destination.name}
                loading="eager"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-4 right-4 rounded-full bg-[#142E22]/85 px-4 py-1.5 text-xs font-medium text-[#FAF8F4]">
                Expand photo ({activePhotoIndex + 1}/{galleryImages.length})
              </span>
            </button>
          </div>

          <div
            className={`grid gap-4 lg:col-span-4 ${galleryImages.length > 2
              ? 'grid-cols-3 lg:grid-cols-1 lg:grid-rows-2'
              : 'grid-cols-2 lg:grid-cols-1'
              }`}
          >
            {galleryImages.slice(0, 3).map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setActivePhotoIndex(idx)}
                className={`relative aspect-[4/3] lg:aspect-auto overflow-hidden rounded-2xl border-2 transition cursor-pointer ${activePhotoIndex === idx
                  ? 'border-[#1B3B2B] opacity-100'
                  : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
              >
                <EditorialImage
                  src={img}
                  fallbackSrc={destination.fallback_image}
                  citySlug={destination.city_slug}
                  alt={`${destination.name} view ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Main Editorial Content + Practical Dossier */}
        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-12 lg:col-span-8">
            <section>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4E5B46]">
                Editorial Essay
              </p>
              <h2 className="mt-1.5 font-serif-editorial text-3xl font-semibold text-[#1C1F1D] sm:text-4xl">
                Field Notes &amp; Story
              </h2>
              <p className="editorial-dropcap mt-5 text-base leading-8 text-[#363B37] sm:text-[17px]">
                {destination.full_description}
              </p>

              {destination.highlights && destination.highlights.length > 0 && (
                <div className="mt-9 rounded-3xl border border-[#E4DFD5] bg-white p-7">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B86A3C]">
                    Why It Belongs on Your Map
                  </h3>
                  <ul className="mt-4 divide-y divide-[#F2EFE9]">
                    {destination.highlights.map((hl, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3.5 py-3 text-sm leading-relaxed text-[#1C1F1D] first:pt-0 last:pb-0"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1B3B2B]" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* Travel Tips */}
            {destination.travel_tips && destination.travel_tips.length > 0 && (
              <section className="rounded-3xl border border-[#E4DFD5] bg-[#F2EFE9] p-7 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1B3B2B] text-[#D9C398]">
                    <Lightbulb className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#4E5B46]">
                      Before You Go
                    </p>
                    <h2 className="font-serif-editorial text-2xl font-semibold text-[#1C1F1D]">
                      Practical Travel Tips
                    </h2>
                  </div>
                </div>
                <ul className="mt-6 space-y-3.5">
                  {destination.travel_tips.map((tip, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3.5 text-sm leading-relaxed text-[#363B37]"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-semibold text-[#1B3B2B] border border-[#E4DFD5]">
                        {i + 1}
                      </span>
                      <span className="pt-0.5">{tip}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Location Map */}
            <section>
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4E5B46]">
                    Coordinates
                  </p>
                  <h2 className="mt-1 font-serif-editorial text-3xl font-semibold text-[#1C1F1D]">
                    Location Map
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${destination.latitude ?? destination.lat},${destination.longitude ?? destination.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-4 py-2 text-xs font-semibold text-[#FAF8F4] transition hover:bg-[#142E22]"
                  >
                    Get Directions
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${destination.latitude ?? destination.lat}&mlon=${destination.longitude ?? destination.lng}#map=16/${destination.latitude ?? destination.lat}/${destination.longitude ?? destination.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD7CA] bg-white px-4 py-2 text-xs font-semibold text-[#1B3B2B] transition hover:border-[#1B3B2B]"
                  >
                    OpenStreetMap
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <DestinationMap
                center={[
                  destination.latitude ?? destination.lat,
                  destination.longitude ?? destination.lng,
                ]}
                zoom={15}
                height="390px"
                markers={[
                  {
                    lat: destination.latitude ?? destination.lat,
                    lng: destination.longitude ?? destination.lng,
                    title: destination.name,
                    category: destination.category,
                    city: destination.city,
                    subtitle: destination.address,
                  },
                ]}
              />
            </section>
          </div>

          {/* Right Sidebar Dossier */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-[#E4DFD5] bg-white p-7 shadow-[0_4px_20px_rgba(28,31,29,0.03)]">
              <h3 className="font-serif-editorial text-2xl font-semibold text-[#1C1F1D]">
                Location Information
              </h3>

              <dl className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B86A3C]" />
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                      Address &amp; Coordinates
                    </dt>
                    <dd className="mt-1 leading-relaxed text-[#1C1F1D]">{destination.address}</dd>
                    <dd className="mt-1 font-mono text-xs text-[#555C57]">
                      {Number(destination.latitude ?? destination.lat).toFixed(4)}° N,{' '}
                      {Number(destination.longitude ?? destination.lng).toFixed(4)}° E
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B2B]" />
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                      Best Time &amp; Hours
                    </dt>
                    <dd className="mt-1 text-[#1C1F1D]">
                      {destination.best_time_to_visit || destination.best_time} ·{' '}
                      {destination.opening_hours || destination.ideal_duration}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Ticket className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B2B]" />
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                      Entry Fee &amp; Access
                    </dt>
                    <dd className="mt-1 text-[#1C1F1D]">
                      {destination.entry_fee || destination.entry_note}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-7 border-t border-[#EFECE5] pt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                  Filed Under
                </p>
                <Link
                  to={`/category/${destination.category_slug}`}
                  className="mt-2.5 flex items-center justify-between rounded-2xl bg-[#F2EFE9] px-4 py-3 text-sm font-semibold text-[#1B3B2B] transition hover:bg-[#E8ECE2]"
                >
                  <span>{destination.category}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Nearby Places */}
            {destination.nearby_attractions && destination.nearby_attractions.length > 0 && (
              <div className="rounded-3xl border border-[#E4DFD5] bg-white p-7 shadow-[0_4px_20px_rgba(28,31,29,0.03)]">
                <h3 className="font-serif-editorial text-2xl font-semibold text-[#1C1F1D]">
                  Nearby Places
                </h3>
                <p className="mt-1 text-xs text-[#555C57]">
                  Walkable or short-hop pairings in {destination.city}
                </p>

                <div className="mt-4 space-y-2.5">
                  {destination.nearby_attractions.map((spot, idx) =>
                    spot.slug ? (
                      <Link
                        key={idx}
                        to={`/destination/${spot.slug}`}
                        className="flex items-center justify-between rounded-2xl border border-[#E4DFD5] bg-[#FAF8F4] px-4 py-3 transition hover:border-[#1B3B2B]"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#1C1F1D]">{spot.name}</p>
                          <p className="text-xs text-[#6E7B63]">{spot.distance} away</p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-[#1B3B2B]" />
                      </Link>
                    ) : (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-2xl border border-[#EFECE5] bg-[#FAF8F4] px-4 py-3"
                      >
                        <div>
                          <p className="text-sm font-medium text-[#1C1F1D]">{spot.name}</p>
                          <p className="text-xs text-[#6E7B63]">{spot.distance} away</p>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* Related Destinations (Same City or Category) */}
        {relatedDestinations.length > 0 && (
          <section className="mt-20 border-t border-[#E4DFD5] pt-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4E5B46]">
                  Related Destinations
                </p>
                <h2 className="mt-1 font-serif-editorial text-3xl font-semibold text-[#1C1F1D] sm:text-4xl">
                  More in {destination.city} &amp; {destination.category}
                </h2>
              </div>
              <Link
                to={`/explore/${destination.city_slug}`}
                className="text-sm font-semibold text-[#1B3B2B] hover:underline"
              >
                Open full {destination.city} guide &rarr;
              </Link>
            </div>

            <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {relatedDestinations.map((item) => (
                <DestinationCard key={item.id} destination={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox Modal with Prev/Next */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#142E22]/92 p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close gallery"
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {galleryImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setActivePhotoIndex(
                    (i) => (i - 1 + galleryImages.length) % galleryImages.length
                  )
                }}
                aria-label="Previous photo"
                className="absolute left-4 sm:left-8 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setActivePhotoIndex((i) => (i + 1) % galleryImages.length)
                }}
                aria-label="Next photo"
                className="absolute right-4 sm:right-8 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            className="max-h-[84vh] max-w-5xl overflow-hidden rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <EditorialImage
              src={activePhoto}
              fallbackSrc={destination.fallback_image}
              citySlug={destination.city_slug}
              alt={destination.name}
              className="max-h-[84vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  )
}
