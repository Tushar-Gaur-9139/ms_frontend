import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { BrowserRouter, matchPath, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import { storeAuthApi } from './lib/api'
import Hero from './components/Hero'
import { AboutPage, ContactPage } from './components/CompanyPages'
import Footer from './components/Footer'
import FloatingWhatsApp from './components/FloatingWhatsApp'
import { Categories, FeaturedProducts } from './components/StoreSections'
import { CartDrawer, ToastViewport } from './components/Overlays'
import { imageUrl } from './data/products'
import useStoreOrders from './data/useStoreOrders'
import StoreOrderPage from './components/StoreOrderPage'
import useCatalog from './data/useCatalog'
import { CatalogProvider } from './data/CatalogProvider'

const Testimonials = lazy(() => import('./components/home/Testimonials'))
const AccountPage = lazy(() => import('./components/StorePages').then((module) => ({ default: module.AccountPage })))
const CheckoutPage = lazy(() => import('./components/StorePages').then((module) => ({ default: module.CheckoutPage })))
const NotFoundPage = lazy(() => import('./components/StorePages').then((module) => ({ default: module.NotFoundPage })))
const ProductPage = lazy(() => import('./components/StorePages').then((module) => ({ default: module.ProductPage })))

const STORAGE_KEYS = {
  cart: 'ms-enterprises-cart',
  theme: 'ms-enterprises-theme',
}

function readStored(key, fallback) {
  try {
    const value = window.localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

const allParts = { brand: 'All', appliance: 'All', part: 'All' }
const searchWords = value => String(value ?? '').normalize('NFKC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []

function HomePage({ products, filters, search, onBrowse, onFilter, onAdd }) {
  return <>
    <Hero />
    <Categories onSelect={onBrowse} />
    <FeaturedProducts products={products} filters={filters} search={search} onSelect={onFilter} onAdd={onAdd} />
    <Suspense fallback={null}><Testimonials /></Suspense>

  </>
}

function StoreApp() {
  const { products: catalogue, error: catalogError } = useCatalog()
  const [cart, setCart] = useState(() => readStored(STORAGE_KEYS.cart, []))
  const [buyNow, setBuyNow] = useState(() => { try { return JSON.parse(sessionStorage.getItem('ms-buy-now') || 'null') } catch { return null } })
  const [customer, setCustomer] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const accountSignedIn = Boolean(customer)
  const { orders, saving: checkoutSaving, syncError, checkout, pay, refreshPayment } = useStoreOrders(customer?.id)
  const [darkMode, setDarkMode] = useState(() => readStored(STORAGE_KEYS.theme, 'light') === 'dark')
  const [cartOpen, setCartOpen] = useState(false)
  const [filters, setFilters] = useState(allParts)
  const [search, setSearch] = useState('')
  const [flight, setFlight] = useState(null)
  const [toasts, setToasts] = useState([])
  const storageErrorNotified = useRef(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { pathname } = location

  useEffect(() => {
    let active = true
    storeAuthApi.me().then(result => {
      if (active) setCustomer({ ...result.customer, fullName: result.customer.name, address: result.customer.address_line1 })
    }).catch(() => { if (active) setCustomer(null) }).finally(() => { if (active) setAuthReady(true) })
    const expired = () => setCustomer(null)
    window.addEventListener('store-session-expired', expired)
    localStorage.removeItem('ms-enterprises-customer')
    localStorage.removeItem('ms-enterprises-account-signed-in')
    localStorage.removeItem('ms-store-order-receipts-v1')
    return () => { active = false; window.removeEventListener('store-session-expired', expired) }
  }, [])

  useEffect(() => {
    if (!customer?.id) return
    let active = true
    let fetching = false
    async function refreshProfile() {
      if (fetching || document.visibilityState === 'hidden') return
      fetching = true
      try {
        const result = await storeAuthApi.me()
        if (active) setCustomer({ ...result.customer, fullName: result.customer.name, address: result.customer.address_line1 })
      } catch (error) {
        if (active && [401, 403].includes(error.status)) setCustomer(null)
      } finally { fetching = false }
    }
    const timer = window.setInterval(refreshProfile, 5000)
    window.addEventListener('focus', refreshProfile)
    return () => { active = false; window.clearInterval(timer); window.removeEventListener('focus', refreshProfile) }
  }, [customer?.id])

  useEffect(() => {
    const path = pathname.replace(/\/+$/, '') || '/'
    const productMatch = matchPath('/products/:productId', path)
    const product = productMatch && catalogue.find((item) => item.id === productMatch.params.productId)
    const pages = { '/contact': 'Contact us', '/about': 'About us', '/checkout': 'Checkout', '/account': 'My account', '/orders': 'Your orders' }
    const page = product?.name ?? pages[path.toLowerCase()] ?? (path.startsWith('/orders/') ? 'Order details' : 'Page not found')
    document.title = path === '/'
      ? 'M.S. Enterprises | Spare Parts & Accessories'
      : `${page} | M.S. Enterprises`
  }, [pathname, catalogue])



  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light'
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, darkMode ? 'dark' : 'light')
    } catch {
      // Theme still works for the current session if browser storage is unavailable.
    }
  }, [darkMode])

  useEffect(() => {
    if (!flight) return undefined
    const timeout = window.setTimeout(() => setFlight(null), 850)
    return () => window.clearTimeout(timeout)
  }, [flight])

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    const timeout = window.setTimeout(() => {
      document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'smooth' })
    }, 80)
    return () => window.clearTimeout(timeout)
  }, [location.pathname, location.hash])

  const notify = useCallback((toast) => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((current) => [...current, { id, ...toast }])
    window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 4600)
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart))
    } catch {
      if (!storageErrorNotified.current) {
        storageErrorNotified.current = true
        window.setTimeout(() => notify({ type: 'error', title: 'Could not save your session', message: 'Browser storage is unavailable. Your cart and order history may not persist after refreshing.' }), 0)
      }
    }
  }, [accountSignedIn, cart, customer, notify])

  const searchIndex = useMemo(() => catalogue.map(product => ({
    product,
    fields: [product.name, product.brand, product.appliance, product.model, product.sku]
      .map(value => searchWords(value).join('')),
  })), [catalogue])
  const visibleProducts = useMemo(() => {
    const terms = searchWords(search)
    return searchIndex.filter(({ product, fields }) =>
      (filters.brand === 'All' || product.brand === filters.brand) &&
      (filters.appliance === 'All' || product.appliance === filters.appliance) &&
      (filters.part === 'All' || product.partCategory === filters.part) &&
      terms.every(term => fields.some(field => field.includes(term)))
    ).map(entry => entry.product)
  }, [filters, search, searchIndex])
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)
  const subtotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0)

  function addToCart(product, button, quantity = 1) {
    const liveProduct = catalogue.find(item => item.id === product.id)
    if (!liveProduct || liveProduct.quantity < quantity + (cart.find(item => item.product.id === product.id)?.quantity ?? 0)) {
      notify({ type: 'error', title: 'Part unavailable', message: 'This part is unavailable or has insufficient stock.' })
      return
    }
    const start = button?.getBoundingClientRect()
    const cartButton = [...document.querySelectorAll('[data-cart-target]')].find((element) => element.getClientRects().length > 0)
    const end = cartButton?.getBoundingClientRect()
    setCart((items) => {
      const existing = items.find((item) => item.product.id === product.id)
      return existing
        ? items.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item)
        : [...items, { product, quantity }]
    })
    if (start && end) setFlight({ id: `${product.id}-${Date.now()}`, image: product.image, x: start.left + start.width / 2, y: start.top + start.height / 2, endX: end.left + end.width / 2, endY: end.top + end.height / 2 })
    notify({ type: 'success', title: 'Added to your cart', message: `${quantity} × ${product.name}` })
    return true
  }

  function updateQuantity(id, amount) {
    setCart((items) => items.map((item) => item.product.id === id ? { ...item, quantity: Math.min(item.quantity + amount, catalogue.find(product => product.id === id)?.quantity ?? 0) } : item).filter((item) => item.quantity > 0))
  }

  function browse(filtersToApply) {
    setFilters({ ...allParts, ...filtersToApply })
    setSearch('')
    navigate('/#products')
    window.setTimeout(() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }), 80)
  }

  function searchProducts(value, submitted = false) {
    if (value !== search) setFilters(allParts)
    setSearch(value)
    if (location.pathname !== '/') navigate('/#products')
    else if (submitted || (!search.trim() && value.trim())) document.getElementById('products')?.scrollIntoView()
  }

  const buyNowCheckout = location.pathname === '/checkout' && new URLSearchParams(location.search).get('mode') === 'buy_now'
  const checkoutItems = (buyNowCheckout ? (buyNow ? [buyNow] : []) : cart).map(line => ({ ...line, product: catalogue.find(product => product.id === line.product.id) ?? line.product }))
  const checkoutTotal = checkoutItems.reduce((sum, line) => sum + line.product.price * line.quantity, 0)

  function startBuyNow(product, button, quantity) {
    if (quantity > product.quantity) return
    const line = { product, quantity }
    sessionStorage.setItem('ms-buy-now', JSON.stringify(line))
    setBuyNow(line)
    navigate('/checkout?mode=buy_now')
  }

  async function placeOrder(details) {
    if (!accountSignedIn) { navigate('/account?next=' + encodeURIComponent(location.pathname + location.search)); return }
    const order = await checkout({
      order_mode: buyNowCheckout ? 'buy_now' : 'cart',
      payment_preference: details.paymentMethod === 'Cash on delivery' ? 'cod' : 'online',
      customer: details.customer,
      lines: checkoutItems.map(({ product, quantity }) => ({ item_id: Number(product.id), quantity, unit_price: product.price.toFixed(2) })),
    })
    if (!order) return
    if (buyNowCheckout) { setBuyNow(null); sessionStorage.removeItem('ms-buy-now') }
    else setCart([])
    navigate('/orders/' + order.id)
    if (order.status !== 'pending_payment') notify({ type: 'success', title: 'Order placed', message: 'Order #' + order.id + ' has been received.' })
    if (details.paymentMethod !== 'Cash on delivery') {
      try { await pay(order) } catch (failure) { notify({ type: 'error', title: 'Payment pending. Order not confirmed.', message: failure.message }) }
    }
  }

  function acceptAccount(result) {
    setCustomer({ ...result.customer, fullName: result.customer.name, address: result.customer.address_line1 })
    const destination = new URLSearchParams(location.search).get('next')
    if (destination === '/checkout' || destination === '/checkout?mode=buy_now' || /^\/orders(?:\/\d+)?$/.test(destination || '')) navigate(destination, { replace: true })
  }

  async function signInAccount(credentials) {
    acceptAccount(await storeAuthApi.login(credentials))
    notify({ type: 'success', title: 'Signed in', message: 'Your account is ready.' })
  }

  async function createAccount(profile) {
    acceptAccount(await storeAuthApi.register(profile))
    notify({ type: 'success', title: 'Account created', message: 'You can now continue to checkout.' })
  }

  async function signOutAccount() {
    try {
      await storeAuthApi.logout()
      setCustomer(null)
      navigate('/account')
    } catch (error) { notify({ type: 'error', title: 'Could not sign out', message: error.message }) }
  }

  function protectedPage(page) {
    if (!authReady) return <p role="status" className="p-10 text-center">Checking your account?</p>
    return accountSignedIn ? page : <Navigate replace to={'/account?next=' + encodeURIComponent(location.pathname + location.search)} />
  }

  return (
    <div className="min-h-screen bg-paper font-sans text-earth-900 selection:bg-olive-100 selection:text-olive-900">
      <>{catalogError && <p role="alert" className="bg-paper p-4 text-center text-earth-700">{catalogError}</p>}</>
      <Navbar search={search} cartCount={cartCount} onCart={() => setCartOpen(true)} onSearch={searchProducts} onBrowse={browse} darkMode={darkMode} onToggleTheme={() => setDarkMode((current) => !current)} />
      <AnimatePresence mode="wait">
        <motion.div key={location.pathname} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.2 }}>
          <Suspense fallback={null}>
            <Routes location={location}>
              <Route path="/" element={<HomePage products={visibleProducts} filters={filters} search={search.trim()} onBrowse={browse} onFilter={setFilters} onAdd={addToCart} />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/products/:productId" element={<ProductPage onAdd={addToCart} onBuyNow={startBuyNow} />} />
              <Route path="/checkout" element={protectedPage(<CheckoutPage items={checkoutItems} subtotal={checkoutTotal} customer={customer} onPlaceOrder={placeOrder} saving={checkoutSaving} notify={notify} />)} />
              <Route path="/orders" element={protectedPage(<StoreOrderPage orders={orders} onPay={pay} onRefreshPayment={refreshPayment} syncError={syncError} />)} />
              <Route path="/orders/:orderId" element={protectedPage(<StoreOrderPage orders={orders} onPay={pay} onRefreshPayment={refreshPayment} syncError={syncError} />)} />
              <Route path="/account" element={<AccountPage cart={cart} orders={orders} customer={customer} signedIn={accountSignedIn} onSignOut={signOutAccount} onSignIn={signInAccount} onCreateAccount={createAccount} onQuantity={updateQuantity} onRemove={(id) => setCart((items) => items.filter((item) => item.product.id !== id))} />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </motion.div>
      </AnimatePresence>
      <Footer />
      <FloatingWhatsApp />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        subtotal={subtotal}
        onQuantity={updateQuantity}
        onRemove={(id) => {
          const removed = cart.find((item) => item.product.id === id)
          setCart((items) => items.filter((item) => item.product.id !== id))
          if (removed) notify({ type: 'success', title: 'Removed from your cart', message: removed.product.name })
        }}
        onCheckout={() => { setCartOpen(false); navigate('/checkout') }}
      />
      <ToastViewport toasts={toasts} onDismiss={(id) => setToasts((current) => current.filter((item) => item.id !== id))} />
      <AnimatePresence>
        {flight && <motion.img key={flight.id} src={imageUrl(flight.image, 120)} alt="" initial={{ position: 'fixed', left: flight.x, top: flight.y, x: '-50%', y: '-50%', width: 42, height: 42, opacity: 1, scale: 1, borderRadius: 12, zIndex: 80 }} animate={{ left: flight.endX, top: flight.endY, scale: 0.22, opacity: 0, rotate: 150 }} exit={{ opacity: 0 }} transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }} className="pointer-events-none object-cover shadow-xl" />}
      </AnimatePresence>

    </div>
  )
}

export default function App() {
  return <MotionConfig reducedMotion="user"><BrowserRouter><CatalogProvider><StoreApp /></CatalogProvider></BrowserRouter></MotionConfig>
}
