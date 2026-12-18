import useFormValidation from './useFormValidation'
import { ArrowRight, Camera, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import BrandLogo from './BrandLogo'

const footerLinks = {
  Explore: [['Shop all parts', '#products'], ['Shop by brand', '#categories'], ['AC parts', '#products'], ['Washing machine parts', '#products']],
  Company: [['About us', 'about'], ['Shop by appliance', '#products'], ['Customer support', 'contact'], ['Get in touch', 'contact']],
}

export default function Footer() {
  const validation = useFormValidation()
  const [subscribed, setSubscribed] = useState(false)
  function subscribe(event) {
    event.preventDefault()
    setSubscribed(validation.validate(event.currentTarget))
  }
  return <footer className="scroll-mt-20 bg-olive-950 px-5 pb-6 pt-14 text-white sm:px-8 sm:pt-16 lg:px-12">
    <div className="mx-auto max-w-[1440px]">
      <div className="grid gap-10 border-b border-white/10 pb-10 sm:grid-cols-2 lg:grid-cols-[1.1fr_0.65fr_0.65fr_1fr] lg:gap-12">
        <div>
          <Link to="/#home" className="inline-flex" aria-label="M.S. Enterprises home"><BrandLogo /></Link>
          <p className="mt-4 max-w-[300px] text-xs leading-6 text-earth-300">The right parts, from people who care. Your trusted partner for AC and electronics components since 2009.</p>
          <div className="mt-5 flex gap-2"><a href="https://www.instagram.com/" aria-label="Instagram" className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-earth-300 transition hover:border-olive-400 hover:text-white"><Camera size={16} /></a><a href="https://www.facebook.com/" aria-label="Facebook" className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-earth-300 transition hover:border-olive-400 hover:text-white"><UsersRound size={16} /></a></div>
        </div>
        {Object.entries(footerLinks).map(([heading, links]) => <div key={heading}><h3 className="text-xs font-semibold text-white">{heading}</h3><ul className="mt-4 space-y-3">{links.map(([label, href]) => <li key={label}><Link to={`/${href}`} className="text-xs text-earth-300 transition hover:text-olive-300">{label}</Link></li>)}</ul></div>)}
        <div><h3 className="text-xs font-semibold text-white">A little good news.</h3><p className="mt-2 text-xs leading-5 text-earth-300">New arrivals, helpful tips, and updates from our store.</p><form {...validation.formProps} onInput={() => setSubscribed(false)} onSubmit={subscribe} className="mt-4 flex h-11 rounded-xl border border-white/15 bg-white/[0.05] p-1"><input {...validation.field('email')} type="email" required placeholder="Your email address" aria-label="Your email address" className="min-w-0 flex-1 bg-transparent px-2 text-xs text-white outline-none placeholder:text-earth-300" /><button aria-label="Subscribe to newsletter" className="grid w-9 shrink-0 place-items-center rounded-lg bg-olive-600 text-white transition hover:bg-olive-500">{subscribed ? <span className="text-caption">✓</span> : <ArrowRight size={16} />}</button></form>{validation.error('email')}{subscribed && <p className="mt-2 text-caption text-emerald-300">You&apos;re on the list. Thank you!</p>}</div>
      </div>
      <div className="flex flex-col justify-between gap-3 pt-5 text-caption text-earth-500 sm:flex-row sm:items-center"><p>© {new Date().getFullYear()} M.S. ENTERPRISES. Made for the people who keep India cool.</p><p>Genuine parts. Honest business. Since 2009.</p></div>
    </div>
  </footer>
}
