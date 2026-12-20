import { mobileDigits } from '../lib/indianMobile'
import useFormValidation from './useFormValidation'
import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  CreditCard,
  Loader2,
  LockKeyhole,
  MapPin,
  Minus,
  PackageCheck,
  Pencil,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  UserRound,
} from 'lucide-react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { imageUrl } from '../data/products'
import useCatalog from '../data/useCatalog'
import { storeApiRequest } from '../lib/api'
import AccountLayout from './AccountLayout'
import SectionHeading from './SectionHeading'
import { OrdersShowcase } from './StoreOrderPage'

function Breadcrumbs({ items }) {
  return <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 text-meta text-earth-500">
    <Link to="/" className="transition hover:text-olive-600">Home</Link>
    {items.map((item) => <span key={item.label} className="contents"><ChevronRight size={13} className="text-earth-300" />{item.to ? <Link to={item.to} className="transition hover:text-olive-600">{item.label}</Link> : <span className="font-medium text-earth-800">{item.label}</span>}</span>)}
  </nav>
}

export function ProductPage({ onAdd, onBuyNow }) {
  const { products, loading, error } = useCatalog()
  const { productId } = useParams()
  const product = products.find((item) => item.id === productId)

  if (loading) return <p role="status" className="p-12 text-center">Loading spare part?</p>
  if (error) return <p role="alert" className="p-12 text-center">{error}</p>
  if (!product) return <NotFoundPage />

  const relatedProducts = products.filter((item) => item.id !== product.id && (item.brand === product.brand || item.appliance === product.appliance)).slice(0, 4)

  return <ProductDetailContent key={product.id} product={product} relatedProducts={relatedProducts} onAdd={onAdd} onBuyNow={onBuyNow} />
}

function ProductDetailContent({ product, relatedProducts, onAdd, onBuyNow }) {
  const [quantity, setQuantity] = useState(1)
  const [quote, setQuote] = useState(null)
  const [calculating, setCalculating] = useState(false)
  const [quoteError, setQuoteError] = useState('')
  const requestIdRef = useRef(0)

  const unitPrice = quote ? Number(quote.unit_price) : product.price
  const availableStock = quote ? Number(quote.available_quantity) : product.quantity
  const inStock = quote ? Boolean(quote.in_stock) : availableStock > 0
  const displayQuantity = quote ? Number(quote.quantity) : (availableStock > 0 ? Math.min(quantity, availableStock) : 1)
  const totalPrice = quote ? Number(quote.total_price) : unitPrice * displayQuantity
  const liveProduct = { ...product, price: unitPrice, quantity: availableStock }

  async function changeQuantity(delta) {
    const requested = Math.max(1, displayQuantity + delta)
    if (requested === displayQuantity && delta < 0) return

    const reqId = ++requestIdRef.current
    setCalculating(true)
    setQuoteError('')
    try {
      const data = await storeApiRequest(
        `/api/v1/store/catalog/${encodeURIComponent(product.id)}/quote?quantity=${requested}`,
        { cache: 'no-store' },
      )
      if (reqId !== requestIdRef.current) return
      setQuote(data)
      setQuantity(Number(data.quantity))
    } catch (failure) {
      if (reqId !== requestIdRef.current) return
      setQuoteError(failure?.message || 'Unable to update price right now. Please try again.')
    } finally {
      if (reqId === requestIdRef.current) setCalculating(false)
    }
  }

  function addProduct(event) {
    onAdd(liveProduct, event.currentTarget, displayQuantity)
  }

  return <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
    <section className="bg-paper px-5 pb-12 pt-8 sm:px-8 sm:pb-16 lg:px-12 lg:pt-10">
      <div className="mx-auto max-w-[1240px]">
        <Breadcrumbs items={[{ label: 'Products', to: '/#products' }, { label: product.brand, to: '/#categories' }, { label: product.name }]} />
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-14">
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45 }} className="store-card relative overflow-hidden rounded-[24px] border border-earth-200 bg-white shadow-[0_22px_60px_-35px_rgba(var(--store-ink-rgb),0.35)] lg:sticky lg:top-28">
            <div className="store-card-media product-detail-media"><img src={imageUrl(product.image, 1100)} alt={product.name} className="store-card-image" /></div>
            {product.tag && <span className="absolute left-4 top-4 rounded-lg bg-paper/90 px-3 py-2 text-caption font-bold tracking-wider text-earth-700 shadow backdrop-blur">{product.tag}</span>}
          </motion.div>
          <div className="flex flex-col justify-center">
            <p className="text-caption font-bold tracking-[0.17em] text-olive-600">{product.brand.toUpperCase()} · {product.appliance.toUpperCase()}</p>
            <h1 className="mt-3 text-[30px] font-semibold leading-tight tracking-[-0.04em] text-earth-900 sm:text-[40px]">{product.name}</h1>
            <p className="mt-3 text-xs text-earth-500">Model number <span className="font-semibold text-earth-700">{product.model}</span></p>
            <div className="mt-6 flex flex-wrap items-center gap-3" aria-live="polite">
              <span className={`text-[32px] font-bold tracking-tight text-earth-900 transition-opacity ${calculating ? 'opacity-60' : ''}`}>₹{totalPrice.toLocaleString('en-IN')}</span>
              {displayQuantity > 1 && inStock && (
                <span className="text-xs font-medium text-earth-500">₹{unitPrice.toLocaleString('en-IN')} × {displayQuantity}</span>
              )}
              {calculating && (
                <Loader2 size={18} className="animate-spin text-olive-600" aria-label="Updating price" />
              )}
              {!calculating && product.oldPrice > unitPrice && displayQuantity === 1 && <><span className="text-base text-earth-400 line-through">₹{product.oldPrice.toLocaleString('en-IN')}</span><span className="rounded-md bg-emerald-50 px-2 py-1 text-caption font-bold text-emerald-700">{Math.round((1 - unitPrice / product.oldPrice) * 100)}% OFF</span></>}
            </div>
            <p className="mt-1 text-caption text-earth-500">Inclusive of all taxes</p>
            <div className="mt-6 flex items-center gap-2 text-xs font-medium text-earth-700">
              <span>{inStock ? 'In stock · Ready to ship' : 'Out of stock'}</span>
              {quote?.clamped && inStock && (
                <span className="text-caption text-amber-700">Only {availableStock} available</span>
              )}
            </div>
            {quoteError && <p role="alert" className="mt-2 text-caption text-rose-600">{quoteError}</p>}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="flex h-12 items-center rounded-xl border border-earth-200 bg-paper">
                <button type="button" disabled={displayQuantity <= 1 || calculating} onClick={() => changeQuantity(-1)} aria-label="Decrease quantity" className="grid h-11 w-11 place-items-center text-earth-500 transition hover:text-olive-600 disabled:opacity-40"><Minus size={15} /></button>
                <span className="grid w-9 place-items-center text-sm font-semibold">
                  {calculating ? <Loader2 size={15} className="animate-spin text-olive-600" aria-label="Loading quantity" /> : displayQuantity}
                </span>
                <button type="button" disabled={calculating} onClick={() => changeQuantity(1)} aria-label="Increase quantity" className="grid h-11 w-11 place-items-center text-earth-500 transition hover:text-olive-600 disabled:opacity-40"><Plus size={15} /></button>
              </div>
              <button disabled={!inStock || calculating} onClick={addProduct} className="group flex h-12 min-w-[190px] flex-1 items-center justify-center gap-2 rounded-xl bg-olive-600 px-5 text-sm font-semibold text-white shadow-[0_10px_28px_-12px_rgba(var(--store-olive-rgb),0.75)] transition hover:-translate-y-0.5 hover:bg-olive-700 hover:shadow-lg active:scale-[0.99]"><ShoppingBag size={17} /> Add to cart <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></button>
            </div>
            <button disabled={!inStock || calculating} onClick={(event) => onBuyNow(liveProduct, event.currentTarget, displayQuantity)} className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-earth-200 bg-paper text-sm font-semibold text-earth-800 shadow-sm transition hover:-translate-y-0.5 hover:border-earth-300 hover:bg-earth-50 hover:shadow-md active:scale-[0.99]"><CreditCard size={17} className="text-olive-600" /> Buy now </button>
            <div className="mt-7 grid grid-cols-2 gap-3 border-y border-earth-100 py-5">
              <div className="flex items-center gap-2.5 text-meta text-earth-600"><ShieldCheck size={17} className="text-olive-600" /> Quality checked</div>
              <div className="flex items-center gap-2.5 text-meta text-earth-600"><Truck size={17} className="text-olive-600" /> Pan-India delivery</div>
              <div className="flex items-center gap-2.5 text-meta text-earth-600"><PackageCheck size={17} className="text-olive-600" /> Securely packed</div>
              <div className="flex items-center gap-2.5 text-meta text-earth-600"><CreditCard size={17} className="text-olive-600" /> Secure checkout</div>
            </div>
            <div className="mt-5 rounded-xl bg-earth-50 p-4"><p className="text-xs font-semibold text-earth-800">Part details</p><div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-meta"><span className="text-earth-500">Brand</span><span className="text-right font-medium text-earth-700">{product.brand}</span><span className="text-earth-500">Appliance</span><span className="text-right font-medium text-earth-700">{product.appliance}</span><span className="text-earth-500">Part type</span><span className="text-right font-medium text-earth-700">{product.partCategory}</span><span className="text-earth-500">Model</span><span className="text-right font-medium text-earth-700">{product.model}</span></div></div>
          </div>
        </div>
      </div>
    </section>
    {relatedProducts.length > 0 && <section className="bg-ivory px-5 py-14 sm:px-8 lg:px-12"><div className="mx-auto max-w-[1240px]"><SectionHeading eyebrow="MORE TO EXPLORE" title="You might also need." /><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">{relatedProducts.map((item, index) => <RelatedProduct key={item.id} product={item} index={index} />)}</div></div></section>}
  </motion.div>
}

function RelatedProduct({ product, index }) {
  const available = product.quantity > 0
  const content = (
    <>
      <div className="store-card-media related-product-media relative">
        <img src={imageUrl(product.image, 440)} alt={product.name} loading="lazy" className={`store-card-image ${available ? '' : 'grayscale-[40%]'}`} />
        {!available && <span className="absolute left-3 top-3 rounded-md bg-paper px-2 py-1 text-caption font-bold uppercase tracking-widest text-earth-800 shadow-sm">OUT OF STOCK</span>}
      </div>
      <div className="p-4">
        <p className="text-caption font-bold tracking-wider text-olive-600">{product.brand.toUpperCase()} · {product.appliance.toUpperCase()}</p>
        <h3 className={`mt-2 min-h-10 text-xs font-semibold leading-5 ${available ? 'text-earth-800' : 'text-earth-500'}`}>{product.name}</h3>
        <p className="mt-2 text-sm font-bold text-earth-900">₹{product.price.toLocaleString('en-IN')}</p>
      </div>
    </>
  )
  return <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.06 }} aria-disabled={!available || undefined} className={`overflow-hidden rounded-2xl border border-earth-200 bg-paper shadow-sm ${available ? 'store-card transition-shadow hover:shadow-xl' : 'cursor-not-allowed opacity-65 select-none'}`}>
    {available ? <Link to={`/products/${product.id}`} className="block">{content}</Link> : <div className="block">{content}</div>}
  </motion.div>
}

const fields = [
  { name: 'fullName', label: 'Full name', placeholder: 'Your name', autoComplete: 'name' },
  { name: 'email', label: 'Email address', placeholder: 'you@example.com', type: 'email', autoComplete: 'email' },
  { name: 'phone', label: 'Phone number', placeholder: '10-digit Indian mobile number', type: 'tel', autoComplete: 'tel' },
  { name: 'state', label: 'State', placeholder: 'Your state', autoComplete: 'address-level1' },
  { name: 'city', label: 'City', placeholder: 'Your city', autoComplete: 'address-level2' },
  { name: 'pincode', label: 'PIN code', placeholder: '6-digit PIN code', autoComplete: 'postal-code' },
  { name: 'address', label: 'Street address', placeholder: 'House number, street, area', autoComplete: 'street-address', wide: true },
]

function readCheckoutDraft() {
  try {
    const saved = JSON.parse(sessionStorage.getItem('ms-checkout-draft') || 'null')
    return saved && typeof saved === 'object' ? saved : null
  } catch {
    return null
  }
}

export function CheckoutPage({ items, subtotal, customer, signedIn, authReady, onPlaceOrder, saving, notify }) {
  const navigate = useNavigate()
  const [draft] = useState(readCheckoutDraft)
  const [values, setValues] = useState(() => {
    const base = { ...customer, phone: mobileDigits(customer?.phone) }
    if (!draft?.values) return base
    const merged = { ...base }
    for (const [key, value] of Object.entries(draft.values)) {
      if (value) merged[key] = value
    }
    return merged
  })
  const [paymentMethod, setPaymentMethod] = useState(() => draft?.paymentMethod || 'Online payment')
  const validation = useFormValidation()

  async function submit(event) {
    event.preventDefault()
    if (!items.length) {
      notify({ type: 'error', title: 'Your cart is empty', message: 'Add a product before proceeding to checkout.' })
      return
    }
    if (authReady && !signedIn) {
      sessionStorage.setItem('ms-checkout-draft', JSON.stringify({ values, paymentMethod }))
      await onPlaceOrder({ paymentMethod })
      return
    }
    const form = event.currentTarget
    if (!validation.validate(form)) return

    const customerPayload = {
      customer_type: customer?.customer_type === 'b2b' ? 'b2b' : 'b2c',
      name: values.fullName,
      phone: values.phone.replace(/[\s()-]/g, ''),
      email: values.email || null,
      business_name: customer?.customer_type === 'b2b' ? (customer?.business_name ?? null) : null,
      gst_number: customer?.customer_type === 'b2b' ? (customer?.gst_number ?? null) : null,
      address_line1: values.address,
      city: values.city,
      state: values.state,
      pincode: values.pincode,
    }

    try {
      await onPlaceOrder({ customer: customerPayload, paymentMethod })
    } catch (failure) {
      if (validation.server(form, failure)) return
      notify({ type: 'error', title: 'Unable to place order', message: Object.values(failure.errors ?? {}).flat()[0] || failure.message })
    }
  }

  if (!items.length) return <main className="grid min-h-[60vh] place-items-center bg-ivory px-5 py-16">
    <div className="max-w-md text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-paper text-olive-600 shadow-lg"><ShoppingBag size={27} /></span><h1 className="mt-5 text-2xl font-semibold tracking-tight text-earth-900">Your cart is empty.</h1><p className="mt-2 text-sm leading-6 text-earth-500">Add something you need, and we&apos;ll bring you right back here.</p><Link to="/#products" className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-olive-600 px-5 text-sm font-semibold text-white transition hover:bg-olive-700">Explore products <ArrowRight size={15} /></Link></div>
  </main>

  return <motion.main initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="min-h-[75vh] bg-ivory px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
    <div className="mx-auto max-w-[1160px]">
      <Breadcrumbs items={[{ label: 'Your bag', to: '/#products' }, { label: 'Checkout' }]} />
      <h1 className="text-[30px] font-semibold tracking-[-0.04em] text-earth-900 sm:text-[38px]">Checkout</h1>
      <p className="mt-2 text-sm text-earth-500">A few details and your order is on its way.</p>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(330px,36%)] lg:gap-8">
        <form {...validation.formProps} onSubmit={submit} className="rounded-2xl border border-earth-200/80 bg-paper p-5 shadow-sm sm:p-7">
          <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-olive-50 text-olive-600"><Truck size={18} /></span><div><h2 className="text-sm font-semibold text-earth-900">Delivery &amp; Customer Information</h2></div></div>

          <div className="mt-5 grid gap-x-4 gap-y-4 sm:grid-cols-2">
            {fields.map(({ name, label, placeholder, type = 'text', autoComplete, wide }) => <label key={name} className={`block ${wide ? 'sm:col-span-2' : ''}`}><span className="mb-1.5 block text-meta font-medium text-earth-700">{label}<span className="ml-0.5 text-rose-500">*</span></span><input {...validation.field(name)} required type={type} inputMode={name === 'pincode' || name === 'phone' ? 'numeric' : undefined} autoComplete={autoComplete} value={values[name] ?? ''} onChange={event => setValues(current => ({ ...current, [name]: event.target.value }))} placeholder={placeholder} className="h-11 w-full rounded-xl border border-earth-200 px-3.5 text-sm text-earth-800 outline-none focus:ring-2 focus:ring-olive-100" />{validation.error(name)}</label>)}
          </div>
          <fieldset className="mt-7">
            <legend className="text-xs font-semibold text-earth-800">Payment preference</legend>
            <div className="mt-3 grid gap-3">
              {[{ label: 'Cash on delivery', description: 'Pay when your order arrives.' }, { label: 'Online payment', description: 'Pay securely through our payment provider using an available payment method.' }].map(({ label, description }) => <label key={label} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${paymentMethod === label ? 'border-olive-300 bg-olive-50/60 ring-1 ring-olive-100' : 'border-earth-200 hover:border-earth-300'}`}><input type="radio" name="paymentMethod" value={label} checked={paymentMethod === label} onChange={() => setPaymentMethod(label)} className="mt-0.5 accent-olive-600" /><span><span className="block text-meta font-semibold text-earth-800">{label}</span><span className="mt-1 block text-caption leading-4 text-earth-500">{description}</span></span></label>)}
            </div>
          </fieldset>
          <div className="mt-7 rounded-xl border border-olive-100 bg-olive-50/60 p-4"><p className="flex items-center gap-2 text-xs font-semibold text-earth-800"><LockKeyhole size={15} className="text-olive-600" /> Secure checkout</p><p className="mt-1.5 text-meta leading-5 text-earth-500">Your order and payment will be saved to your signed-in account.</p></div>
          <div className="mt-6 flex justify-center">
            <button type="submit" disabled={saving} aria-busy={saving} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-olive-600 text-sm font-semibold text-white shadow-md shadow-olive-600/15 transition hover:bg-olive-700 active:scale-[0.99] sm:w-auto sm:px-8">{saving ? 'Placing order...' : paymentMethod === 'Cash on delivery' ? <><Check size={16} /> Place order</> : <><LockKeyhole size={16} /> Continue to payment</>}</button>
          </div>
        </form>
        <aside className="rounded-2xl border border-earth-200/80 bg-paper p-5 shadow-sm sm:p-6 lg:sticky lg:top-28">
          <h2 className="text-sm font-semibold text-earth-900">Order summary <span className="ml-1 text-meta font-normal text-earth-400">({items.reduce((total, item) => total + item.quantity, 0)} items)</span></h2>
          <div className="mt-4 max-h-[min(45dvh,340px)] space-y-4 overflow-y-auto py-2 pr-2">{items.map(({ product, quantity }) => <div key={product.id} className="flex gap-3"><div className="relative"><img src={imageUrl(product.image, 180)} alt="" className="h-[66px] w-[66px] rounded-xl bg-earth-100 object-cover" /><span className="absolute right-0 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-earth-700 px-1 text-caption font-semibold text-white">{quantity}</span></div><div className="min-w-0 flex-1"><p className="text-caption font-bold tracking-wide text-olive-600">{product.brand.toUpperCase()} · {product.appliance.toUpperCase()}</p><p className="mt-1 line-clamp-2 text-meta font-semibold leading-4 text-earth-800">{product.name}</p><p className="mt-1 text-caption text-earth-500">₹{product.price.toLocaleString('en-IN')} each</p></div><p className="shrink-0 text-xs font-semibold text-earth-800">₹{(product.price * quantity).toLocaleString('en-IN')}</p></div>)}</div>
          <div className="mt-5 space-y-3 border-t border-earth-100 pt-4 text-xs"><div className="flex justify-between text-earth-500"><span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div><div className="flex justify-between text-earth-500"><span>Delivery</span><span className="font-medium text-emerald-600">FREE</span></div><div className="flex justify-between border-t border-earth-100 pt-3 text-sm font-bold text-earth-900"><span>Total</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div></div>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-caption text-earth-400"><ShieldCheck size={13} /> Secure checkout</p>
        </aside>
      </div>
      <button onClick={() => navigate(-1)} className="mt-6 inline-flex items-center gap-2 text-xs font-medium text-earth-500 transition hover:text-olive-700"><ArrowLeft size={14} /> Back</button>
    </div>
  </motion.main>
}

export function NotFoundPage() {
  return <main className="grid min-h-[70vh] place-items-center overflow-hidden bg-ivory px-5 py-16">
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative max-w-lg text-center">
      <span className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-olive-200/40 blur-[80px]" />
      <p className="relative text-[100px] font-bold leading-none tracking-[-0.09em] text-olive-600 sm:text-[140px]">404</p>
      <p className="mt-4 text-caption font-bold tracking-[0.2em] text-earth-400">WRONG TURN, RIGHT STORE</p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-earth-900 sm:text-3xl">This page isn&apos;t on the shelf.</h1>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-earth-500">The link may be out of date, or the page may have moved. Let&apos;s get you back to the parts you need.</p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row"><Link to="/" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-olive-600 px-5 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:bg-olive-700 hover:shadow-lg">Back to home <ArrowRight size={15} /></Link><Link to="/#products" className="inline-flex h-11 items-center justify-center rounded-xl border border-earth-200 bg-paper px-5 text-xs font-semibold text-earth-700 transition hover:border-olive-200 hover:text-olive-700">Browse products</Link></div>
    </motion.div>
  </main>
}

const TAB_FROM_QUERY = {
  current: 'Current order',
  orders: 'Order history',
  cart: 'My cart',
  profile: 'My profile',
}

function ProfileCard({ customer, onUpdateProfile }) {
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const validation = useFormValidation()
  const [values, setValues] = useState({})

  function startEdit() {
    validation.reset()
    setFormError('')
    setValues({
      name: customer?.fullName || customer?.name || '',
      email: customer?.email || '',
      phone: mobileDigits(customer?.phone),
      state: customer?.state || '',
      city: customer?.city || '',
      pincode: customer?.pincode || '',
      address_line1: customer?.address || customer?.address_line1 || '',
      business_name: customer?.business_name || '',
      gst_number: customer?.gst_number || '',
    })
    setEditing(true)
  }

  function cancelEdit() {
    validation.reset()
    setFormError('')
    setEditing(false)
  }

  async function saveProfile(event) {
    event.preventDefault()
    setFormError('')
    const form = event.currentTarget
    if (!validation.validate(form)) return
    setSaving(true)
    try {
      await onUpdateProfile?.({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        state: values.state.trim() || null,
        city: values.city.trim() || null,
        pincode: values.pincode.trim() || null,
        address_line1: values.address_line1.trim() || null,
        ...(customer?.customer_type === 'b2b' ? {
          business_name: values.business_name.trim(),
          gst_number: values.gst_number.trim() || null,
        } : {}),
      })
      setEditing(false)
    } catch (failure) {
      if (validation.server(form, failure)) return
      setFormError(Object.values(failure.errors ?? {}).flat()[0] || failure.message || 'Could not update profile.')
    } finally {
      setSaving(false)
    }
  }

  const formattedAddress = [
    customer?.address || customer?.address_line1,
    customer?.city,
    [customer?.state, customer?.pincode].filter(Boolean).join(' '),
  ].filter(Boolean).join(', ')

  return (
    <div className="rounded-2xl border border-earth-200/80 bg-paper p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-earth-100 pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-olive-50 text-olive-600">
            {customer?.customer_type === 'b2b' ? <Building2 size={19} /> : <UserRound size={19} />}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-earth-900">{customer?.fullName || customer?.name || 'Customer profile'}</h2>
            <p className="mt-1 truncate text-caption text-earth-500">{customer?.email || customer?.phone}</p>
          </div>
        </div>

        {!editing && (
          <button
            type="button"
            onClick={startEdit}
            aria-label="Edit profile"
            title="Edit profile"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-earth-200 bg-paper text-earth-600 transition hover:border-olive-300 hover:bg-olive-50 hover:text-olive-700"
          >
            <Pencil size={16} />
          </button>
        )}
      </div>

      {editing ? (
        <form {...validation.formProps} onSubmit={saveProfile} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-meta font-medium text-earth-700">Full name <span className="text-rose-500">*</span></span>
              <input {...validation.field('name')} required value={values.name} onChange={e => setValues(curr => ({ ...curr, name: e.target.value }))} className="h-11 w-full rounded-xl border border-earth-200 bg-paper px-3.5 text-sm outline-none focus:border-olive-500 focus:ring-2 focus:ring-olive-100" />
              {validation.error('name')}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-meta font-medium text-earth-700">Email address <span className="text-rose-500">*</span></span>
              <input {...validation.field('email')} required type="email" value={values.email} onChange={e => setValues(curr => ({ ...curr, email: e.target.value }))} className="h-11 w-full rounded-xl border border-earth-200 bg-paper px-3.5 text-sm outline-none focus:border-olive-500 focus:ring-2 focus:ring-olive-100" />
              {validation.error('email')}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-meta font-medium text-earth-700">Mobile phone <span className="text-rose-500">*</span></span>
              <input {...validation.field('phone')} required type="tel" inputMode="numeric" value={values.phone} onChange={e => setValues(curr => ({ ...curr, phone: e.target.value }))} className="h-11 w-full rounded-xl border border-earth-200 bg-paper px-3.5 text-sm outline-none focus:border-olive-500 focus:ring-2 focus:ring-olive-100" />
              {validation.error('phone')}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-meta font-medium text-earth-700">State</span>
              <input {...validation.field('state')} value={values.state} onChange={e => setValues(curr => ({ ...curr, state: e.target.value }))} placeholder="Your state" className="h-11 w-full rounded-xl border border-earth-200 bg-paper px-3.5 text-sm outline-none focus:border-olive-500 focus:ring-2 focus:ring-olive-100" />
              {validation.error('state')}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-meta font-medium text-earth-700">City</span>
              <input {...validation.field('city')} value={values.city} onChange={e => setValues(curr => ({ ...curr, city: e.target.value }))} placeholder="Your city" className="h-11 w-full rounded-xl border border-earth-200 bg-paper px-3.5 text-sm outline-none focus:border-olive-500 focus:ring-2 focus:ring-olive-100" />
              {validation.error('city')}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-meta font-medium text-earth-700">PIN code</span>
              <input {...validation.field('pincode')} inputMode="numeric" value={values.pincode} onChange={e => setValues(curr => ({ ...curr, pincode: e.target.value }))} placeholder="6-digit PIN code" className="h-11 w-full rounded-xl border border-earth-200 bg-paper px-3.5 text-sm outline-none focus:border-olive-500 focus:ring-2 focus:ring-olive-100" />
              {validation.error('pincode')}
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-meta font-medium text-earth-700">Street address</span>
              <input {...validation.field('address_line1')} value={values.address_line1} onChange={e => setValues(curr => ({ ...curr, address_line1: e.target.value }))} placeholder="House number, street, area" className="h-11 w-full rounded-xl border border-earth-200 bg-paper px-3.5 text-sm outline-none focus:border-olive-500 focus:ring-2 focus:ring-olive-100" />
              {validation.error('address_line1')}
            </label>
            {customer?.customer_type === 'b2b' && (
              <>
                <label className="block">
                  <span className="mb-1.5 block text-meta font-medium text-earth-700">Firm / Business Name <span className="text-rose-500">*</span></span>
                  <input {...validation.field('business_name')} required value={values.business_name} onChange={e => setValues(curr => ({ ...curr, business_name: e.target.value }))} className="h-11 w-full rounded-xl border border-earth-200 bg-paper px-3.5 text-sm outline-none focus:border-olive-500 focus:ring-2 focus:ring-olive-100" />
                  {validation.error('business_name')}
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-meta font-medium text-earth-700">GSTIN / Tax ID</span>
                  <input {...validation.field('gst_number')} value={values.gst_number} onChange={e => setValues(curr => ({ ...curr, gst_number: e.target.value.toUpperCase() }))} className="h-11 w-full rounded-xl border border-earth-200 bg-paper px-3.5 text-sm uppercase outline-none focus:border-olive-500 focus:ring-2 focus:ring-olive-100" />
                  {validation.error('gst_number')}
                </label>
              </>
            )}
          </div>

          {formError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-meta text-rose-700">{formError}</p>}

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button type="submit" disabled={saving} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-olive-600 px-5 text-xs font-semibold text-white transition hover:bg-olive-700 disabled:opacity-50">
              {saving ? <><Loader2 size={14} className="animate-spin" /> Saving…</> : <><Check size={14} /> Save changes</>}
            </button>
            <button type="button" disabled={saving} onClick={cancelEdit} className="inline-flex h-11 items-center justify-center rounded-xl border border-earth-200 bg-paper px-5 text-xs font-semibold text-earth-700 transition hover:bg-earth-50 disabled:opacity-50">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-caption text-earth-400">Mobile Phone</p>
            <p className="mt-1 text-xs font-medium text-earth-700">{customer?.phone || 'Not added yet'}</p>
          </div>
          {customer?.customer_type === 'b2b' && (
            <>
              <div>
                <p className="text-caption text-earth-400">Firm / Business Name</p>
                <p className="mt-1 text-xs font-semibold text-olive-700">{customer?.business_name || '—'}</p>
              </div>
              <div>
                <p className="text-caption text-earth-400">GSTIN / Tax ID</p>
                <p className="mt-1 text-xs font-mono font-medium text-earth-700">{customer?.gst_number || 'Not registered'}</p>
              </div>
            </>
          )}
          <div>
            <p className="text-caption text-earth-400">Delivery Address</p>
            <p className="mt-1 text-xs font-medium leading-5 text-earth-700">{formattedAddress || 'Add your delivery details at checkout'}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export function AccountPage({ cart, orders, customer, signedIn, onSignOut, onSignIn, onCreateAccount, onUpdateProfile, onQuantity, onRemove }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = TAB_FROM_QUERY[searchParams.get('tab')] ?? 'My profile'
  const setActiveTab = (label) => {
    const entry = Object.entries(TAB_FROM_QUERY).find(([, value]) => value === label)
    setSearchParams(entry ? { tab: entry[0] } : {})
  }
  const [authMode, setAuthMode] = useState(customer ? 'signin' : 'create')
  const [authValues, setAuthValues] = useState(() => {
    const draftValues = readCheckoutDraft()?.values ?? {}
    return {
      fullName: draftValues.fullName ?? '',
      password: '',
      password_confirmation: '',
      phone: draftValues.phone ?? '',
      email: draftValues.email ?? '',
      address: draftValues.address ?? '',
      city: draftValues.city ?? '',
      state: draftValues.state ?? '',
      pincode: draftValues.pincode ?? '',
    }
  })
  const validation = useFormValidation()
  const [authError, setAuthError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function submitAccount(event) {
    event.preventDefault()
    setAuthError('')
    const form = event.currentTarget
    if (!validation.validate(form)) return
    setSubmitting(true)
    try {
      const credentials = { email: authValues.email.trim(), password: authValues.password }
      if (authMode === 'create') {
        await onCreateAccount({
          ...credentials, password_confirmation: authValues.password_confirmation,
          name: authValues.fullName.trim(), phone: authValues.phone.trim(),
          customer_type: 'b2c',
          business_name: null,
          gst_number: null,
          address_line1: authValues.address.trim() || null,
          city: authValues.city.trim() || null, state: authValues.state.trim() || null,
          pincode: authValues.pincode.trim() || null,
        })
      } else {
        await onSignIn(credentials)
      }
    } catch (error) {
      if (validation.server(form, error)) return
      if (error.status === 401) {
        validation.server(form, { errors: { password: ['Email or password is incorrect.'] } })
        return
      }
      setAuthError(Object.values(error.errors || {}).flat()[0] || error.message || 'Unable to sign in. Please try again.')
    } finally { setSubmitting(false) }
  }

  if (!signedIn) return <motion.main initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid min-h-[65vh] place-items-center bg-ivory px-5 py-10 sm:px-8">
    <section className="w-full max-w-[500px] rounded-[24px] border border-earth-200/80 bg-paper p-6 shadow-[0_22px_65px_-30px_rgba(var(--store-ink-rgb),0.3)] sm:p-8">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-olive-50 text-olive-600"><UserRound size={22} /></span>
      <p className="mt-5 text-caption font-bold tracking-[0.17em] text-olive-600">M.S. ENTERPRISES CUSTOMER PORTAL</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-earth-900">{authMode === 'create' ? 'Register Customer Account' : 'Customer Sign In'}</h1>
      <p className="mt-2 text-xs leading-5 text-earth-500">
        {authMode === 'create'
          ? 'Create your account to order genuine spare parts and track your orders.'
          : 'Sign in with your email and password to continue to checkout and view your orders.'}
      </p>

      <form {...validation.formProps} onSubmit={submitAccount} className="mt-5 space-y-3.5">
        <label className="block">
          <span className="mb-1 block text-meta font-medium text-earth-700">Email address</span>
          <input {...validation.field('email')} required type="email" autoComplete="username" value={authValues.email} onChange={e => setAuthValues(current => ({ ...current, email: e.target.value }))} className="h-11 w-full rounded-xl border border-earth-200 px-3.5 text-sm" />
          {validation.error('email')}
        </label>
        <label className="block">
          <span className="mb-1 block text-meta font-medium text-earth-700">Password</span>
          <input {...validation.field('password')} required type="password" minLength={authMode === 'create' ? 8 : undefined} autoComplete={authMode === 'create' ? 'new-password' : 'current-password'} value={authValues.password} onChange={e => setAuthValues(current => ({ ...current, password: e.target.value }))} className="h-11 w-full rounded-xl border border-earth-200 px-3.5 text-sm" />
          {validation.error('password')}
        </label>
        {authMode === 'create' && <>
          <label className="block">
            <span className="mb-1 block text-meta font-medium text-earth-700">Confirm password</span>
            <input {...validation.field('password_confirmation')} required type="password" minLength={8} autoComplete="new-password" value={authValues.password_confirmation} onChange={e => setAuthValues(current => ({ ...current, password_confirmation: e.target.value }))} className="h-11 w-full rounded-xl border border-earth-200 px-3.5 text-sm" />
            {validation.error('password_confirmation')}
          </label>
          <label className="block">
            <span className="mb-1 block text-meta font-medium text-earth-700">Mobile phone number</span>
            <input {...validation.field('phone')} required type="tel" autoComplete="tel" placeholder="10-digit Indian mobile number" value={authValues.phone} onChange={e => setAuthValues(current => ({ ...current, phone: e.target.value }))} className="h-11 w-full rounded-xl border border-earth-200 px-3.5 text-sm" />
            {validation.error('phone')}
          </label>
        </>}

        {authMode === 'create' && (
          <>
            <label className="block">
              <span className="mb-1 block text-meta font-medium text-earth-700">Full Name <span className="text-rose-500">*</span></span>
              <input {...validation.field('fullName')}
                required
                autoComplete="name"
                value={authValues.fullName}
                onChange={(e) => setAuthValues((curr) => ({ ...curr, fullName: e.target.value }))}
                placeholder="e.g. Rahul Sharma"
                className="h-11 w-full rounded-xl border border-earth-200 px-3.5 text-sm outline-none focus:border-olive-500 focus:ring-2 focus:ring-olive-100"
              />
              {validation.error('fullName')}
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="mb-1 block text-meta font-medium text-earth-700">City</span>
                <input {...validation.field('city')}
                  value={authValues.city}
                  onChange={(e) => setAuthValues((curr) => ({ ...curr, city: e.target.value }))}
                  placeholder="e.g. Noida"
                  className="h-10 w-full rounded-lg border border-earth-200 px-3 text-xs outline-none focus:border-olive-500"
                />
                {validation.error('city')}
              </label>
              <label className="block">
                <span className="mb-1 block text-meta font-medium text-earth-700">Pincode</span>
                <input {...validation.field('pincode')}
                  value={authValues.pincode}
                  onChange={(e) => setAuthValues((curr) => ({ ...curr, pincode: e.target.value }))}
                  placeholder="e.g. 201301"
                  className="h-10 w-full rounded-lg border border-earth-200 px-3 text-xs outline-none focus:border-olive-500"
                />
                {validation.error('pincode')}
              </label>
            </div>
          </>
        )}

        {authError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-meta text-rose-700">{authError}</p>}

        <div className="flex justify-center pt-1">
          <button
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-olive-600 px-8 text-sm font-semibold text-white transition hover:bg-olive-700 disabled:opacity-50 sm:w-auto"
          >
            {submitting ? 'Connecting…' : authMode === 'create' ? 'Register Customer Account' : 'Sign In'} <ArrowRight size={15} />
          </button>
        </div>
      </form>

      <button
        onClick={() => {
          validation.reset()
          setAuthMode((mode) => (mode === 'create' ? 'signin' : 'create'))
          setAuthError('')
        }}
        className="mt-4 w-full text-center text-meta font-medium text-olive-600 hover:text-olive-800"
      >
        {authMode === 'create' ? 'Already have an account? Sign in' : 'New customer? Create an account'}
      </button>
    </section>
  </motion.main>

  return (
    <AccountLayout
      active={activeTab}
      customer={customer}
      orders={orders}
      cartCount={cart.reduce((count, item) => count + item.quantity, 0)}
      onSelectTab={setActiveTab}
      onSignOut={onSignOut}
    >
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <section aria-label={activeTab} className="min-w-0 space-y-5">
          {activeTab === 'Current order' && (
            <OrdersShowcase orders={orders.filter((order) => order.status !== 'delivered')} subtitle="Track your active orders and payment status in one place." />
          )}
          {activeTab === 'Order history' && (
            <OrdersShowcase orders={orders} />
          )}
          {activeTab === 'My cart' && <div className="rounded-2xl border border-earth-200/80 bg-paper p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3"><div><h2 className="text-sm font-semibold text-earth-900">Your saved cart</h2><p className="mt-1 text-caption text-earth-500">Synced with your account across devices.</p></div><span className="shrink-0 text-xs font-semibold text-earth-600">{cart.reduce((count, item) => count + item.quantity, 0)} items</span></div>
            {cart.length ? <><div className="mt-4 divide-y divide-earth-100">{cart.map(({ product, quantity }) => <div key={product.id} className="flex flex-wrap items-center gap-3 py-4"><Link to={`/products/${product.id}`} className="shrink-0"><img src={imageUrl(product.image, 180)} alt="" className="h-[68px] w-[68px] rounded-xl bg-earth-100 object-cover" /></Link><div className="min-w-0 flex-1 max-sm:basis-[calc(100%-5rem)]"><Link to={`/products/${product.id}`} className="text-meta font-semibold leading-5 text-earth-800 hover:text-olive-700">{product.name}</Link><p className="mt-1 text-caption text-earth-500">₹{product.price.toLocaleString('en-IN')} each</p></div><div className="flex items-center rounded-lg border border-earth-200"><button onClick={() => onQuantity(product.id, -1)} aria-label="Decrease quantity" className="grid h-11 w-11 place-items-center text-earth-600 hover:text-olive-600"><Minus size={13} /></button><span className="w-6 text-center text-meta font-semibold">{quantity}</span><button onClick={() => onQuantity(product.id, 1)} aria-label="Increase quantity" className="grid h-11 w-11 place-items-center text-earth-600 hover:text-olive-600"><Plus size={13} /></button></div><button onClick={() => onRemove(product.id)} className="min-h-11 px-1 text-caption text-rose-500 hover:text-rose-700">Remove</button></div>)}</div><div className="flex flex-col justify-between gap-4 border-t border-earth-100 pt-4 sm:flex-row sm:items-center"><p className="text-sm font-semibold text-earth-900">Subtotal · ₹{cart.reduce((total, item) => total + item.product.price * item.quantity, 0).toLocaleString('en-IN')}</p><Link to="/checkout" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-olive-600 px-5 text-xs font-semibold text-white transition hover:bg-olive-700">Go to checkout <ArrowRight size={14} /></Link></div></> : <div className="py-12 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-olive-50 text-olive-600"><ShoppingBag size={24} /></span><h3 className="mt-4 text-sm font-semibold text-earth-900">Your cart is empty.</h3><p className="mt-2 text-xs text-earth-500">Products you add will be saved here.</p><Link to="/#products" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-olive-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-olive-700">Browse products <ArrowRight size={14} /></Link></div>}
          </div>}
          {activeTab === 'My profile' && (
            <ProfileCard customer={customer} onUpdateProfile={onUpdateProfile} />
          )}
          {activeTab !== 'My profile' && customer?.address && (
            <div className="flex items-start gap-3 rounded-2xl border border-earth-200/80 bg-paper px-5 py-4 text-meta text-earth-600 shadow-sm">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-olive-50 text-olive-600"><MapPin size={16} /></span>
              <div className="min-w-0">
                <p className="font-semibold text-earth-800">Saved delivery address</p>
                <p className="mt-0.5 leading-5 text-earth-600">{[customer.address, customer.city, [customer.state, customer.pincode].filter(Boolean).join(' ')].filter(Boolean).join(', ')}</p>
              </div>
            </div>
          )}
        </section>
      </motion.div>
    </AccountLayout>
  )
}
