import { useCallback, useEffect, useRef, useState } from 'react'
import { orderView, storeOrders } from '../lib/storeOrders'

const attemptKey = 'ms-store-checkout-attempt-v2'

export default function useStoreOrders(customerId) {
  const [history, setHistory] = useState({ owner: null, orders: [] })
  const orders = history.owner === customerId ? history.orders : []
  const [saving, setSaving] = useState(false)
  const [syncError, setSyncError] = useState('')
  const busy = useRef(false)

  const saveOrder = useCallback(raw => {
    const order = orderView(raw)
    setHistory(previous => ({ owner: customerId, orders: [order, ...(previous.owner === customerId ? previous.orders : []).filter(item => item.id !== order.id)].sort((a, b) => b.id - a.id).slice(0, 50) }))
    return order
  }, [customerId])

  useEffect(() => {
    if (!customerId) return
    let active = true
    let fetching = false
    async function refresh() {
      if (fetching || document.visibilityState === 'hidden') return
      fetching = true
      try {
        const result = await storeOrders.list()
        if (active) {
          setHistory({ owner: customerId, orders: result.orders.map(orderView) })
          setSyncError('')
        }
      } catch {
        if (active) setSyncError('Order updates are temporarily unavailable. Please try again.')
      } finally { fetching = false }
    }
    refresh()
    const timer = setInterval(refresh, 5000)
    window.addEventListener('focus', refresh)
    return () => { active = false; clearInterval(timer); window.removeEventListener('focus', refresh) }
  }, [customerId])

  async function checkout(payload) {
    if (busy.current) return null
    busy.current = true
    setSaving(true)
    try {
      const signature = JSON.stringify({ customerId, payload })
      let attempt
      try { attempt = JSON.parse(sessionStorage.getItem(attemptKey)) } catch { /* Start a new checkout. */ }
      if (attempt?.signature !== signature) attempt = { signature, request_id: crypto.randomUUID() }
      sessionStorage.setItem(attemptKey, JSON.stringify(attempt))
      const result = await storeOrders.checkout({ ...payload, request_id: attempt.request_id })
      const order = saveOrder(result.order)
      sessionStorage.removeItem(attemptKey)
      return order
    } finally { busy.current = false; setSaving(false) }
  }

  async function refreshPayment(order) {
    const result = await storeOrders.refresh(order.payment_status_url)
    return saveOrder(result.order)
  }

  async function pay(order, { qrOnly = false } = {}) {
    if (order.payment_details?.can_pay === false) throw new Error(order.payment_details.next_action)
    const { payment } = await storeOrders.payment(order.payment_url)
    const target = payment.checkout_url || payment.share_url
    if (!target) {
      const result = await storeOrders.receipt(order.receipt_url)
      const updated = saveOrder(result.order)
      throw new Error(updated.payment_details?.next_action || 'Payment link is unavailable. Check the payment status before trying again.')
    }
    const url = new URL(target, window.location.origin)
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Invalid payment link.')
    if (!qrOnly) window.location.assign(url.href)
    return url.href
  }

  return { orders, saving, syncError, checkout, pay, refreshPayment }
}
