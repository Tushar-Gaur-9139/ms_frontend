import { storeApiRequest } from './api'

function orderPath(url) {
  if (!/^\/api\/v1\/store\/orders\/\d+(\/payment(\/status)?)?\?/.test(url ?? '')) throw new Error('Order access link is invalid.')
  return url
}

export const storeOrders = {
  list: () => storeApiRequest('/api/v1/store/orders', { cache: 'no-store' }),
  checkout: data => storeApiRequest('/api/v1/store/checkout', { method: 'POST', body: JSON.stringify(data) }),
  receipt: url => storeApiRequest(orderPath(url), { cache: 'no-store' }),
  refresh: url => storeApiRequest(orderPath(url), { method: 'POST' }),
  payment: url => storeApiRequest(orderPath(url), { method: 'POST' }),
}

export function orderView(order) {
  return {
    ...order, total: order.total_paise / 100, createdAt: order.created_at,
    paymentStatus: order.payment_status.replaceAll('_', ' '),
    paymentMethod: order.payment_preference === 'cod' ? 'Cash on delivery' : order.payment_preference === 'online' ? 'Online payment' : 'Arranged by sales team',
    items: order.items.map(item => ({ quantity: item.quantity, product: {
      id: String(item.item_id), name: item.name, price: Number(item.unit_price), sku: item.sku,
    } })),
  }
}
