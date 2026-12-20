import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  ExternalLink,
  LayoutGrid,
  List,
  MapPin,
  Package,
  PackageCheck,
  QrCode,
  RefreshCw,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { imageUrl } from '../data/products'
import useCatalog from '../data/useCatalog'
import AccountLayout from './AccountLayout'

const money = amount => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format((Number(amount) || 0) / 100)
const formatDateShort = value => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value))
const formatDateTime = value => new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))

function getStatusGroup(status) {
  const value = String(status ?? '').toLowerCase()
  if (['delivered', 'completed'].includes(value)) return 'delivered'
  if (['cancelled', 'canceled', 'checkout_expired', 'failed', 'refunded'].includes(value)) return 'cancelled'
  return 'progress'
}

function getStatusMeta(status) {
  const raw = String(status ?? 'placed').toLowerCase()
  const label = raw.replaceAll('_', ' ')
  const group = getStatusGroup(raw)
  if (group === 'delivered') {
    return { label, group, pill: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80', dot: 'bg-emerald-500' }
  }
  if (group === 'cancelled') {
    return { label, group, pill: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80', dot: 'bg-rose-500' }
  }
  if (raw === 'pending_payment' || raw === 'payment_review') {
    return { label, group, pill: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80', dot: 'bg-amber-500' }
  }
  return { label, group, pill: 'bg-olive-50 text-olive-800 ring-1 ring-olive-200/80', dot: 'bg-olive-600' }
}

function getPaymentBadge(status) {
  const value = String(status ?? 'unpaid').toLowerCase()
  if (value === 'paid') return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80'
  if (value === 'partial' || value === 'partially_paid' || value === 'pending') return 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80'
  if (value === 'refunded' || value === 'failed') return 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80'
  return 'bg-earth-100 text-earth-700 ring-1 ring-earth-200'
}

const PROGRESS_STEPS = [
  { key: 'placed', label: 'Placed', icon: ShoppingBag },
  { key: 'confirmed', label: 'Confirmed', icon: PackageCheck },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Check },
]

function getStepIndex(status) {
  const value = String(status ?? '').toLowerCase()
  if (['delivered', 'completed'].includes(value)) return 3
  if (['shipped', 'dispatched', 'in_transit', 'out_for_delivery'].includes(value)) return 2
  if (['confirmed', 'processing', 'packed', 'ready_to_ship'].includes(value)) return 1
  return 0
}

function resolveItemImage(itemId, catalogue) {
  const match = catalogue.find(product => product.id === String(itemId))
  return match?.image ? imageUrl(match.image, 440) : '/part-placeholder.svg'
}

function handleImgFallback(event) {
  if (!event.currentTarget.src.endsWith('/part-placeholder.svg')) {
    event.currentTarget.src = '/part-placeholder.svg'
  }
}

export function OrdersShowcase({ orders, syncError, defaultView = 'cards', subtitle = 'Track every order, see each payment and view your order details — all in one place.' }) {
  const { products: catalogue } = useCatalog()
  const [filter, setFilter] = useState('all')
  const [view, setView] = useState(defaultView)

  const counts = useMemo(() => {
    let progress = 0
    let delivered = 0
    let cancelled = 0
    for (const order of orders) {
      const group = getStatusGroup(order.status)
      if (group === 'delivered') delivered += 1
      else if (group === 'cancelled') cancelled += 1
      else progress += 1
    }
    return { all: orders.length, progress, delivered, cancelled }
  }, [orders])

  const filteredOrders = useMemo(() => {
    if (filter === 'all') return orders
    return orders.filter(order => getStatusGroup(order.status) === filter)
  }, [filter, orders])

  const tabs = [
    { key: 'all', label: 'All orders', count: counts.all },
    { key: 'progress', label: 'In progress', count: counts.progress },
    { key: 'delivered', label: 'Delivered', count: counts.delivered },
    { key: 'cancelled', label: 'Cancelled', count: counts.cancelled },
  ]

  return <div className="space-y-5">
    <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-olive-900 via-olive-950 to-earth-950 p-6 text-white shadow-sm sm:p-7">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div className="max-w-lg">
          <p className="text-caption font-bold uppercase tracking-[0.18em] text-olive-200">My Account</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">My Orders</h2>
          <p className="mt-2 text-xs leading-5 text-olive-100/80 sm:text-sm">{subtitle}</p>
        </div>
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {[
            { label: 'TOTAL', value: counts.all },
            { label: 'IN PROGRESS', value: counts.progress },
            { label: 'DELIVERED', value: counts.delivered },
          ].map(stat => (
            <div key={stat.label} className="min-w-[84px] rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur-sm">
              <p className="text-xl font-bold leading-none sm:text-2xl">{stat.value}</p>
              <p className="mt-1.5 text-[10px] font-semibold tracking-[0.12em] text-olive-100/80">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>

    {syncError && <p role="alert" className="rounded-xl bg-amber-50 p-4 text-xs text-amber-900">{syncError}</p>}

    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {tabs.map(tab => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-meta font-semibold transition ${filter === tab.key ? 'bg-olive-950 text-white shadow-sm' : 'border border-earth-200 bg-paper text-earth-600 hover:border-earth-300 hover:text-earth-900'}`}
          >
            {tab.label}
            <span className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] ${filter === tab.key ? 'bg-white/20 text-white' : 'bg-earth-100 text-earth-600'}`}>{tab.count}</span>
          </button>
        ))}
      </div>

      <div className="inline-flex rounded-xl border border-earth-200 bg-paper p-1 shadow-sm" role="group" aria-label="View mode">
        <button
          type="button"
          onClick={() => setView('cards')}
          aria-pressed={view === 'cards'}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-caption font-semibold transition ${view === 'cards' ? 'bg-olive-50 text-olive-800' : 'text-earth-500 hover:text-earth-800'}`}
        >
          <LayoutGrid size={14} /> Cards
        </button>
        <button
          type="button"
          onClick={() => setView('table')}
          aria-pressed={view === 'table'}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-caption font-semibold transition ${view === 'table' ? 'bg-olive-50 text-olive-800' : 'text-earth-500 hover:text-earth-800'}`}
        >
          <List size={14} /> Table
        </button>
      </div>
    </div>

    {!filteredOrders.length ? (
      <div className="rounded-2xl border border-earth-200/80 bg-paper px-5 py-12 text-center shadow-sm">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-olive-50 text-olive-600"><Package size={24} /></span>
        <h3 className="mt-4 text-base font-semibold text-earth-900">{orders.length ? 'No orders in this filter.' : 'No orders yet.'}</h3>
        <p className="mt-2 text-xs text-earth-500">{orders.length ? 'Try another status tab to see your other orders.' : 'Orders placed from your account will appear here.'}</p>
        {!orders.length && (
          <Link to="/#products" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-olive-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-olive-700">
            Shop products <ArrowRight size={14} />
          </Link>
        )}
      </div>
    ) : view === 'cards' ? (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredOrders.map(order => {
          const meta = getStatusMeta(order.status)
          const firstItem = order.items[0]
          const totalQty = order.items.reduce((sum, line) => sum + line.quantity, 0)
          const thumb = firstItem ? resolveItemImage(firstItem.product.id, catalogue) : '/part-placeholder.svg'

          return (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              className="store-card group flex flex-col overflow-hidden rounded-2xl border border-earth-200 bg-paper shadow-sm transition-shadow hover:shadow-lg"
            >
              <div className="store-card-media relative aspect-[16/10] bg-white">
                <img src={thumb} alt={firstItem?.product.name ?? `Order #${order.id}`} loading="lazy" onError={handleImgFallback} className="store-card-image" />
                <span className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize shadow-sm backdrop-blur-sm ${meta.pill}`}>
                  <span className={`size-1.5 rounded-full ${meta.dot}`} />
                  {meta.label}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold tracking-tight text-earth-900">#{order.id}</p>
                  <span className="shrink-0 rounded-md bg-earth-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-earth-600">
                    {order.source === 'website' ? 'ONLINE' : 'IN STORE'}
                  </span>
                </div>
                {firstItem && (
                  <p className="mt-1.5 line-clamp-1 text-meta font-medium text-earth-700">
                    {firstItem.product.name}{order.items.length > 1 ? ` +${order.items.length - 1} more` : ''}
                  </p>
                )}
                <p className="mb-3 mt-1 text-caption text-earth-500">
                  {formatDateShort(order.createdAt)} · {totalQty} {totalQty === 1 ? 'item' : 'items'}
                </p>
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-earth-100 pt-3">
                  <span className="text-sm font-bold text-earth-900">{money(order.total_paise)}</span>
                  <span className="inline-flex items-center gap-1 text-meta font-semibold text-olive-700 group-hover:text-olive-800">
                    Order Details <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    ) : (
      <div className="overflow-hidden rounded-2xl border border-earth-200/80 bg-paper shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-earth-200 bg-earth-50/70 text-[11px] font-semibold uppercase tracking-wider text-earth-500">
                <th className="px-5 py-3.5">Order ID</th>
                <th className="px-5 py-3.5">Order Dated</th>
                <th className="px-5 py-3.5">Total Amt</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-earth-100">
              {filteredOrders.map(order => {
                const meta = getStatusMeta(order.status)
                return (
                  <tr key={order.id} className="transition-colors hover:bg-earth-50/60">
                    <td className="px-5 py-4 font-bold text-earth-900">#{order.id}</td>
                    <td className="px-5 py-4 text-earth-600">{formatDateShort(order.createdAt)}</td>
                    <td className="px-5 py-4 font-semibold text-earth-900">{money(order.total_paise)}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${meta.pill}`}>
                        <span className={`size-1.5 rounded-full ${meta.dot}`} />
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link to={`/orders/${order.id}`} className="font-semibold text-olive-700 hover:text-olive-900 hover:underline">
                        Order Details
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    )}
  </div>
}

export default function StoreOrderPage({ orders, customer = null, cartCount = 0, onSignOut, onPay, onRefreshPayment, syncError }) {
  const { orderId } = useParams()
  const { products: catalogue } = useCatalog()
  const order = orders.find(item => String(item.id) === orderId)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [qr, setQr] = useState(null)
  const [checked, setChecked] = useState('')

  async function checkStatus() {
    setBusy(true)
    setError('')
    try {
      await onRefreshPayment(order)
      setChecked(new Date().toISOString())
    } catch (failure) {
      setError(failure.message || 'Could not check payment. If money was debited, do not pay again yet.')
    } finally {
      setBusy(false)
    }
  }

  async function showQr() {
    setBusy(true)
    setError('')
    try {
      const url = await onPay(order, { qrOnly: true })
      const { default: QRCode } = await import('qrcode')
      const image = await QRCode.toDataURL(url, { width: 256, margin: 4 })
      setQr({ orderId: order.id, image, url })
    } catch (failure) {
      setError(failure.message || 'Could not generate the payment QR. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function pay() {
    setBusy(true)
    setError('')
    try {
      await onPay(order)
    } catch (failure) {
      setError(failure.message)
      setBusy(false)
    }
  }

  if (!orderId) {
    return (
      <AccountLayout active="Order history" customer={customer} orders={orders} cartCount={cartCount} onSignOut={onSignOut}>
        <OrdersShowcase orders={orders} syncError={syncError} />
      </AccountLayout>
    )
  }

  if (!order) {
    return (
      <AccountLayout active="Order history" customer={customer} orders={orders} cartCount={cartCount} onSignOut={onSignOut}>
        <div className="mx-auto max-w-md rounded-2xl border border-earth-200 bg-paper p-8 text-center shadow-sm">
          <h1 className="text-2xl font-semibold text-earth-900">Order link unavailable</h1>
          <p className="mt-3 text-sm leading-6 text-earth-500">Use the private tracking link in your confirmation email or the account where you placed this order.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/orders" className="inline-flex h-11 items-center gap-2 rounded-xl bg-olive-600 px-5 text-xs font-semibold text-white hover:bg-olive-700">My orders</Link>
            <Link to="/" className="inline-flex h-11 items-center gap-2 rounded-xl border border-earth-200 px-5 text-xs font-semibold text-earth-700 hover:bg-earth-50">Continue shopping</Link>
          </div>
        </div>
      </AccountLayout>
    )
  }

  const statusMeta = getStatusMeta(order.status)
  const paymentBadge = getPaymentBadge(order.payment_status ?? order.paymentStatus)
  const isCancelled = statusMeta.group === 'cancelled' || order.status === 'payment_review'
  const activeStep = getStepIndex(order.status)
  const totalQty = order.items.reduce((sum, line) => sum + line.quantity, 0)
  const address = order.delivery_address

  return (
    <AccountLayout active="Order history" customer={customer} orders={orders} cartCount={cartCount} onSignOut={onSignOut}>
      <div className="space-y-5">
        <section className="rounded-2xl border border-earth-200/80 bg-paper p-5 shadow-sm sm:p-7">
          <Link to="/orders" className="inline-flex items-center gap-1.5 text-meta font-semibold text-earth-500 transition hover:text-olive-700">
            <ArrowLeft size={14} /> My orders
          </Link>

          <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-earth-900 sm:text-[28px]">Order #{order.id}</h1>
              <p className="mt-1 text-xs text-earth-500">
                Placed on {formatDateTime(order.createdAt)} · {order.source === 'website' ? 'Website order' : 'In-store / sales order'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusMeta.pill}`}>
                <span className={`size-1.5 rounded-full ${statusMeta.dot}`} />
                {statusMeta.label}
              </span>
              <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ${paymentBadge}`}>
                Payment: {order.paymentStatus}
              </span>
            </div>
          </div>

          {!isCancelled && (
            <div className="mt-7 overflow-x-auto pb-1">
              <div className="relative flex min-w-[420px] items-start justify-between">
                <div className="absolute left-5 right-5 top-4 h-0.5 bg-earth-200" aria-hidden="true" />
                <div
                  className="absolute left-5 top-4 h-0.5 bg-olive-700 transition-all"
                  style={{ width: `calc(${(activeStep / (PROGRESS_STEPS.length - 1)) * 100}% - ${(activeStep / (PROGRESS_STEPS.length - 1)) * 40}px)` }}
                  aria-hidden="true"
                />
                {PROGRESS_STEPS.map((step, index) => {
                  const done = index <= activeStep
                  const Icon = step.icon
                  return (
                    <div key={step.key} className="relative z-10 flex flex-col items-center gap-2 text-center">
                      <span className={`grid h-8 w-8 place-items-center rounded-full text-white transition ${done ? 'bg-olive-800 shadow-sm' : 'border border-earth-300 bg-paper text-earth-400'}`}>
                        {done ? <Check size={15} /> : <Icon size={14} />}
                      </span>
                      <span className={`text-caption font-semibold ${done ? 'text-earth-900' : 'text-earth-400'}`}>{step.label}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </section>

        {(syncError || error) && (
          <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-900">{error || syncError}</p>
        )}

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(310px,0.9fr)]">
          <div className="space-y-5">
            <section className="rounded-2xl border border-earth-200/80 bg-paper p-5 shadow-sm sm:p-6">
              <h2 className="text-sm font-semibold text-earth-900">Items ({totalQty})</h2>
              <div className="mt-4 divide-y divide-earth-100">
                {order.items.map(({ product, quantity }) => (
                  <div key={product.id} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl border border-earth-200 bg-white p-1.5">
                      <img src={resolveItemImage(product.id, catalogue)} alt={product.name} loading="lazy" onError={handleImgFallback} className="h-full w-full object-contain" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-earth-900">{product.name}</p>
                      {product.sku && <p className="mt-0.5 text-caption text-earth-500">SKU {product.sku}</p>}
                      <p className="mt-1.5 text-meta text-earth-600">{quantity} × {money(Math.round(product.price * 100))}</p>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-earth-900">{money(Math.round(product.price * 100) * quantity)}</p>
                  </div>
                ))}
              </div>
            </section>

            {!!order.timeline?.length && (
              <section className="rounded-2xl border border-earth-200/80 bg-paper p-5 shadow-sm sm:p-6">
                <h2 className="text-sm font-semibold text-earth-900">Order activity</h2>
                <ol className="mt-4 space-y-3">
                  {order.timeline.map((event, index) => (
                    <li key={index} className="flex flex-wrap items-center justify-between gap-2 border-b border-earth-100 pb-3 text-xs last:border-b-0 last:pb-0">
                      <span className="font-medium capitalize text-earth-800">{String(event.status ?? '').replaceAll('_', ' ')}</span>
                      <time dateTime={event.created_at} className="text-earth-500">{formatDateTime(event.created_at)}</time>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-28">
            <section className="rounded-2xl border border-earth-200/80 bg-paper p-5 shadow-sm sm:p-6">
              <h2 className="text-sm font-semibold text-earth-900">Price details</h2>
              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between text-earth-600">
                  <span>Items subtotal</span>
                  <span>{money(order.total_paise)}</span>
                </div>
                <div className="flex justify-between text-earth-600">
                  <span>Delivery</span>
                  <span className="font-semibold text-emerald-700">FREE</span>
                </div>
                <div className="flex justify-between border-t border-earth-200 pt-3 text-sm font-bold text-earth-900">
                  <span>Total</span>
                  <span>{money(order.total_paise)}</span>
                </div>
                <div className="flex justify-between text-xs font-semibold text-emerald-700">
                  <span>Paid</span>
                  <span>{money(order.paid_paise)}</span>
                </div>
                {order.balance_paise > 0 && (
                  <div className="flex justify-between text-xs font-semibold text-amber-800">
                    <span>Balance due</span>
                    <span>{money(order.balance_paise)}</span>
                  </div>
                )}
                {order.refunded_paise > 0 && (
                  <div className="flex justify-between text-xs font-semibold text-rose-700">
                    <span>Refunded</span>
                    <span>{money(order.refunded_paise)}</span>
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-earth-200/80 bg-paper p-5 shadow-sm sm:p-6">
              <h2 className="text-sm font-semibold text-earth-900">Payment history</h2>
              <div className="mt-3 rounded-xl bg-earth-50 p-3.5 text-xs" role="status">
                <p className="font-semibold text-earth-900">{order.payment_details?.label || order.paymentStatus}</p>
                {order.payment_details?.message && <p className="mt-1 text-earth-600">{order.payment_details.message}</p>}
                {order.payment_details?.next_action && <p className="mt-1 font-medium text-earth-800">{order.payment_details.next_action}</p>}
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                {(order.payment_details?.can_pay ?? order.balance_paise > 0) && (
                  <>
                    <button disabled={busy} onClick={pay} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-olive-600 px-4 text-xs font-semibold text-white transition hover:bg-olive-700 disabled:opacity-50">
                      <CreditCard size={15} /> {busy ? 'Opening secure payment…' : 'Pay outstanding balance'}
                    </button>
                    <button disabled={busy} onClick={showQr} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-earth-200 bg-paper px-4 text-xs font-semibold text-earth-800 transition hover:bg-earth-50 disabled:opacity-50">
                      <QrCode size={15} /> {busy ? 'Preparing QR…' : 'Show payment-link QR'}
                    </button>
                  </>
                )}
                <button disabled={busy} onClick={checkStatus} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-earth-200 bg-paper px-4 text-xs font-medium text-earth-700 transition hover:bg-earth-50 disabled:opacity-50">
                  <RefreshCw size={14} className={busy ? 'animate-spin' : ''} /> {busy ? 'Checking…' : 'Check payment status'}
                </button>
                {checked && <p className="text-center text-[11px] text-earth-500">Last checked: {formatDateTime(checked)}</p>}
              </div>

              {qr?.orderId === order.id && (order.payment_details?.can_pay ?? order.balance_paise > 0) && (
                <div className="mt-4 rounded-xl border border-earth-200 p-4 text-center">
                  <h3 className="text-xs font-semibold text-earth-900">Scan to open Razorpay checkout</h3>
                  <img src={qr.image} width="220" height="220" alt={`Payment-link QR for order #${order.id}`} className="mx-auto mt-3 rounded-xl" />
                  <p className="mt-2 text-[11px] text-earth-500">Scan with your phone camera to open the payment page.</p>
                  <a href={qr.url} className="mt-3 inline-flex h-10 items-center justify-center rounded-xl bg-olive-600 px-5 text-xs font-semibold text-white hover:bg-olive-700">Open Razorpay</a>
                </div>
              )}

              {!!order.payment_activity?.length && (
                <div className="mt-4 space-y-3 border-t border-earth-100 pt-4">
                  {order.payment_activity.map(attempt => (
                    <div key={attempt.tracking_id} className="text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold capitalize text-earth-800">{String(attempt.status ?? '').replaceAll('_', ' ')}</span>
                        <span className="font-bold text-earth-900">{money(attempt.amount)}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-earth-500">Started {formatDateTime(attempt.created_at)}</p>
                      <p className="mt-0.5 break-all text-[11px] text-earth-400">Ref: {attempt.tracking_id}</p>
                      {!!attempt.events?.length && (
                        <ol className="mt-2 space-y-1 border-l border-earth-200 pl-3">
                          {attempt.events.map((event, index) => (
                            <li key={index} className="text-[11px] text-earth-600">
                              <span className="font-medium text-earth-800">{event.label || String(event.status ?? '').replaceAll('_', ' ')}</span> · <time dateTime={event.at}>{formatDateTime(event.at)}</time>
                              {!event.applied && <span className="ml-1 text-earth-400">(recorded for reference)</span>}
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {!!order.refunds?.length && (
                <div className="mt-4 border-t border-earth-100 pt-4">
                  <h3 className="text-xs font-semibold text-earth-900">Refunds</h3>
                  <div className="mt-2 space-y-1.5">
                    {order.refunds.map((refund, index) => (
                      <p key={refund.tracking_id || index} className="break-all text-xs text-earth-700">
                        {money(refund.amount)} · {refund.status}{refund.tracking_id ? ` · ${refund.tracking_id}` : ''}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-earth-200/80 bg-paper p-5 shadow-sm sm:p-6">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-earth-900">
                <MapPin size={15} className="text-olive-600" /> Delivery address
              </h2>
              {address ? (
                <div className="mt-3 space-y-1 text-xs leading-5 text-earth-600">
                  {address.name && <p className="font-semibold text-earth-900">{address.name}</p>}
                  {address.address_line1 && <p>{address.address_line1}</p>}
                  {(address.city || address.state || address.pincode) && (
                    <p>{[address.city, [address.state, address.pincode].filter(Boolean).join(' - ')].filter(Boolean).join(', ')}</p>
                  )}
                  {address.phone && <p className="pt-1 text-earth-700">Phone: {address.phone}</p>}
                </div>
              ) : (
                <p className="mt-3 text-xs text-earth-500">Order placed without a separate delivery address snapshot.</p>
              )}
              {order.tracking_url && (
                <a href={order.tracking_url} rel="noreferrer" target="_blank" className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-earth-200 bg-paper px-4 text-xs font-semibold text-earth-800 transition hover:bg-earth-50">
                  Track delivery <ExternalLink size={13} />
                </a>
              )}
            </section>
          </aside>
        </div>
      </div>
    </AccountLayout>
  )
}
