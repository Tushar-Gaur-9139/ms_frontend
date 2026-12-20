import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { storeApiRequest } from '../lib/api'
import { CatalogContext } from './useCatalog'

const apiBase = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

function mapProducts(items) {
  return items.map(item => ({
    id: String(item.id), name: item.name, sku: item.sku, model: item.model?.model_number ?? '',
    brand: item.brand?.name ?? '', appliance: item.product?.name ?? '',
    partCategory: item.name, price: Number(item.sell_price), quantity: item.quantity,
    image: item.img?.startsWith('/api/') ? `${apiBase}${item.img}` : item.img,
    tag: item.quantity === 0 ? 'OUT OF STOCK' : null,
  }))
}

export function CatalogProvider({ children }) {
  const [items, setItems] = useState([])
  const [brandList, setBrandList] = useState([])
  const [heroItemId, setHeroItemId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const controllerRef = useRef(null)
  const inFlightRef = useRef(null)

  const refresh = useCallback(({ force = false } = {}) => {
    if (!force && document.visibilityState === 'hidden') return Promise.resolve(null)
    if (inFlightRef.current) return inFlightRef.current
    const controller = controllerRef.current
    if (!controller || controller.signal.aborted) return Promise.resolve(null)

    const request = (async () => {
      try {
        const data = await storeApiRequest('/api/v1/store/catalog', { signal: controller.signal, cache: 'no-store' })
        if (controller.signal.aborted) return null
        const nextItems = Array.isArray(data.items) ? data.items : []
        setItems(nextItems)
        setBrandList(Array.isArray(data.brands) ? data.brands : [])
        setHeroItemId(data.hero_item_id == null ? null : String(data.hero_item_id))
        setError('')
        return mapProducts(nextItems)
      } catch {
        if (!controller.signal.aborted) {
          setError('Catalogue is temporarily unavailable. Please try again shortly.')
        }
        return null
      } finally {
        inFlightRef.current = null
        if (!controller.signal.aborted) setLoading(false)
      }
    })()

    inFlightRef.current = request
    return request
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    controllerRef.current = controller
    refresh()
    const timer = window.setInterval(() => refresh(), 15000)
    const onFocus = () => refresh()
    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onFocus)
    return () => {
      controller.abort()
      inFlightRef.current = null
      window.clearInterval(timer)
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onFocus)
    }
  }, [refresh])

  const value = useMemo(() => {
    const products = mapProducts(items)
    const logos = new Map(items.map(({ brand }) => [brand?.name, brand?.logo]))
    const categories = [...new Set(products.map(item => item.brand))].map(name => ({
      name, short: name.toUpperCase(), description: `Spare parts for ${name}`,
      logo: logos.get(name)?.startsWith('/') ? apiBase + logos.get(name) : logos.get(name),
      appliances: [...new Set(products.filter(item => item.brand === name).map(item => item.appliance))].map(name => ({ name })),
    }))
    const brands = brandList.length
      ? brandList.map(({ id, name, logo }) => ({
          id: String(id),
          name,
          logo: logo?.startsWith('/') ? apiBase + logo : logo,
        }))
      : categories
    const heroProduct = products.find(product => product.id === heroItemId && product.image) ?? null
    return { products, categories, brands, heroProduct, loading, error, refresh }
  }, [items, brandList, heroItemId, loading, error, refresh])
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

