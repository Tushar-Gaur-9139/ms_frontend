import { motion, useInView } from 'framer-motion'
import { ArrowRight, Headphones, PackageCheck, ShieldCheck, Truck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { imageUrl } from '../data/products'
import useCatalog from '../data/useCatalog'
import ProductRail, { CatalogRail } from './home/ProductRail'
import SectionHeading from './SectionHeading'

function CountUp({ value, suffix = '' }) {
  const ref = useRef(null)
  const visible = useInView(ref, { once: true })
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!visible) return undefined
    let frame
    const start = performance.now()
    const duration = 1500
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1)
      setCount(Math.floor(value * (1 - (1 - progress) ** 4)))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, visible])
  return <span ref={ref}>{count.toLocaleString('en-IN')}{suffix}</span>
}

export function Stats() {
  const items = [{ value: 10000, suffix: '+', label: 'Products sold' }, { value: 500, suffix: '+', label: 'Happy customers' }, { value: 15, suffix: '+', label: 'Years of trust' }, { value: 100, suffix: '%', label: 'Pan-India delivery' }]
  return <section className="border-y border-earth-200/70 bg-paper">
    <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-y divide-earth-100 px-5 py-2 sm:px-8 md:grid-cols-4 md:divide-y-0 lg:px-12">
      {items.map((item) => <div key={item.label} className="px-4 py-5 text-center sm:py-7"><p className="text-[27px] font-semibold tracking-[-0.04em] text-earth-900 sm:text-[34px]"><CountUp value={item.value} suffix={item.suffix} /></p><p className="mt-1 text-caption font-medium tracking-wide text-earth-500 sm:text-xs">{item.label}</p></div>)}
    </div>
  </section>
}

export function Categories({ onSelect }) {
  const { categories, loading, error } = useCatalog()
  return <section id="categories" className="scroll-mt-24 border-b border-earth-100 bg-paper px-5 py-10 sm:px-8 lg:px-12">
    <div className="mx-auto max-w-[1680px]">
      <h2 className="mb-6 text-center text-3xl font-semibold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--ms-heading)' }}>
        Shop by Brand
        <span className="mx-auto mt-3 block h-0.5 w-12 bg-olive-400" />
      </h2>
      {categories.length ? (
        <CatalogRail brands count={categories.length}>
          {categories.map(({ name, image }) => (
            <button key={name} onClick={() => onSelect({ brand: name })}
              className="group min-w-0 snap-start rounded-xl text-left focus-visible:outline-offset-[-2px]">
              <span className="block aspect-[4/3] overflow-hidden rounded-xl border border-earth-100 bg-white shadow-sm">
                <img src={imageUrl(image, 640)} alt="" loading="lazy"
                  onError={event => {
                    if (!event.currentTarget.src.endsWith('/part-placeholder.svg')) event.currentTarget.src = '/part-placeholder.svg'
                  }}
                  className="size-full object-contain motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-105" />
              </span>
              <span className="mt-3 block truncate text-base font-medium text-earth-900 group-hover:text-olive-700">{name}</span>
            </button>
          ))}
        </CatalogRail>
      ) : (
        <p role="status" className="text-center text-earth-600">{loading ? 'Loading brands...' : error || 'No brands available right now.'}</p>
      )}
    </div>
  </section>
}

export function FeaturedProducts({ products, filters, search, onSelect, onAdd }) {
  const { categories, products: catalogue, loading, error } = useCatalog()
  const appliances = [...new Set(categories.flatMap((brand) => brand.name === filters.brand ? brand.appliances.map((appliance) => appliance.name) : []))]
  const selectedAppliance = categories.find((brand) => brand.name === filters.brand)?.appliances.find((appliance) => appliance.name === filters.appliance)
  const parts = selectedAppliance ? [...new Set(catalogue
    .filter((product) => product.brand === filters.brand && product.appliance === filters.appliance)
    .map((product) => product.partCategory))] : []
  return <section id="products" className="scroll-mt-20 bg-ivory px-5 py-10 sm:px-8 lg:px-12">
    <div className="mx-auto max-w-[1440px]">
      {search ? <div role="status">
        <h2 className="font-serif text-3xl sm:text-4xl">Search results for “{search}”</h2>
        {!loading && !error && <p className="mt-2 text-earth-600">{products.length} {products.length === 1 ? 'part' : 'parts'} found</p>}
      </div> : <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl" style={{ fontFamily: 'var(--ms-heading)' }}>Popular right now<span className="mx-auto mt-3 block h-0.5 w-12 bg-olive-400" /></h2>}
      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-2 [justify-content:safe_center]">
        {[{ name: 'All brands', value: 'All' }, ...categories.map(({ name }) => ({ name, value: name }))].map(({ name, value }) => <button key={value} onClick={() => onSelect({ brand: value, appliance: 'All', part: 'All' })} className={`min-h-11 shrink-0 rounded-full px-4 py-2 text-meta font-semibold transition ${filters.brand === value ? 'bg-olive-950 text-white' : 'border border-earth-200 bg-paper text-earth-600 hover:border-earth-300 hover:text-earth-900'}`}>{name}</button>)}
      </div>
      {filters.brand !== 'All' && <div className="mt-3 flex flex-wrap gap-2">
        {['All appliances', ...appliances].map((name) => { const value = name === 'All appliances' ? 'All' : name; return <button key={name} onClick={() => onSelect({ ...filters, appliance: value, part: 'All' })} className={`rounded-full px-3.5 py-2 text-caption font-semibold transition ${filters.appliance === value ? 'bg-olive-600 text-white shadow-md shadow-olive-600/20' : 'border border-earth-200 bg-paper text-earth-600 hover:border-olive-200 hover:text-olive-700'}`}>{name}</button> })}
      </div>}
      {parts.length > 0 && <div className="mt-2 flex flex-wrap gap-2">
        {['All parts', ...parts].map((name) => { const value = name === 'All parts' ? 'All' : name; return <button key={name} onClick={() => onSelect({ ...filters, part: value })} className={`rounded-full px-3 py-1.5 text-caption transition ${filters.part === value ? 'bg-earth-200 font-semibold text-earth-800' : 'text-earth-500 hover:bg-paper hover:text-earth-800'}`}>{name}</button> })}
      </div>}
      <div className="mt-3">
        {products.length > 0 && <ProductRail key={JSON.stringify([search, filters.brand, filters.appliance, filters.part])} products={products} onAdd={onAdd} />}
        {loading && <p role="status">Loading spare parts…</p>}
        {!loading && !error && products.length === 0 && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-full rounded-2xl border border-dashed border-earth-300 bg-paper py-16 text-center"><p className="text-sm font-semibold text-earth-800">No parts found just yet.</p><p className="mt-1 text-xs text-earth-500">Try another brand, appliance, or search term.</p></motion.div>}
      </div>
      <div className="mt-8 text-center"><Link to="/contact" className="inline-flex h-11 items-center gap-2 rounded-xl border border-earth-200 bg-paper px-5 text-xs font-semibold text-earth-700 transition hover:border-olive-200 hover:text-olive-700">Need help finding a part? <ArrowRight size={14} /></Link></div>
    </div>
  </section>
}

export function WhyUs() {
  const benefits = [
    { icon: ShieldCheck, title: 'Original, dependable parts', text: 'Sourced responsibly so you can fit with confidence.' },
    { icon: PackageCheck, title: 'Every board QC checked', text: 'Our team tests and inspects before anything ships.' },
    { icon: Truck, title: 'Fast, reliable courier', text: 'Carefully packed and delivered across India.' },
    { icon: Headphones, title: 'People who know the parts', text: 'Get practical technical help from our support team.' },
  ]
  return <section className="scroll-mt-20 bg-paper px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
    <div className="mx-auto max-w-[1440px]">
      <SectionHeading align="center" eyebrow="THE M.S. ENTERPRISES DIFFERENCE" title="A supplier that shows up." description="Fifteen years in, we still believe trust is built one good part—and one good delivery—at a time." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {benefits.map(({ icon: Icon, title, text }, index) => <motion.div key={title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.08 }} whileHover={{ y: -4 }} className="rounded-2xl border border-earth-200/80 bg-paper p-5 transition-shadow hover:shadow-lg sm:p-6"><span className="grid h-11 w-11 place-items-center rounded-xl bg-olive-50 text-olive-600"><Icon size={21} /></span><h3 className="mt-5 text-sm font-semibold text-earth-900">{title}</h3><p className="mt-2 text-xs leading-5 text-earth-500">{text}</p></motion.div>)}
      </div>
    </div>
  </section>
}
