import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Search,
} from 'lucide-react'
import { dataService } from '../services/dataService'
import DestinationCard from '../components/destinations/DestinationCard'
import SectionHeader from '../components/common/SectionHeader'
import EditorialImage from '../components/common/EditorialImage'
import {
  CityCardSkeleton,
  DestinationCardSkeleton,
} from '../components/common/Skeletons'

const CURATED_COLLECTIONS = [
  {
    id: 'col-stone',
    eyebrow: 'Collection 01',
    title: 'Dawn Stepwells & Silent Stone',
    description:
      'Symmetrical 16th-century kunds, subterranean Tughlaq baolis, and royal marble cenotaphs best experienced at first light.',
    to: '/category/historical-places',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Agrasen_ki_Baoli,_Delhi.jpg?width=1200',
    fallback: '/images/city-delhi.jpg',
    citySlug: 'delhi',
    meta: 'Jaipur · Delhi · Udaipur · Mumbai',
  },
  {
    id: 'col-kitchens',
    eyebrow: 'Collection 02',
    title: 'Century-Old Kitchens & Irani Cafés',
    description:
      'Clay-cup lassi counters, wood-fired kachori alleys, Tibetan noodle lanes, and marble-top Parsi dining rooms.',
    to: '/category/local-food-spots',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Britannia_irani_cafe.jpg?width=1200',
    fallback: '/images/city-mumbai.jpg',
    citySlug: 'mumbai',
    meta: '4 Culinary Neighborhood Trails',
  },
  {
    id: 'col-ridges',
    eyebrow: 'Collection 03',
    title: 'Urban Forests, Ridges & Waterfronts',
    description:
      'Aravalli hill lookouts, 780-acre city canopies, lakeside ghats, and sea forts tucked inside historic fishing villages.',
    to: '/category/scenic-locations',
    image:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Badi_Lake_Udaipur.jpg?width=1200',
    fallback: '/images/city-udaipur.jpg',
    citySlug: 'udaipur',
    meta: 'Golden-Hour Walks & Lookouts',
  },
]

export default function HomePage() {
  const navigate = useNavigate()
  const categoryRailRef = useRef(null)

  const [cities, setCities] = useState([])
  const [categories, setCategories] = useState([])
  const [destinations, setDestinations] = useState([])
  const [selectedCity, setSelectedCity] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    async function loadHomeData() {
      try {
        const [cList, catList, destList] = await Promise.all([
          dataService.getCities(),
          dataService.getCategories(),
          dataService.getDestinations(),
        ])
        if (active) {
          setCities(cList)
          setCategories(catList)
          setDestinations(destList)
        }
      } catch (err) {
        if (active) setLoadError(err.message || 'Unable to load discovery feed.')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadHomeData()
    return () => {
      active = false
    }
  }, [])

  function handleHeroSearch(e) {
    e.preventDefault()
    if (selectedCity && !searchTerm.trim()) {
      navigate(`/explore/${selectedCity}`)
      return
    }
    const params = new URLSearchParams()
    if (selectedCity) params.set('city', selectedCity)
    if (searchTerm.trim()) params.set('q', searchTerm.trim())
    const qs = params.toString()
    navigate(qs ? `/destinations?${qs}` : '/destinations')
  }

  function scrollCategories(direction) {
    if (!categoryRailRef.current) return
    const offset = direction === 'left' ? -320 : 320
    categoryRailRef.current.scrollBy({ left: offset, behavior: 'smooth' })
  }

  const hiddenGems = useMemo(
    () => destinations.filter((d) => d.is_hidden_gem).slice(0, 3),
    [destinations]
  )

  const spotlightDestinations = useMemo(() => {
    const filtered =
      activeTab === 'all'
        ? destinations
        : destinations.filter((d) => d.city_slug === activeTab)
    return filtered.slice(0, 6)
  }, [destinations, activeTab])

  const cityCounts = useMemo(() => {
    const counts = {}
    destinations.forEach((d) => {
      counts[d.city_slug] = (counts[d.city_slug] || 0) + 1
    })
    return counts
  }, [destinations])

  const categoryCounts = useMemo(() => {
    const counts = {}
    destinations.forEach((d) => {
      counts[d.category_slug] = (counts[d.category_slug] || 0) + 1
    })
    return counts
  }, [destinations])

  const leadGem = hiddenGems[0]
  const secondaryGems = hiddenGems.slice(1, 3)

  return (
    <div>
      {/* 1. FULL-WIDTH EDITORIAL HERO */}
      <section className="relative flex min-h-[78vh] items-center overflow-hidden bg-[#142E22] text-[#FAF8F4]">
        <img
          src="/images/hero-beyond.jpg"
          alt="Early morning sunlight across an ancient sandstone stepwell courtyard"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* Restrained natural scrim for crisp typography contrast */}
        <div className="absolute inset-0 bg-[#142E22]/55" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#142E22]/85 to-transparent" />

        <div className="relative mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <p className="animate-fade-up text-[11px] font-semibold uppercase tracking-[0.28em] text-[#D9C398]">
              Curated City Atlas · India
            </p>

            <h1 className="animate-fade-up-delay-1 mt-5 font-serif-editorial text-5xl font-semibold leading-[0.98] text-white sm:text-6xl lg:text-[5.25rem]">
              Go Beyond <span className="italic font-normal text-[#EAE0CC]">the Ordinary</span>
            </h1>

            <p className="animate-fade-up-delay-2 mt-6 max-w-xl text-base leading-relaxed text-[#EFECE5] sm:text-lg">
              An editorial guide to hidden stepwells, neighborhood kitchens, living craft ateliers,
              and quiet trails across Jaipur, Delhi, Udaipur, and Mumbai.
            </p>

            {/* City Search Input & Explore Destinations CTA */}
            <form
              onSubmit={handleHeroSearch}
              className="animate-fade-up-delay-3 mt-10 flex flex-col gap-2.5 rounded-3xl bg-[#FAF8F4] p-2.5 text-[#1C1F1D] shadow-2xl sm:flex-row sm:items-center sm:rounded-full sm:p-2"
            >
              <div className="flex items-center gap-2.5 border-b border-[#E4DFD5] px-4 py-2.5 sm:w-44 sm:border-b-0 sm:border-r">
                <MapPin className="h-4 w-4 shrink-0 text-[#B86A3C]" />
                <select
                  aria-label="Select a city"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium text-[#1C1F1D] focus:outline-none cursor-pointer"
                >
                  <option value="">All Cities</option>
                  {cities.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-1 items-center gap-2.5 px-4 py-2">
                <Search className="h-4 w-4 shrink-0 text-[#6E7B63]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search a city, neighborhood, or hidden gem..."
                  className="w-full bg-transparent text-sm text-[#1C1F1D] placeholder:text-[#7B827C] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#1B3B2B] px-7 text-sm font-semibold tracking-wide text-[#FAF8F4] transition hover:bg-[#142E22] cursor-pointer"
              >
                Explore Destinations
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick City Links */}
            <div className="animate-fade-up-delay-3 mt-6 flex flex-wrap items-center gap-2 text-xs text-[#E4E8E0]">
              <span className="uppercase tracking-[0.18em] text-[#C8D0C3] mr-1">Chapters:</span>
              {cities.map((city) => (
                <Link
                  key={city.slug}
                  to={`/explore/${city.slug}`}
                  className="rounded-full border border-white/25 bg-[#142E22]/60 px-3.5 py-1.5 font-medium text-white transition hover:border-white hover:bg-white hover:text-[#142E22]"
                >
                  {city.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. HORIZONTALLY ARRANGED CATEGORY CARDS WITH PHOTOGRAPHY */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        {loadError && (
          <div className="mb-8 rounded-2xl border border-[#E5C5B9] bg-[#FDF6F3] px-5 py-3 text-sm text-[#8F351C]">
            {loadError}
          </div>
        )}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeader
            eyebrow="Themes & Moods"
            title="Discover by Category"
            subtitle="Swipe or browse through six distinct ways to experience a city beyond its standard checklist."
          />

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => scrollCategories('left')}
              aria-label="Scroll categories left"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DDD7CA] bg-white text-[#1C1F1D] transition hover:border-[#1B3B2B] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCategories('right')}
              aria-label="Scroll categories right"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DDD7CA] bg-white text-[#1C1F1D] transition hover:border-[#1B3B2B] cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={categoryRailRef}
          className="mt-10 flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory no-scrollbar"
        >
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group relative flex w-[76vw] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-3xl bg-[#1C1F1D] aspect-[4/5] sm:w-[270px] lg:w-[250px] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <EditorialImage
                src={cat.cover_image}
                fallbackSrc={cat.fallback_image}
                alt={cat.name}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#142E22]/90 via-[#142E22]/25 to-transparent" />

              <div className="relative p-5 text-[#FAF8F4]">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9C398]">
                  <span>{cat.accent_label}</span>
                  <span>{categoryCounts[cat.slug] || 0} spots</span>
                </div>
                <h3 className="mt-1.5 font-serif-editorial text-2xl font-semibold text-white">
                  {cat.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#E2E6DE]">
                  {cat.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. ASYMMETRIC EDITORIAL SECTION — FEATURED HIDDEN GEMS */}
      <section className="border-y border-[#E4DFD5] bg-[#F2EFE9] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Editor's Dispatches"
            title="Featured Hidden Gems"
            subtitle="Quiet architectural marvels, forest-draped lodges, and heritage pockets tucked just off the main thoroughfare."
            actionLabel="All Hidden Gems"
            actionTo="/category/hidden-gems"
          />

          {loading ? (
            <div className="mt-12 grid gap-7 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <DestinationCardSkeleton />
              </div>
              <div className="space-y-7 lg:col-span-5">
                <DestinationCardSkeleton />
              </div>
            </div>
          ) : (
            <div className="mt-12 grid gap-7 lg:grid-cols-12">
              {/* Large Lead Feature (7 columns) */}
              {leadGem && (
                <article className="group flex flex-col overflow-hidden rounded-3xl border border-[#E4DFD5] bg-white shadow-[0_6px_28px_rgba(28,31,29,0.04)] lg:col-span-7">
                  <Link
                    to={`/destination/${leadGem.slug}`}
                    className="relative aspect-[16/11] w-full overflow-hidden bg-[#ECE7DD]"
                  >
                    <EditorialImage
                      src={leadGem.cover_image}
                      fallbackSrc={leadGem.fallback_image}
                      citySlug={leadGem.city_slug}
                      alt={leadGem.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-5 left-5 rounded-full bg-[#FAF8F4] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1B3B2B]">
                      Featured Dispatch · {leadGem.city}
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-7 sm:p-9">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6E7B63]">
                        {leadGem.neighborhood} · {leadGem.best_time}
                      </p>
                      <Link to={`/destination/${leadGem.slug}`}>
                        <h3 className="mt-2 font-serif-editorial text-3xl font-semibold leading-tight text-[#1C1F1D] transition-colors group-hover:text-[#1B3B2B] sm:text-4xl">
                          {leadGem.name}
                        </h3>
                      </Link>
                      <p className="mt-3 text-base leading-relaxed text-[#555C57]">
                        {leadGem.full_description?.slice(0, 220)}...
                      </p>
                    </div>

                    <div className="mt-7 flex items-center justify-between border-t border-[#EFECE5] pt-5">
                      <span className="text-xs font-medium text-[#6E7B63]">
                        {leadGem.entry_note}
                      </span>
                      <Link
                        to={`/destination/${leadGem.slug}`}
                        className="inline-flex items-center gap-2 rounded-full bg-[#1B3B2B] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#FAF8F4] transition hover:bg-[#142E22]"
                      >
                        Read Field Guide
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              )}

              {/* Stacked Asymmetric Pair (5 columns) */}
              <div className="flex flex-col gap-7 lg:col-span-5">
                {secondaryGems.map((gem) => (
                  <article
                    key={gem.id}
                    className="group flex flex-1 flex-col overflow-hidden rounded-3xl border border-[#E4DFD5] bg-white shadow-[0_4px_20px_rgba(28,31,29,0.03)] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:flex-row lg:flex-col xl:flex-row"
                  >
                    <Link
                      to={`/destination/${gem.slug}`}
                      className="relative aspect-[4/3] sm:w-48 lg:w-full xl:w-52 shrink-0 overflow-hidden bg-[#ECE7DD]"
                    >
                      <EditorialImage
                        src={gem.cover_image}
                        fallbackSrc={gem.fallback_image}
                        citySlug={gem.city_slug}
                        alt={gem.name}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6E7B63]">
                          <span className="text-[#B86A3C]">{gem.city}</span>
                          <span>•</span>
                          <span>{gem.category}</span>
                        </div>
                        <Link to={`/destination/${gem.slug}`}>
                          <h3 className="mt-2 font-serif-editorial text-2xl font-semibold leading-snug text-[#1C1F1D] group-hover:text-[#1B3B2B]">
                            {gem.name}
                          </h3>
                        </Link>
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#555C57]">
                          {gem.short_description}
                        </p>
                      </div>

                      <Link
                        to={`/destination/${gem.slug}`}
                        className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B3B2B]"
                      >
                        View Details
                        <ArrowUpRight className="h-4 w-4 text-[#B86A3C]" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. CURATED DESTINATION COLLECTIONS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Curated Editions"
          title="Thematic Collections"
          subtitle="Editorial groupings designed around atmosphere, craft heritage, and unhurried morning routes."
          actionLabel="View All Places"
          actionTo="/destinations"
        />

        <div className="mt-12 grid gap-7 lg:grid-cols-12">
          {CURATED_COLLECTIONS.map((col, idx) => (
            <Link
              key={col.id}
              to={col.to}
              className={`group relative flex flex-col justify-end overflow-hidden rounded-3xl bg-[#1C1F1D] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                idx === 0
                  ? 'aspect-[16/11] lg:col-span-6 lg:aspect-auto lg:min-h-[440px]'
                  : 'aspect-[4/3] lg:col-span-3 lg:aspect-auto lg:min-h-[440px]'
              }`}
            >
              <EditorialImage
                src={col.image}
                fallbackSrc={col.fallback}
                citySlug={col.citySlug}
                alt={col.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#142E22]/95 via-[#142E22]/35 to-transparent" />

              <div className="relative p-7 text-[#FAF8F4]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9C398]">
                  {col.eyebrow}
                </p>
                <h3 className="mt-2 font-serif-editorial text-2xl font-semibold text-white sm:text-3xl">
                  {col.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#E3E7DF] line-clamp-3">
                  {col.description}
                </p>
                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white">
                  Explore Collection
                  <ArrowRight className="h-3.5 w-3.5 text-[#D9C398] transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. CITY DISCOVERY SECTIONS */}
      <section className="bg-[#142E22] py-20 text-[#FAF8F4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D9C398]">
                City Discovery Guides
              </p>
              <h2 className="mt-2 font-serif-editorial text-3xl font-semibold text-white sm:text-4xl lg:text-[2.75rem]">
                Four Cities, Mapped Beyond the Postcards
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#CAD3C6]">
                Each city chapter brings together walkable neighborhoods, interactive OpenStreetMap
                pins, and practical dawn-to-dusk recommendations.
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold tracking-wide text-white transition hover:bg-white hover:text-[#142E22] md:self-auto"
            >
              Open City Atlas
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <CityCardSkeleton key={n} />
              ))}
            </div>
          ) : (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {cities.map((city) => (
                <Link
                  key={city.id}
                  to={`/explore/${city.slug}`}
                  className="group relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-3xl border border-white/10 bg-[#1B3B2B] transition-all duration-300 hover:-translate-y-1.5"
                >
                  <EditorialImage
                    src={city.hero_image}
                    citySlug={city.slug}
                    alt={city.name}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#142E22]/95 via-[#142E22]/35 to-transparent" />

                  <div className="relative p-6">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9C398]">
                      <span>{city.state}</span>
                      <span>{cityCounts[city.slug] || 0} places</span>
                    </div>
                    <h3 className="mt-2 font-serif-editorial text-3xl font-semibold text-white">
                      {city.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#DCE3D9]">
                      {city.tagline}
                    </p>
                    <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                      Open Guide
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#D9C398]" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. FILTERABLE DESTINATION INDEX PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#4E5B46]">
              Destination Index
            </p>
            <h2 className="mt-2 font-serif-editorial text-3xl font-semibold text-[#1C1F1D] sm:text-4xl lg:text-[2.75rem]">
              Explore Places Worth Slowing Down For
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                  : 'border border-[#DDD7CA] bg-white text-[#555C57] hover:border-[#1B3B2B] hover:text-[#1C1F1D]'
              }`}
            >
              All Cities
            </button>
            {cities.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setActiveTab(c.slug)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                  activeTab === c.slug
                    ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                    : 'border border-[#DDD7CA] bg-white text-[#555C57] hover:border-[#1B3B2B] hover:text-[#1C1F1D]'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? [1, 2, 3].map((n) => <DestinationCardSkeleton key={n} />)
            : spotlightDestinations.map((dest) => (
                <DestinationCard key={dest.id} destination={dest} />
              ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/destinations"
            className="inline-flex items-center gap-2 rounded-full bg-[#1B3B2B] px-8 py-3.5 text-sm font-semibold tracking-wide text-[#FAF8F4] transition hover:bg-[#142E22]"
          >
            Browse All {destinations.length} Destinations
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 7. EDITORIAL MANIFESTO & CONTRIBUTION INVITATION */}
      <section className="border-t border-[#E4DFD5] bg-[#F2EFE9] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#4E5B46]">
                Why GO BEYOND
              </p>
              <h2 className="mt-2 font-serif-editorial text-3xl font-semibold leading-tight text-[#1C1F1D] sm:text-4xl">
                Designed for Curious Walkers, Never Mass Itineraries
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#555C57]">
                Every entry is researched for atmosphere, local respect, and realistic timing—free
                from hotel upsells or sponsored rankings.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-full border border-[#1B3B2B] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#1B3B2B] transition hover:bg-[#1B3B2B] hover:text-[#FAF8F4]"
                >
                  Our Editorial Ethos
                </Link>
                <Link
                  to="/contact?type=suggest_gem"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1B3B2B] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#FAF8F4] transition hover:bg-[#142E22]"
                >
                  Suggest a Hidden Gem
                </Link>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  num: '01',
                  title: 'Zero Tourist Traps',
                  desc: 'We skip commission-driven stops in favor of neighborhood architecture, local eateries, and living crafts.',
                },
                {
                  num: '02',
                  title: 'Golden-Hour Pacing',
                  desc: 'Practical arrival windows help you catch quiet stepwells, ghats, and forest trails at their serene best.',
                },
                {
                  num: '03',
                  title: 'Mapped City Loops',
                  desc: 'Accurate OpenStreetMap coordinates and walkable nearby spots turn isolated pins into effortless half-day walks.',
                },
                {
                  num: '04',
                  title: '100% Independent',
                  desc: 'No flight banners, no hotel booking pressure—just honest destination storytelling.',
                },
              ].map((pillar) => (
                <div
                  key={pillar.num}
                  className="rounded-3xl border border-[#E4DFD5] bg-white p-6"
                >
                  <span className="font-serif-editorial text-2xl font-semibold text-[#B86A3C]">
                    {pillar.num}
                  </span>
                  <h3 className="mt-2 font-serif-editorial text-2xl font-semibold text-[#1C1F1D]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#555C57]">{pillar.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
