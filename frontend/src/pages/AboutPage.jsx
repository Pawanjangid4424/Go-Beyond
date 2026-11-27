import { Link } from 'react-router-dom'
import { ArrowRight, Compass, Eye, HeartHandshake, MapPin } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="pb-20">
      <section className="border-b border-[#E4DFD5] bg-[#F2EFE9] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#4E5B46]">
                About GO BEYOND
              </p>
              <h1 className="mt-3 font-serif-editorial text-4xl font-semibold leading-[1.06] text-[#1C1F1D] sm:text-5xl lg:text-6xl">
                Built for Travellers Who Read the Quiet Margin Notes
              </h1>
              <p className="mt-5 text-base leading-relaxed text-[#555C57] sm:text-lg">
                GO BEYOND began with a simple observation: city travel guides kept pointing
                everyone toward the exact same five monuments and tourist-priced cafés. Meanwhile,
                two lanes over, a 16th-century stepwell sat bathed in morning light, or a
                third-generation tea counter opened its shutters at dawn.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/explore"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#1B3B2B] px-7 text-sm font-semibold text-[#FAF8F4] transition hover:bg-[#142E22]"
                >
                  Explore City Guides
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact?type=suggest_gem"
                  className="inline-flex h-12 items-center rounded-full border border-[#1B3B2B] px-7 text-sm font-semibold text-[#1B3B2B] transition hover:bg-[#1B3B2B] hover:text-[#FAF8F4]"
                >
                  Suggest a Hidden Gem
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-[#DDD7CA] bg-white p-3 shadow-md">
                <img
                  src="/images/city-udaipur.jpg"
                  alt="Morning light over serene Udaipur ghats"
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#4E5B46]">
            Editorial Philosophy
          </p>
          <h2 className="mt-2 font-serif-editorial text-3xl font-semibold text-[#1C1F1D] sm:text-4xl">
            Not a Booking Engine. A Living Atlas.
          </h2>
        </div>

        <div className="mt-12 grid gap-7 md:grid-cols-3">
          {[
            {
              icon: Eye,
              title: 'Field-Verified Places',
              body: 'Every destination includes exact neighborhood context, realistic arrival windows, and respectful etiquette notes — never generic copied blurbs.',
            },
            {
              icon: Compass,
              title: 'Zero Commercial Bias',
              body: 'We do not sell hotel rooms, flights, or sponsored top-10 placements. Places earn a spot solely on atmosphere, craft, history, or flavor.',
            },
            {
              icon: HeartHandshake,
              title: 'Respectful Slow Travel',
              body: 'Many hidden gems are living residential lanes, sacred shrines, or small family kitchens. Our guides encourage mindful, low-impact wandering.',
            },
          ].map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.title}
                className="rounded-3xl border border-[#E4DFD5] bg-white p-8 shadow-[0_4px_20px_rgba(28,31,29,0.03)]"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8ECE2] text-[#1B3B2B]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-serif-editorial text-2xl font-semibold text-[#1C1F1D]">
                  {card.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#555C57]">{card.body}</p>
              </div>
            )
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#142E22] p-8 text-[#FAF8F4] sm:p-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D9C398]">
                Active Chapters
              </p>
              <h2 className="mt-2 font-serif-editorial text-3xl font-semibold text-white sm:text-4xl">
                Starting With Jaipur, Delhi, Udaipur &amp; Mumbai
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#CAD3C6] sm:text-base">
                Each city chapter pairs architectural heritage with neighborhood kitchens, scenic
                dawn trails, and living craft traditions — mapped cleanly for independent walkers.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:col-span-5">
              {[
                { name: 'Jaipur', slug: 'jaipur' },
                { name: 'Delhi', slug: 'delhi' },
                { name: 'Udaipur', slug: 'udaipur' },
                { name: 'Mumbai', slug: 'mumbai' },
              ].map((c) => (
                <Link
                  key={c.slug}
                  to={`/explore/${c.slug}`}
                  className="flex items-center justify-between rounded-2xl border border-white/15 bg-[#1B3B2B] px-4 py-3.5 text-sm font-semibold text-white transition hover:border-[#D9C398]"
                >
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#D9C398]" />
                    {c.name}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#D9C398]" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
