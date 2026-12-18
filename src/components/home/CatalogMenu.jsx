import { useState } from 'react'
import { AirVent, ArrowRight, ArrowUpRight, ChevronRight, Droplets, Layers3, Refrigerator, WashingMachine } from 'lucide-react'
import { imageUrl } from '../../data/products'
import useCatalog from '../../data/useCatalog'

function ApplianceIcon({ name }) {
  let Icon = Layers3
  if (/washing|washer/i.test(name)) Icon = WashingMachine
  else if (/fridge|refrigerator/i.test(name)) Icon = Refrigerator
  else if (/air condi|\bac\b/i.test(name)) Icon = AirVent
  else if (/purifier|water filter/i.test(name)) Icon = Droplets
  return <Icon size={19} aria-hidden="true" />
}

export default function CatalogMenu({ onSelect }) {
  const { categories, products, loading, error } = useCatalog()
  const [selected, setSelected] = useState(null)
  if (loading) return <p role="status">Loading brands...</p>
  if (error) return <p role="alert">{error}</p>
  if (!categories.length) return <p role="status">No parts available right now.</p>

  const { name: brand, appliances } = categories.find(item => item.name === selected) ?? categories[0]
  const parts = new Map()
  for (const item of products) {
    if (item.brand !== brand || !item.partCategory) continue
    if (!parts.has(item.appliance)) parts.set(item.appliance, new Map())
    const group = parts.get(item.appliance)
    if (!group.get(item.partCategory)) group.set(item.partCategory, item.image)
  }

  return <div className="catalog-panel">
    <div className="catalog-brands">
      <p className="catalog-caption">Shop by brand</p>
      <div role="group" aria-label="Brands">
        {categories.map(({ name }) => (
          <button key={name} aria-pressed={brand === name} onClick={() => setSelected(name)}>
            <span aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
            {name}
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
    <div className="catalog-options" key={brand}>
      <p className="catalog-caption" aria-live="polite">{brand} parts</p>
      {appliances.map(({ name: appliance }) => (
        <section key={appliance}>
          <button className="catalog-appliance" onClick={() => onSelect({ brand, appliance })}>
            <ApplianceIcon name={appliance} />{appliance}<ArrowUpRight size={16} aria-hidden="true" />
          </button>
          <div className="catalog-parts">
            {Array.from(parts.get(appliance) ?? []).map(([part, image]) => (
              <button key={part} onClick={() => onSelect({ brand, appliance, part })}>
                <img src={imageUrl(image, 96)} alt="" loading="lazy" width="36" height="36"
                  onError={event => { event.currentTarget.hidden = true }} />
                {part}<ChevronRight size={15} aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      ))}
      <button className="catalog-brand-link" onClick={() => onSelect({ brand })}>
        View {brand} parts <ArrowRight size={16} aria-hidden="true" />
      </button>
    </div>
  </div>
}
