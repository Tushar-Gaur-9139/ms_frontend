import { ChevronRight, History, LogOut, ShoppingBag, Truck, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

export default function AccountLayout({
  active = 'My profile',
  customer = null,
  orders = [],
  cartCount = 0,
  onSelectTab,
  onSignOut,
  children,
}) {
  const navigate = useNavigate()
  const activeOrdersCount = orders.filter(order => order.status !== 'delivered').length
  const fullName = customer?.fullName || customer?.name || ''
  const firstName = fullName ? fullName.split(' ')[0] : ''

  const tabs = [
    { label: 'My profile', icon: UserRound, count: null, to: '/account?tab=profile' },
    { label: 'Current order', icon: Truck, count: activeOrdersCount || null, to: '/account?tab=current' },
    { label: 'Order history', icon: History, count: orders.length || null, to: '/account?tab=orders' },
    { label: 'My cart', icon: ShoppingBag, count: cartCount || null, to: '/account?tab=cart' },
  ]

  function handleTab(tab) {
    if (onSelectTab) {
      onSelectTab(tab.label)
      return
    }
    navigate(tab.to)
  }

  return (
    <div className="min-h-[calc(100svh-72px)] bg-ivory lg:flex">
      <aside className="border-b border-earth-200 bg-paper p-3 lg:sticky lg:top-[72px] lg:flex lg:h-[calc(100svh-72px)] lg:w-[250px] lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r lg:p-4">
        <p className="px-3 pb-2 pt-1 text-caption font-bold tracking-[0.16em] text-earth-400">ACCOUNT MENU</p>
        <nav aria-label="Account sections" className="grid grid-cols-1 gap-1 min-[420px]:grid-cols-2 md:grid-cols-4 lg:grid-cols-1">
          {tabs.map(tab => {
            const Icon = tab.icon
            const isActive = active === tab.label
            return (
              <button
                key={tab.label}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleTab(tab)}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-meta font-semibold transition ${isActive ? 'bg-olive-900 text-white shadow-sm' : 'text-earth-700 hover:bg-earth-50 hover:text-earth-950'}`}
              >
                <Icon size={16} className={`shrink-0 ${isActive ? 'text-olive-200' : 'text-earth-400'}`} />
                <span className="flex-1 truncate">{tab.label}</span>
                {tab.count && (
                  <span className={`grid h-5 min-w-5 shrink-0 place-items-center rounded-full px-1.5 text-[11px] font-bold ${isActive ? 'bg-white/20 text-white' : 'bg-earth-100 text-earth-600'}`}>
                    {tab.count}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
        {onSignOut && (
          <div className="mt-3 border-t border-earth-100 pt-3 lg:mt-auto">
            <button
              type="button"
              onClick={onSignOut}
              className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-meta font-semibold text-rose-600 transition hover:bg-rose-50"
            >
              <LogOut size={16} className="shrink-0" /> Sign out
            </button>
          </div>
        )}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-b border-earth-200 bg-paper px-5 py-3.5 sm:px-8 lg:sticky lg:top-[72px] lg:z-30 lg:px-10">
          <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-medium text-earth-500">
                <Link to="/" className="transition hover:text-olive-700">Home</Link>
                <ChevronRight size={12} className="text-earth-300" />
                <span className="font-semibold text-earth-800">My account</span>
              </nav>
              <div className="mt-1">
                <h1 className="text-lg font-semibold tracking-tight text-earth-900 sm:text-xl">
                  {firstName ? `Hello, ${firstName}.` : 'My account'}
                </h1>
              </div>
            </div>
          </div>
        </div>

        <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
          <div className="mx-auto w-full max-w-[1100px]">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
