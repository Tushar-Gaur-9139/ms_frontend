import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Search, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import useCatalog from '../data/useCatalog'
import { imageUrl } from '../data/products'

export default function Hero() {
  const { products } = useCatalog()
  const featured = products.find(product => product.quantity > 0 && product.image)
  const reduced = useReducedMotion()
  return <section id="home" className="overflow-hidden border-b border-earth-200 bg-ivory">
    <div className="mx-auto grid grid-cols-1 max-w-[1440px] items-center gap-8 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:px-12 lg:py-16">
      <motion.div initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-olive-700"><Wrench size={16} /> Parts for the people who fix things</p>
        <h1 className="mt-5 max-w-[680px] text-[clamp(2rem,10vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.045em] text-earth-950 sm:text-5xl lg:text-[clamp(3rem,4.6vw,4rem)]">The right part.<br /><span className="text-olive-700">The next repair.</span></h1>
        <p className="mt-5 max-w-[500px] text-base leading-7 text-earth-600">AC, refrigerator and washing machine spare parts. Find your brand, check the model, and get what you need.</p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <a href="#products" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-olive-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-olive-800">Shop spare parts <ArrowRight size={17} /></a>
          <a href="#categories" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-earth-300 bg-paper px-6 text-sm font-semibold text-earth-800 hover:border-olive-600"><Search size={17} /> Find your brand</a>
        </div>
        <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-earth-600"><span>For repair professionals</span><span aria-hidden="true">/</span><span>For home appliance owners</span></div>
      </motion.div>
      <div className="relative rounded-3xl bg-olive-950 p-5 sm:p-7">
        <div className="flex items-center justify-between text-white"><p className="text-xs font-medium tracking-[0.14em]">EXPLORE THE CATALOG</p><span className="rounded-full border border-white/20 px-3 py-1 text-xs">M.S. Enterprises</span></div>
        {featured ? <Link to={`/products/${featured.id}`} className="group mt-5 block rounded-2xl bg-white p-5">
          <img src={imageUrl(featured.image, 720)} alt={featured.name} fetchPriority="high" width="720" height="480" className="aspect-[3/2] w-full object-contain transition-transform duration-200 motion-safe:group-hover:scale-[1.02]" />
          <div className="mt-4 flex items-center justify-between gap-4 border-t border-earth-200 pt-4"><div><p className="text-xs font-semibold uppercase tracking-wide text-olive-800">{featured.brand} / {featured.appliance}</p><h2 className="mt-1 text-lg font-semibold text-earth-900">{featured.name}</h2><p className="mt-1 text-sm text-earth-600">Model {featured.model}</p></div><ArrowRight className="shrink-0 text-olive-800" size={22} /></div>
        </Link> : <div className="mt-5 grid aspect-[3/2] place-items-center rounded-2xl border border-white/15 bg-white/5 text-center text-white"><div><Wrench size={42} className="mx-auto mb-4 text-olive-300" /><p className="text-xl font-semibold">Find a part that fits.</p><p className="mt-2 text-sm text-earth-300">Start with your appliance and model.</p></div></div>}
        <p className="mt-4 text-xs leading-5 text-earth-300">Not sure about compatibility? <Link to="/contact" className="font-semibold text-white underline underline-offset-4">Ask our team</Link></p>
      </div>
    </div>
  </section>
}
