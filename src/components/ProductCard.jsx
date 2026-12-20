import { useEffect, useRef, useState } from 'react'
import { Check, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { imageUrl } from '../data/products'

export default function ProductCard({ product, onAdd }) {
  const [added, setAdded] = useState(false)
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])

  async function addToCart(event) {
    if (!(await onAdd(product, event.currentTarget))) return
    setAdded(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 1300)
  }

  const available = product.quantity > 0
  const category = product.partCategory !== product.name ? product.partCategory : null
  const path = '/products/' + product.id

  const media = (
    <>
      <img src={imageUrl(product.image, 720)} alt="" loading="lazy"
        onError={event => {
          if (!event.currentTarget.src.endsWith('/part-placeholder.svg')) event.currentTarget.src = '/part-placeholder.svg'
        }}
        className={`store-card-image ${available ? '' : 'grayscale-[40%]'}`} />
      {product.tag && <span className="absolute left-3 top-3 rounded-md bg-paper px-2.5 py-1.5 text-caption font-bold uppercase tracking-widest text-earth-800 shadow-sm">{product.tag}</span>}
    </>
  )

  return <article aria-disabled={!available || undefined} className={`flex min-w-0 snap-start flex-col overflow-hidden rounded-2xl border border-earth-200 bg-paper shadow-sm ${available ? 'store-card group' : 'cursor-not-allowed opacity-65 select-none'}`}>
    {available ? (
      <Link to={path} aria-label={'View ' + product.name}
        className="store-card-media relative block aspect-[17/11] bg-white focus-visible:outline-offset-[-4px]">
        {media}
      </Link>
    ) : (
      <div className="store-card-media relative block aspect-[17/11] bg-white">
        {media}
      </div>
    )}
    <div className="flex flex-1 flex-col p-4 xl:p-[18px]">
      <p className="text-caption font-bold uppercase tracking-widest text-olive-700">
        {product.brand}
        {product.brand && product.appliance && <span className="mx-2 text-earth-400">/</span>}
        {product.appliance}
      </p>
      {available ? (
        <Link to={path} className="mt-2 min-h-12 text-lg font-semibold leading-6 text-earth-900 hover:text-olive-700">{product.name}</Link>
      ) : (
        <span className="mt-2 min-h-12 text-lg font-semibold leading-6 text-earth-500">{product.name}</span>
      )}
      {product.model && <p className="mt-1 text-caption text-earth-500">MODEL {product.model}</p>}
      <div className="mt-auto flex items-end justify-between gap-2 pt-4">
        <div>
          <p className="mb-1 text-caption text-earth-500">Retail price</p>
          <div className="flex flex-wrap items-baseline gap-x-2">
            <strong className="text-lg text-earth-900">&#8377;{product.price.toLocaleString('en-IN')}</strong>
            {product.oldPrice > product.price && <del className="text-caption text-earth-500">&#8377;{product.oldPrice.toLocaleString('en-IN')}</del>}
          </div>
        </div>
        <button disabled={!available} onClick={addToCart} aria-label={'Add ' + product.name + ' to cart'}
          className="grid size-11 shrink-0 place-items-center rounded-xl bg-olive-600 text-white enabled:hover:bg-olive-700 active:scale-95 disabled:opacity-45">
          {added ? <Check size={20} /> : <Plus size={20} />}
        </button>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 border-t border-earth-200 pt-3 text-caption font-medium">
        <span className="flex shrink-0 items-center gap-2 text-earth-700">
          <span className={available ? 'size-2 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20' : 'size-2 rounded-full bg-rose-500 ring-2 ring-rose-500/20'} />
          {available ? 'In stock' : 'Out of stock'}
        </span>
        <span className="text-right text-earth-600">{category || (product.sku && 'SKU ' + product.sku)}</span>
      </div>
    </div>
  </article>
}
