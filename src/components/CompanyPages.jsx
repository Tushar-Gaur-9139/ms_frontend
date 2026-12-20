import useFormValidation from './useFormValidation'
import { useEffect, useRef, useState } from 'react'
import { storeApiRequest } from '../lib/api'
import { ArrowRight, ArrowUpRight, Check, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { WhyUs } from './StoreSections'

function Introduction({ title, children }) {
  return <header className="bg-ivory px-5 py-16 text-center sm:py-20">
    <p className="text-xs font-semibold uppercase tracking-widest text-olive-700">M.S. Enterprises</p>
    <h1 className="mt-4 font-serif text-4xl sm:text-5xl">{title}</h1>
    <p className="mx-auto mt-5 max-w-xl leading-7 text-earth-600">{children}</p>
  </header>
}

const checks = [
  {
    "title": "Live Top-Load PCB Diagnostics",
    "copy": "Every control board is powered up and cycled through wash, rinse, and spin commands to verify relay switching, display response, and error-free operation.",
    "image": "/about/samsung_pcb.webp"
  },
  {
    "title": "Actuator & Valve Stress Checks",
    "copy": "From water inlet solenoids to drain motors and pressure sensors, we test mechanical and electrical components under working voltage before packing.",
    "image": "/about/hee-motor-he-204-ef-29.png"
  },
  {
    "title": "Brand-Matched Fitment & Connector Audit",
    "copy": "Jack pins, sensor ratings, and mounting points are cross-checked against OEM specs across major top-load brands so parts drop right in without modification.",
    "image": "/about/voltaspcb.jpg"
  }
]
const packing = {
  "title": "QC-Tagged & Transit-Safe Packing",
  "copy": "Only parts that clear bench testing get our QC seal and protective ESD/foam packaging for safe pan-India courier delivery."
}
const highlights = [
  [
    "100% Bench-Tested PCBs",
    "Zero guesswork on customer sites"
  ],
  [
    "15+ Years in Ghaziabad",
    "Serving local & pan-India technicians since 2009"
  ],
  [
    "Top-Load Specialists",
    "PCBs, pressure switches, valves, motors & harnesses"
  ]
]

function QualityChecks() {
  return <section aria-labelledby="checks-title" className="bg-ivory px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
    <div className="mx-auto max-w-7xl">
      <p className="text-center text-caption font-semibold uppercase tracking-widest text-olive-700">Quality control</p>
      <h2 id="checks-title" className="mt-3 text-center font-serif text-3xl sm:text-4xl">How we test top-load washing machine parts</h2>
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {checks.map(({ title, copy, image }) => (
          <article key={title} className="store-card overflow-hidden rounded-xl border border-earth-200 bg-paper">
            <img src={image} alt="" loading="lazy" className="aspect-[16/10] w-full bg-white object-contain p-4" />
            <div className="p-6">
              <h3 className="text-xl font-semibold text-olive-800">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-earth-600">{copy}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="my-10 text-center">
        <h3 className="text-xl font-semibold text-olive-800">{packing.title}</h3>
        <p className="mx-auto mt-2 max-w-2xl leading-7 text-earth-600">{packing.copy}</p>
      </div>
      <dl className="grid gap-6 rounded-xl bg-olive-900 p-7 text-center text-white md:grid-cols-3">
        {highlights.map(([title, detail]) => <div key={title}>
          <dt className="font-semibold">{title}</dt>
          <dd className="mt-1 text-sm text-olive-100">{detail}</dd>
        </div>)}
      </dl>
    </div>
  </section>
}

export function AboutPage() {
  return <main>
    <Introduction title="About us">
      Since 2009, our team in Ghaziabad has helped technicians and appliance owners find spare parts for air conditioners, washing machines and other electronics.
    </Introduction>
    <WhyUs />
    <QualityChecks />
    <div className="bg-ivory pb-16 text-center">
      <Link className="inline-block rounded-xl bg-olive-700 px-6 py-3 font-semibold text-white hover:bg-olive-800" to="/contact">Contact our team</Link>
    </div>
  </main>
}

const supportEmail = 'gaurmanthan58@gmail.com'
const contacts = [
  { icon: Phone, label: 'Call us', detail: '+91 8287 110 228', href: 'tel:+918287110228' },
  { icon: Mail, label: 'Email us via Gmail', detail: supportEmail,
    href: 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(supportEmail),
    newTab: true },
  { icon: MapPin, label: 'Find us', detail: 'J-172, Janata Colony, Mahendra Enclave, Shastri Nagar, Ghaziabad 201001, Uttar Pradesh, India' },
]

function ContactForm() {
  const validation = useFormValidation()
  const confirmation = useRef(null)
  const submitButton = useRef(null)
  const [status, setStatus] = useState('')
  const [message, setMessage] = useState('')
  const [count, setCount] = useState(0)
  const [purpose, setPurpose] = useState('')

  useEffect(() => {
    if (status === 'sent') confirmation.current.showModal()
  }, [status])

  async function submit(event) {
    event.preventDefault()
    if (status === 'sending') return
    const form = event.currentTarget
    if (!validation.validate(form)) return
    const body = JSON.stringify(Object.fromEntries(new FormData(form)))
    setStatus('sending')
    setMessage('')
    try {
      const result = await storeApiRequest('/api/v1/store/contact', { method: 'POST', body })
      if (!result?.message) throw new Error('Missing submission confirmation')
      form.reset()
      setPurpose('')
      setCount(0)
      setStatus('sent')
    } catch (error) {
      if (validation.server(form, error)) { setStatus('error'); return }
      setMessage(error.status === 429 ? 'Too many messages. Please wait a minute and try again.' :
        error.status === 422 ? error.message : 'Could not confirm delivery. Please try again or call us.')
      setStatus('error')
    }
  }

  const input = 'mt-2 block w-full rounded-lg border border-earth-300 bg-paper px-3.5 py-3 text-base font-normal text-earth-900 placeholder:text-earth-500 focus:border-olive-600 focus:outline-none focus:ring-3 focus:ring-olive-500/20'
  return <form {...validation.formProps} onSubmit={submit} className="min-w-0 bg-paper p-6 sm:p-10 xl:p-14">
    <h2 className="font-serif text-3xl tracking-tight sm:text-4xl">Send a message</h2>
    <p className="mt-2 text-sm text-earth-600">All fields are required. We’ll reply by email or phone.</p>
    <fieldset disabled={status === 'sending'} className="mt-8 grid min-w-0 gap-5 text-sm font-medium sm:grid-cols-2">
      <label>Full name
        <input className={input} placeholder="Your name" required {...validation.field('name')} autoComplete="name" maxLength={120} />
        {validation.error('name')}
      </label>
      <label>Phone number
        <input className={input} placeholder="10-digit mobile number" type="tel" {...validation.field('phone')} autoComplete="tel" required />
        {validation.error('phone')}
      </label>
      <label className="sm:col-span-2">Email address
        <input className={input} placeholder="you@example.com" required type="email" {...validation.field('email')} autoComplete="email" maxLength={254} />
        {validation.error('email')}
      </label>
      <label className="sm:col-span-2">How can we help?
        <select className={input} required {...validation.field('purpose')} defaultValue="" onChange={event => setPurpose(event.target.value)}>
          <option value="" disabled>Select a topic</option>
          {Object.keys(topics).map(topic => <option key={topic}>{topic}</option>)}
        </select>
        {validation.error('purpose')}
      </label>
      <div className="sm:col-span-2">
        <label>Your message
          <textarea className={input} placeholder={topics[purpose] || topics.Other} required {...validation.field('query', 'query-length')} rows={4} minLength={10} maxLength={1000}  onChange={event => setCount(event.target.value.length)} />
        {validation.error('query')}
        </label>
        <div id="query-length" className="mt-2 flex justify-between text-caption font-normal text-earth-600"><span>Minimum 10 characters</span><span>{count} / 1000</span></div>
      </div>
      <div className="flex justify-center sm:col-span-2">
        <button ref={submitButton} className="flex min-h-13 w-full items-center justify-center gap-3 rounded-lg bg-olive-800 px-10 py-3 font-semibold text-white transition-colors hover:bg-olive-700 disabled:opacity-60 sm:w-auto">
          {status === 'sending' ? 'Sending…' : 'Send message'} <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </fieldset>
    <p role="status" className={'mt-4 text-sm empty:hidden ' + (status === 'error' ? 'text-red-600' : 'text-olive-700')}>{message}</p>
    <dialog ref={confirmation} aria-labelledby="contact-thanks" aria-describedby="contact-confirmation"
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl bg-paper px-6 py-8 text-center text-earth-900 shadow-2xl backdrop:bg-black/55"
      onClose={() => {
        setStatus('')
        submitButton.current?.focus()
      }}>
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-olive-800 text-white">
        <Check size={28} aria-hidden="true" />
      </span>
      <h2 id="contact-thanks" className="mt-5 font-serif text-3xl">Thank you!</h2>
      <p id="contact-confirmation" className="mt-3 leading-6 text-earth-600">
        We’ve received your message. We’ll get in touch with you soon.
      </p>
      <button type="button" onClick={() => confirmation.current.close()}
        className="mt-6 min-h-12 w-full rounded-xl bg-olive-800 font-semibold text-white hover:bg-olive-700">Done</button>
    </dialog>
  </form>
}

const topics = {
  'Part compatibility': 'Include your appliance brand, model number and the part you need.',
  'Order support': 'Tell us your order number and what you need help with.',
  'Returns and refunds': 'Include your order number, the item and the reason for your return.',
  'Wholesale enquiry': 'List the parts, quantities and delivery PIN code for your quote.',
  Other: 'Tell us a little more about your enquiry.',
}

function FanDrawing() {
  return <svg aria-hidden="true" viewBox="-150 -150 300 300" className="pointer-events-none absolute -right-20 -bottom-32 hidden w-96 text-olive-300/25 lg:block" stroke="currentColor" fill="none" strokeWidth=".8">
    <circle r="144" strokeDasharray="1 5" />
    <circle r="135" /><circle r="130" /><circle r="30" /><circle r="24" /><circle r="8" />
    {Array.from({ length: 9 }, (_, i) => <g key={i} transform={'rotate(' + i * 40 + ')'}>
      <path d="M0 -30 Q-18 -74 14 -119 Q42 -119 64 -103 Q23 -83 18 -24" />
      <path d="M6 -30 Q-6 -74 25 -115" />
      <circle cy="-17" r="2" />
    </g>)}
  </svg>
}

export function ContactPage() {
  return <main className="bg-ivory px-4 py-8 sm:px-8 sm:py-14 lg:py-20">
    <div className="contact-layout mx-auto overflow-hidden rounded-3xl border border-earth-200 shadow-[0_18px_60px_-28px_rgba(34,40,23,0.28)]">
      <section className="relative isolate overflow-hidden contact-details p-7 text-white sm:p-10 lg:pb-40 xl:p-14 xl:pb-40">
        <FanDrawing />
        <div className="relative">
          <p className="flex items-center gap-3 text-caption font-semibold uppercase tracking-[0.18em] text-olive-200"><span className="h-px w-8 bg-olive-300" />M.S. Enterprises</p>
          <h1 className="mt-5 font-serif text-5xl tracking-tight sm:text-6xl">Contact us</h1>
          <p className="mt-4 max-w-sm leading-7 text-olive-100">Need the right spare part, help with an order or a wholesale quote? Talk to our team.</p>
          <address className="mt-8 divide-y divide-white/15 border-t border-white/15">
            {contacts.map(({ icon: Icon, label, href, detail, newTab }) => (
              <a key={label} className="group flex items-start gap-4 py-5 focus-visible:outline-offset-4"
                target={newTab ? '_blank' : undefined} rel={newTab ? 'noopener noreferrer' : undefined}
                href={href ?? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(detail)}>
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-white/20 bg-white/5 transition group-hover:bg-white/15"><Icon size={18} aria-hidden="true" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-caption font-medium uppercase tracking-widest text-olive-200">{label}</span>
                  <span className="mt-1 block break-words leading-6 group-hover:underline">{detail}</span>
                </span>
                <ArrowUpRight className="mt-1 shrink-0 text-olive-200 transition-transform group-hover:translate-x-0.5" size={17} aria-hidden="true" />
              </a>
            ))}
          </address>
        </div>
      </section>
      <ContactForm />
    </div>
  </main>
}
