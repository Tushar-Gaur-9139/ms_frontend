import { useEffect, useMemo, useState } from 'react'
import { storeApiRequest } from '../lib/api'
import { CatalogContext } from './useCatalog'

const apiBase = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

export function CatalogProvider({ children }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    let fetching = false
    async function refresh() {
      if (fetching || document.visibilityState === 'hidden') return
      fetching = true
      try {
        const data = await storeApiRequest('/api/v1/store/catalog', { signal: controller.signal, cache: 'no-store' })
        if (!controller.signal.aborted) {
          setItems(data.items)
          setError('')
        }
      } catch {
        if (!controller.signal.aborted) {
          setItems([])
          setError('Catalogue is temporarily unavailable. Please try again shortly.')
        }
      } finally {
        fetching = false
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    refresh()
    const timer = window.setInterval(refresh, 15000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      controller.abort()
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  const value = useMemo(() => {
    const products = items.map(item => ({
      id: String(item.id), name: item.name, sku: item.sku, model: item.model?.model_number ?? '',
      brand: item.brand?.name ?? '', appliance: item.product?.name ?? '',
      partCategory: item.name, price: Number(item.sell_price), quantity: item.quantity,
      image: item.img?.startsWith('/api/') ? `${apiBase}${item.img}` : item.img,
      tag: item.quantity === 0 ? 'OUT OF STOCK' : null,
    }))
    const categories = [...new Set(products.map(item => item.brand))].map(name => ({
      name, short: name.toUpperCase(), description: `Spare parts for ${name}`,
      image: products.find(item => item.brand === name)?.image,
      appliances: [...new Set(products.filter(item => item.brand === name).map(item => item.appliance))].map(name => ({ name })),
    }))
    return { products, categories, loading, error }
  }, [items, loading, error])
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

