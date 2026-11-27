import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CheckCircle2, Compass } from 'lucide-react'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  function handleSubscribe(e) {
    e.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <footer className="border-t border-[#224432] bg-[#142E22] text-[#EBE7DE]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Editorial Brand & Dispatch */}
          <div className="lg:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAF8F4] text-[#142E22]">
                <Compass className="h-5 w-5" />
              </span>
              <div className="leading-none">
                <span className="font-serif-editorial text-2xl font-bold tracking-tight text-white">
                  GO BEYOND
                </span>
                <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A8B7A1]">
                  Slow Destination Discovery
                </span>
              </div>
            </Link>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#C9D2C5]">
              An independent editorial field guide for curious travellers seeking quiet stepwells,
              neighborhood kitchens, living craft ateliers, and offbeat city corners across India.
              Pure exploration — never a booking funnel.
            </p>

            <div className="mt-8 max-w-md">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9C398]">
                Monthly Field Dispatch
              </p>
              {subscribed ? (
                <div className="mt-3 flex items-center gap-2.5 rounded-2xl border border-[#2C543E] bg-[#1B3B2B] px-4 py-3 text-sm text-[#FAF8F4]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D9C398]" />
                  <span>Thank you — you’re subscribed to our next city journal.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-3 flex gap-2">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    className="w-full rounded-full border border-[#2C543E] bg-[#1B3B2B] px-4 py-3 text-sm text-white placeholder:text-[#98A992] focus:border-[#D9C398] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-full bg-[#FAF8F4] px-6 py-3 text-xs font-semibold tracking-wide text-[#142E22] transition hover:bg-[#D9C398] cursor-pointer"
                  >
                    Subscribe
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Cities */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9C398]">
              City Guides
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D6DDD3]">
              <li>
                <Link to="/explore/jaipur" className="hover:text-white transition">
                  Jaipur, Rajasthan
                </Link>
              </li>
              <li>
                <Link to="/explore/delhi" className="hover:text-white transition">
                  Delhi, NCR
                </Link>
              </li>
              <li>
                <Link to="/explore/udaipur" className="hover:text-white transition">
                  Udaipur, Rajasthan
                </Link>
              </li>
              <li>
                <Link to="/explore/mumbai" className="hover:text-white transition">
                  Mumbai, Maharashtra
                </Link>
              </li>
              <li>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-1 pt-1 font-medium text-[#D9C398] hover:underline"
                >
                  All Cities <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9C398]">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D6DDD3]">
              <li>
                <Link to="/category/hidden-gems" className="hover:text-white transition">
                  Hidden Gems
                </Link>
              </li>
              <li>
                <Link to="/category/local-food-spots" className="hover:text-white transition">
                  Local Food Spots
                </Link>
              </li>
              <li>
                <Link to="/category/cultural-locations" className="hover:text-white transition">
                  Cultural Locations
                </Link>
              </li>
              <li>
                <Link to="/category/historical-places" className="hover:text-white transition">
                  Historical Places
                </Link>
              </li>
              <li>
                <Link to="/category/scenic-locations" className="hover:text-white transition">
                  Scenic Locations
                </Link>
              </li>
              <li>
                <Link to="/category/offbeat-experiences" className="hover:text-white transition">
                  Offbeat Experiences
                </Link>
              </li>
            </ul>
          </div>

          {/* Editorial */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9C398]">
              Editorial
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D6DDD3]">
              <li>
                <Link to="/destinations" className="hover:text-white transition">
                  All Destinations
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition">
                  Contact &amp; Tips
                </Link>
              </li>
              <li>
                <Link to="/contact?type=suggest_gem" className="hover:text-white transition">
                  Suggest a Spot
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#224432] pt-8 text-xs text-[#98A992] sm:flex-row sm:items-center">
          <p>
            &copy; {CURRENT_YEAR} GO BEYOND Field Journal. Crafted for curious explorers.{' '}
            <Link
              to="/admin/login"
              aria-label="Curator login"
              className="ml-2 text-[11px] text-[#2B4F3C] transition-colors hover:text-[#98A992] focus:text-[#D9C398]"
            >
              Curator
            </Link>
          </p>
          <p>Jaipur · Delhi · Udaipur · Mumbai</p>
        </div>
      </div>
    </footer>
  )
}
