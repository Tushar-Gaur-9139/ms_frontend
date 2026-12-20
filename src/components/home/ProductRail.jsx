import { Children, cloneElement, isValidElement, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from '../ProductCard'
import './productRail.css'

const SLIDE_DURATION = 700
const SLIDE_INTERVAL = 2000

function getBrandColumns() {
  if (typeof window === 'undefined') return 4
  if (window.matchMedia('(min-width: 1024px)').matches) return 5
  if (window.matchMedia('(min-width: 640px)').matches) return 3
  return 2
}

export default function ProductRail({ products, onAdd }) {
  return <CatalogRail count={products.length}>
    {products.map(product => <ProductCard key={product.id} product={product} onAdd={onAdd} />)}
  </CatalogRail>
}

export function CatalogRail({ count, brands = false, children }) {
  if (brands) return <BrandLoopRail>{children}</BrandLoopRail>
  return <ScrollRail count={count}>{children}</ScrollRail>
}

function BrandLoopRail({ children }) {
  const items = useMemo(() => Children.toArray(children), [children])
  const [visibleCols, setVisibleCols] = useState(getBrandColumns)

  useEffect(() => {
    const tablet = window.matchMedia('(min-width: 640px)')
    const desktop = window.matchMedia('(min-width: 1024px)')
    const update = () => setVisibleCols(desktop.matches ? 5 : tablet.matches ? 3 : 2)
    tablet.addEventListener('change', update)
    desktop.addEventListener('change', update)
    return () => {
      tablet.removeEventListener('change', update)
      desktop.removeEventListener('change', update)
    }
  }, [])

  const cloneCount = items.length > visibleCols ? visibleCols : 0
  return <BrandLoopInner key={`${items.length}-${cloneCount}`} items={items} cloneCount={cloneCount} />
}

function BrandLoopInner({ items, cloneCount }) {
  const total = items.length
  const canSlide = cloneCount > 0
  const track = useRef(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const indexRef = useRef(cloneCount)
  const animatingRef = useRef(false)
  const rafRef = useRef(null)
  const dragStartX = useRef(null)

  const slides = useMemo(() => {
    if (!canSlide) return items
    const headClones = items.slice(-cloneCount).map((item, i) => (
      isValidElement(item)
        ? cloneElement(item, { key: `head-${i}`, 'aria-hidden': true, tabIndex: -1 })
        : item
    ))
    const tailClones = items.slice(0, cloneCount).map((item, i) => (
      isValidElement(item)
        ? cloneElement(item, { key: `tail-${i}`, 'aria-hidden': true, tabIndex: -1 })
        : item
    ))
    return [...headClones, ...items, ...tailClones]
  }, [items, canSlide, cloneCount])

  const getStepPx = useCallback(() => {
    const row = track.current
    if (!row || row.children.length < 2) return 0
    return row.children[1].offsetLeft - row.children[0].offsetLeft
  }, [])

  const applyOffset = useCallback(offset => {
    if (!track.current) return
    track.current.style.transform = `translate3d(${-offset}px, 0, 0)`
  }, [])

  useLayoutEffect(() => {
    const row = track.current
    if (!row || !canSlide) return
    indexRef.current = cloneCount
    const sync = () => {
      if (animatingRef.current) return
      const step = getStepPx()
      if (step > 0) applyOffset(indexRef.current * step)
    }
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(row)
    if (row.firstElementChild) observer.observe(row.firstElementChild)
    return () => observer.disconnect()
  }, [applyOffset, canSlide, cloneCount, getStepPx])

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    animatingRef.current = false
  }, [])

  const move = useCallback(direction => {
    if (!canSlide || animatingRef.current) return
    const step = getStepPx()
    if (step <= 0) return

    const startIndex = indexRef.current
    const targetIndex = startIndex + direction
    const startOffset = startIndex * step
    const delta = direction * step
    const startedAt = performance.now()
    animatingRef.current = true

    function tick(now) {
      const progress = Math.min((now - startedAt) / SLIDE_DURATION, 1)
      const eased = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2
      applyOffset(startOffset + delta * eased)

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick)
        return
      }

      rafRef.current = null
      let nextIndex = targetIndex
      if (nextIndex >= cloneCount + total) nextIndex -= total
      else if (nextIndex < cloneCount) nextIndex += total
      indexRef.current = nextIndex
      applyOffset(nextIndex * step)
      animatingRef.current = false
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [applyOffset, canSlide, cloneCount, getStepPx, total])

  const autoplay = canSlide && !hovered && !focused

  useEffect(() => {
    if (!autoplay) return
    const timer = window.setInterval(() => {
      if (!document.hidden) move(1)
    }, SLIDE_INTERVAL)
    return () => window.clearInterval(timer)
  }, [autoplay, move])

  const handlePointerDown = event => {
    if (event.pointerType === 'mouse' || !canSlide) return
    dragStartX.current = event.clientX
  }

  const handlePointerUp = event => {
    if (dragStartX.current === null) return
    const delta = event.clientX - dragStartX.current
    dragStartX.current = null
    if (Math.abs(delta) > 40) move(delta < 0 ? 1 : -1)
  }

  return <div className="product-rail brand-rail" role="region" aria-label="Brands" aria-roledescription="carousel"
    onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}
    onPointerCancel={() => { setHovered(false); dragStartX.current = null }}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
    <button type="button" className="rail-prev" disabled={!canSlide} aria-label="Previous brands" onClick={() => move(-1)}><ChevronLeft size={18} /></button>
    <div className="brand-viewport" onPointerDown={handlePointerDown} onPointerUp={handlePointerUp}>
      <div ref={track} className="product-track brand-loop-track">
        {slides}
      </div>
    </div>
    <button type="button" className="rail-next" disabled={!canSlide} aria-label="Next brands" onClick={() => move(1)}><ChevronRight size={18} /></button>
  </div>
}

function ScrollRail({ count, children }) {
  const track = useRef(null)
  const [overflow, setOverflow] = useState(false)
  const visible = useInView(track, { amount: 0.25 })
  const reducedMotion = useReducedMotion()
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const autoplay = overflow && visible && !reducedMotion && !hovered && !focused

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

  return <div className="product-rail" role="region" aria-label="Spare parts" aria-roledescription="carousel">
    {overflow && <button type="button" className="rail-prev" aria-label="Previous products" onClick={() => step(-1)}><ChevronLeft size={18} /></button>}
    <div ref={track} className="product-track motion-safe:scroll-smooth"
      onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}
      onPointerCancel={() => setHovered(false)}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
      {children}
    </div>
    {overflow && <button type="button" className="rail-next" aria-label="Next products" onClick={() => step(1)}><ChevronRight size={18} /></button>}
  </div>
}
