import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, Compass, Mail, MapPin, Send, Sparkles } from 'lucide-react'
import { dataService } from '../services/dataService'

export default function ContactPage() {
  const [searchParams] = useSearchParams()
  const initialType =
    searchParams.get('type') === 'suggest_gem' ? 'suggest_gem' : 'general'

  const [overrideType, setOverrideType] = useState(null)
  const submissionType = overrideType ?? initialType
  const setSubmissionType = (next) => setOverrideType(next)
  const [cities, setCities] = useState([])
  const [categories, setCategories] = useState([])

  const [form, setForm] = useState({
    name: '',
    email: '',
    city: 'Jaipur',
    place_name: '',
    category: 'Hidden Gems',
    message: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([dataService.getCities(), dataService.getCategories()]).then(
      ([c, cat]) => {
        setCities(c)
        setCategories(cat)
      }
    )
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Please complete your name, email address, and message.')
      return
    }
    if (submissionType === 'suggest_gem' && !form.place_name.trim()) {
      setError('Please enter the name of the hidden gem you are suggesting.')
      return
    }

    try {
      setSubmitting(true)
      await dataService.createSubmission({
        submission_type: submissionType,
        ...form,
      })
      setSubmitted(true)
      setForm({
        name: '',
        email: '',
        city: cities[0]?.name || 'Jaipur',
        place_name: '',
        category: categories[0]?.name || 'Hidden Gems',
        message: '',
      })
    } catch (err) {
      setError(err.message || 'Unable to send your note right now.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="pb-20">
      <section className="border-b border-[#E4DFD5] bg-[#F2EFE9] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#4E5B46]">
            Editorial Desk
          </p>
          <h1 className="mt-2 font-serif-editorial text-4xl font-semibold text-[#1C1F1D] sm:text-5xl">
            Write to GO BEYOND
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#555C57]">
            Have a question about one of our city trails, or know an unexplored corner that deserves
            a spot in our field journal? We read every note.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-[#E4DFD5] bg-white p-7 shadow-[0_4px_20px_rgba(28,31,29,0.03)]">
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#1C1F1D]">
                Field Journal Desk
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#555C57]">
                Our curators review reader tips weekly before dispatching local photographers and
                writers to verify timing and access notes.
              </p>

              <div className="mt-6 space-y-4 border-t border-[#EFECE5] pt-5 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 text-[#1B3B2B]" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                      Editorial Email
                    </p>
                    <p className="font-medium text-[#1C1F1D]">editorial@gobeyond.in</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 text-[#B86A3C]" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                      Active Chapters
                    </p>
                    <p className="font-medium text-[#1C1F1D]">
                      Jaipur · Delhi · Udaipur · Mumbai
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Compass className="mt-0.5 h-4 w-4 text-[#1B3B2B]" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                      Curation Standard
                    </p>
                    <p className="text-[#555C57]">
                      Independent &amp; non-commercial — zero paid placements.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-[#142E22] p-7 text-[#FAF8F4]">
              <Sparkles className="h-5 w-5 text-[#D9C398]" />
              <h3 className="mt-3 font-serif-editorial text-2xl font-semibold text-white">
                What Makes a Great Tip?
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#CAD3C6]">
                <li>• Quiet architectural gems, stepwells, or forgotten viewpoints</li>
                <li>• Multi-generational local food stalls with authentic heritage</li>
                <li>• Best morning or dusk hour to visit without crowds</li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="rounded-3xl border border-[#E4DFD5] bg-white p-6 shadow-[0_4px_20px_rgba(28,31,29,0.03)] sm:p-10">
              <div className="inline-flex rounded-full border border-[#DDD7CA] bg-[#FAF8F4] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setSubmissionType('general')
                    setSubmitted(false)
                  }}
                  className={`h-9 rounded-full px-5 text-xs font-semibold transition cursor-pointer ${
                    submissionType === 'general'
                      ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                      : 'text-[#555C57] hover:text-[#1C1F1D]'
                  }`}
                >
                  General Inquiry
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmissionType('suggest_gem')
                    setSubmitted(false)
                  }}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full px-5 text-xs font-semibold transition cursor-pointer ${
                    submissionType === 'suggest_gem'
                      ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                      : 'text-[#555C57] hover:text-[#1C1F1D]'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#D9C398]" />
                  Suggest a Hidden Gem
                </button>
              </div>

              {submitted ? (
                <div className="mt-8 rounded-3xl border border-[#D4DFD5] bg-[#E8ECE2]/70 p-8 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#1B3B2B]" />
                  <h2 className="mt-4 font-serif-editorial text-3xl font-semibold text-[#1C1F1D]">
                    Thank You for Writing
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#363B37]">
                    Your {submissionType === 'suggest_gem' ? 'hidden gem suggestion' : 'message'}{' '}
                    has been logged with our editorial desk for review.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-6 rounded-full bg-[#1B3B2B] px-6 py-2.5 text-xs font-semibold text-[#FAF8F4] cursor-pointer"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                  {error && (
                    <div className="rounded-2xl border border-[#E5B8AA] bg-[#FDF3F0] px-4 py-3 text-sm text-[#8F351C]">
                      {error}
                    </div>
                  )}

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="e.g. Ananya Sharma"
                        className="mt-2 w-full rounded-2xl border border-[#DDD7CA] bg-[#FAF8F4] px-4 py-3 text-sm text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.com"
                        className="mt-2 w-full rounded-2xl border border-[#DDD7CA] bg-[#FAF8F4] px-4 py-3 text-sm text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none"
                      />
                    </div>
                  </div>

                  {submissionType === 'suggest_gem' ? (
                    <div className="grid gap-5 sm:grid-cols-3">
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                          Place Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.place_name}
                          onChange={(e) => setForm({ ...form, place_name: e.target.value })}
                          placeholder="e.g. Chand Baori Trail"
                          className="mt-2 w-full rounded-2xl border border-[#DDD7CA] bg-[#FAF8F4] px-4 py-3 text-sm text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                          City
                        </label>
                        <input
                          type="text"
                          value={form.city}
                          onChange={(e) => setForm({ ...form, city: e.target.value })}
                          placeholder="Jaipur, Delhi, etc."
                          className="mt-2 w-full rounded-2xl border border-[#DDD7CA] bg-[#FAF8F4] px-4 py-3 text-sm text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                          Category
                        </label>
                        <select
                          value={form.category}
                          onChange={(e) => setForm({ ...form, category: e.target.value })}
                          className="mt-2 w-full rounded-2xl border border-[#DDD7CA] bg-[#FAF8F4] px-4 py-3 text-sm text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none"
                        >
                          {categories.map((cat) => (
                            <option key={cat.slug} value={cat.name}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                        Related City (Optional)
                      </label>
                      <select
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                        className="mt-2 w-full rounded-2xl border border-[#DDD7CA] bg-[#FAF8F4] px-4 py-3 text-sm text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none"
                      >
                        <option value="">General / All Cities</option>
                        {cities.map((c) => (
                          <option key={c.slug} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E7B63]">
                      {submissionType === 'suggest_gem'
                        ? 'Why is this spot special? (Best time, neighborhood, story) *'
                        : 'Your Message *'}
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder={
                        submissionType === 'suggest_gem'
                          ? 'Share how to find it, best hours to visit, and what makes it worth going beyond...'
                          : 'Tell us how our field team can help...'
                      }
                      className="mt-2 w-full rounded-2xl border border-[#DDD7CA] bg-[#FAF8F4] px-4 py-3 text-sm text-[#1C1F1D] focus:border-[#1B3B2B] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-[#1B3B2B] px-8 text-sm font-semibold text-[#FAF8F4] transition hover:bg-[#142E22] disabled:opacity-60 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    {submitting
                      ? 'Sending...'
                      : submissionType === 'suggest_gem'
                      ? 'Submit Hidden Gem'
                      : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
