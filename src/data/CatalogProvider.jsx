import { useEffect, useMemo, useState } from 'react'
import { storeApiRequest } from '../lib/api'
import { CatalogContext } from './useCatalog'

const apiBase = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

export function CatalogProvider({ children }) {
  const [items, setItems] = useState([])
  const [heroItemId, setHeroItemId] = useState(null)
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
          setHeroItemId(data.hero_item_id == null ? null : String(data.hero_item_id))
          setError('')
        }
      } catch {
        if (!controller.signal.aborted) {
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
    const logos = new Map(items.map(({ brand }) => [brand?.name, brand?.logo]))
    const categories = [...new Set(products.map(item => item.brand))].map(name => ({
      name, short: name.toUpperCase(), description: `Spare parts for ${name}`,
      logo: logos.get(name)?.startsWith('/') ? apiBase + logos.get(name) : logos.get(name),
      appliances: [...new Set(products.filter(item => item.brand === name).map(item => item.appliance))].map(name => ({ name })),
    }))
    const heroProduct = products.find(product => product.id === heroItemId && product.image) ?? null
    return { products, categories, heroProduct, loading, error }
  }, [items, heroItemId, loading, error])
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

