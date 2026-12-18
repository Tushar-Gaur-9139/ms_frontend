import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'

const money = amount => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount / 100)
const date = value => new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))

export default function StoreOrderPage({ orders, onPay, onRefreshPayment, syncError }) {
  const { orderId } = useParams()
  const order = orders.find(order => String(order.id) === orderId)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [qr, setQr] = useState(null)
  const [checked, setChecked] = useState('')
  async function checkStatus() {
    setBusy(true)
    setError('')
    try { await onRefreshPayment(order); setChecked(new Date().toISOString()) }
    catch (failure) { setError(failure.message || 'Could not check payment. If money was debited, do not pay again yet.') }
    finally { setBusy(false) }
  }

  async function showQr() {
    setBusy(true)
    setError('')
    try {
      const url = await onPay(order, { qrOnly: true })
      const { default: QRCode } = await import('qrcode')
      const image = await QRCode.toDataURL(url, { width: 256, margin: 4 })
      setQr({ orderId: order.id, image, url })
    } catch (failure) { setError(failure.message || 'Could not generate the payment QR. Please try again.') }
    finally { setBusy(false) }
  }
  if (!orderId) return <main className="min-h-[60vh] bg-ivory px-5 py-12"><div className="mx-auto max-w-3xl"><h1 className="text-3xl font-semibold">Your orders</h1><p className="mt-3 text-earth-500">Your website and sales-team orders are saved to your account.</p>{syncError && <p role="alert" className="mt-4">{syncError}</p>}<div className="mt-6 space-y-4">{orders.map(item => <Link key={item.id} to={`/orders/${item.id}`} className="flex flex-col justify-between gap-4 sm:flex-row rounded-2xl border border-earth-200 bg-paper p-4 sm:p-6"><div><p className="font-semibold">Order #{item.id}</p><p className="mt-2 text-sm">{date(item.createdAt)}</p></div><div className="sm:text-right"><p>{money(item.total_paise)}</p><p className="mt-2 text-sm capitalize">{item.status} · {item.paymentStatus}</p></div></Link>)}{!orders.length && <p>No orders placed for your account yet.</p>}</div></div></main>
  if (!order) return <main className="p-12 text-center"><h1 className="text-2xl font-semibold">Order link unavailable</h1><p className="mt-3">Use the private tracking link in your confirmation email or the browser where you placed this order.</p><Link to="/" className="mt-5 inline-block underline">Continue shopping</Link></main>

  async function pay() {
    setBusy(true); setError('')
    try { await onPay(order) } catch (failure) { setError(failure.message); setBusy(false) }
  }

  return <main className="min-h-[70vh] bg-ivory px-5 py-12"><div className="mx-auto max-w-3xl">
    <p className="text-sm font-semibold text-olive-600">M.S. ENTERPRISES · ORDER #{order.id}</p>
    <h1 className="mt-3 text-3xl font-semibold">{order.status === 'checkout_expired' ? 'Checkout expired. Please start a new checkout.' : order.status === 'payment_review' ? 'Payment received. Your checkout needs review.' : order.status === 'pending_payment' ? 'Complete payment to confirm your order.' : order.payment_status === 'paid' ? 'Payment received. Your order is confirmed.' : 'Thank you. Your order is placed.'}</h1>
    <p className="mt-3 text-earth-500">Created {date(order.createdAt)} · {order.status.replaceAll('_', ' ')}</p>
    {(syncError || error) && <p role="alert" className="mt-5 rounded-xl bg-amber-50 p-4 text-amber-900">{error || syncError}</p>}
    <section className="mt-7 rounded-2xl border border-earth-200 bg-paper p-4 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-3 max-sm:[&>div]:flex max-sm:[&>div]:items-baseline max-sm:[&>div]:justify-between"><div><p className="text-xs text-earth-500">Total</p><p className="mt-2 font-semibold">{money(order.total_paise)}</p></div><div><p className="text-xs text-earth-500">Paid</p><p className="mt-2 font-semibold">{money(order.paid_paise)}</p></div><div><p className="text-xs text-earth-500">Balance due</p><p className="mt-2 font-semibold">{money(order.balance_paise)}</p></div></div>
      <div className="mt-5 rounded-xl bg-earth-50 p-4" role="status">
        <h2 className="font-semibold">{order.payment_details?.label || order.paymentStatus}</h2>
        <p className="mt-2 text-sm">{order.payment_details?.message}</p>
        <p className="mt-2 text-sm font-medium">{order.payment_details?.next_action}</p>
        {order.refunded_paise > 0 && <p className="mt-2 text-sm">Refunded: {money(order.refunded_paise)}</p>}
        <button disabled={busy} onClick={checkStatus} className="mt-3 rounded-xl border border-earth-200 px-4 py-2 disabled:opacity-50">{busy ? 'Please wait?' : 'Check payment status'}</button>
        {checked && <p className="mt-2 text-xs">Last check completed: {date(checked)}</p>}
      </div>
      <p className="mt-5 text-sm">Payment · {order.paymentStatus}</p>
      <div className="mt-5 divide-y divide-earth-100">{order.items.map(({ product, quantity }) => <div key={product.id} className="flex flex-wrap justify-between gap-4 py-4"><span>{product.name} × {quantity}</span><span>{money(Math.round(product.price * 100) * quantity)}</span></div>)}</div>
      <div className="mt-5 flex flex-wrap gap-3 max-sm:flex-col max-sm:text-center">
        {(order.payment_details?.can_pay ?? order.balance_paise > 0) && <button disabled={busy} onClick={pay} className="rounded-xl bg-olive-600 px-5 py-3 font-semibold text-white disabled:opacity-50">{busy ? 'Opening secure payment…' : 'Pay outstanding balance'}</button>}
        {(order.payment_details?.can_pay ?? order.balance_paise > 0) && <button disabled={busy} onClick={showQr} className="rounded-xl border border-earth-200 px-5 py-3 disabled:opacity-50">{busy ? 'Preparing payment?' : 'Show payment-link QR'}</button>}
        <a href={order.tracking_url} rel="noreferrer" target="_blank" className="rounded-xl border border-earth-200 px-5 py-3">Track delivery</a>
        <Link to="/" className="rounded-xl border border-earth-200 px-5 py-3">Continue shopping</Link>
      </div>
      {qr?.orderId === order.id && (order.payment_details?.can_pay ?? order.balance_paise > 0) && <div className="mt-6 rounded-xl border border-earth-200 p-5 text-center">
        <h2 className="font-semibold">Scan to open Razorpay checkout</h2>
        <img src={qr.image} width="256" height="256" alt={`Payment-link QR for order #${order.id}`} className="mx-auto mt-3 rounded-xl" />
        <p className="mt-2 text-sm text-earth-600">Scan with your phone camera to open the payment page.</p>
        <a href={qr.url} className="mt-4 inline-block rounded-xl bg-olive-600 px-5 py-3 font-semibold text-white">Open Razorpay</a>
      </div>}
    </section>
    <section className="mt-6 rounded-2xl border border-earth-200 bg-paper p-4 sm:p-6">
      <h2 className="font-semibold">Payment history</h2>
      {!order.payment_activity?.length && <p className="mt-3 text-sm">No payment attempt yet.</p>}
      {order.payment_activity?.map(attempt => <div key={attempt.tracking_id} className="mt-4 border-t border-earth-100 pt-4">
        <p className="break-all text-xs">Tracking reference: {attempt.tracking_id}</p>
        <p className="mt-2 text-sm">{money(attempt.amount)} ? {attempt.status.replaceAll('_', ' ')}</p>
        <p className="mt-1 text-xs">Started {date(attempt.created_at)}</p>
        <ol className="mt-3 space-y-2">{attempt.events.map((event, index) => <li key={index} className="text-sm">
          <span>{event.label || event.status.replaceAll('_', ' ')}</span> ? <time dateTime={event.at}>{date(event.at)}</time>
          {!event.applied && <span className="ml-2 text-xs text-earth-500">Recorded for reference; payment status unchanged.</span>}
        </li>)}</ol>
      </div>)}
      {!!order.refunds?.length && <div className="mt-5"><h3 className="font-semibold">Refunds</h3>{order.refunds.map((refund, index) => <p key={refund.tracking_id || index} className="mt-2 break-all text-sm">{money(refund.amount)} ? {refund.status} {refund.tracking_id && `? ${refund.tracking_id}`}</p>)}</div>}
    </section>
    <section className="mt-6 rounded-2xl border border-earth-200 bg-paper p-4 sm:p-6"><h2 className="font-semibold">Order progress</h2><ol className="mt-4 space-y-4">{order.timeline.map((event, index) => <li key={index} className="flex justify-between gap-4 text-sm"><span className="capitalize">{event.status}</span><time dateTime={event.created_at}>{date(event.created_at)}</time></li>)}</ol></section>
  </div></main>
}
