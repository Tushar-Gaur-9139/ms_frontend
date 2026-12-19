import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from '../ProductCard'
import './productRail.css'

export default function ProductRail({ products, onAdd }) {
  return <CatalogRail count={products.length}>
    {products.map(product => <ProductCard key={product.id} product={product} onAdd={onAdd} />)}
  </CatalogRail>
}

export function CatalogRail({ count, brands = false, children }) {
  const label = brands ? 'brands' : 'products'
  const track = useRef(null)
  const [overflow, setOverflow] = useState(false)
  const visible = useInView(track, { amount: 0.25 })
  const reducedMotion = useReducedMotion()
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const autoplay = !brands && overflow && visible && !reducedMotion && !hovered && !focused

  useLayoutEffect(() => {
    const row = track.current
    const measure = () => setOverflow(row.scrollWidth > row.clientWidth + 1)
    const observer = new ResizeObserver(measure)
    observer.observe(row)
    if (row.firstElementChild) observer.observe(row.firstElementChild)
    measure()
    return () => observer.disconnect()
  }, [count])

  const step = useCallback(direction => {
    const row = track.current
    if (row.children.length < 2) return
    const distance = row.children[1].offsetLeft - row.children[0].offsetLeft
    const end = row.scrollWidth - row.clientWidth
    const target = Math.round(row.scrollLeft / distance) * distance + direction * distance
    row.scrollTo({ left: target < 0 ? end : target > end + 1 ? 0 : target })
  }, [])

  useEffect(() => {
    if (!autoplay) return
    const row = track.current
    let timer
    function schedule() {
      clearTimeout(timer)
      if (!document.hidden) timer = setTimeout(() => step(1), 5000)
    }
    schedule()
    row.addEventListener('scroll', schedule)
    document.addEventListener('visibilitychange', schedule)
    return () => {
      clearTimeout(timer)
      row.removeEventListener('scroll', schedule)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [autoplay, step])

  return <div className={brands ? 'product-rail brand-rail' : 'product-rail'} role="region" aria-label={brands ? 'Brands' : 'Spare parts'} aria-roledescription="carousel">
    {(overflow || brands) && <button type="button" className="rail-prev" disabled={!overflow} aria-label={'Previous ' + label} onClick={() => step(-1)}><ChevronLeft size={18} /></button>}
    <div ref={track} className="product-track motion-safe:scroll-smooth"
      onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}
      onPointerCancel={() => setHovered(false)}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
      {children}
    </div>
    {(overflow || brands) && <button type="button" className="rail-next" disabled={!overflow} aria-label={'Next ' + label} onClick={() => step(1)}><ChevronRight size={18} /></button>}
  </div>
}
