import { useEffect, useRef, useState } from 'react'
import { ChevronDown, FileText, HelpCircle, LogOut, Menu, Moon, Search, Settings, ShoppingBag, Sun, UserRound, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import BrandLogo from './BrandLogo'
import CatalogMenu from './home/CatalogMenu'
import useFormValidation from './useFormValidation'
import './home/header.css'

function useHeaderSearch() {
  const input = useRef(null)
  useEffect(() => {
    function shortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        input.current.focus()
        input.current.select()
      }
    }
    document.addEventListener('keydown', shortcut)
    return () => document.removeEventListener('keydown', shortcut)
  }, [])
  return input
}

function HeaderSearch({ search, onSearch }) {
  const input = useHeaderSearch()
  const validation = useFormValidation()
  return <form role="search" {...validation.formProps} className="store-search" onSubmit={event => {
    event.preventDefault()
    if (validation.validate(event.currentTarget)) onSearch(search, true)
  }}>
    <input {...validation.field('search')} required ref={input} type="search" aria-label="Search by model number or part name"
      placeholder="Search part name, brand or model" value={search}
      onChange={event => onSearch(event.target.value)} />
    <button aria-label="Search parts" title="Search parts (Ctrl or Command + K)"><Search size={20} /></button>
    {validation.error('search')}
  </form>
}

function CompanyLinks() {
  return <>
    <NavLink to="/about">About</NavLink>
    <NavLink to="/contact">Contact</NavLink>
  </>
}

function Navigation({ onBrowse }) {
  const [open, setOpen] = useState(false)
  const trigger = useRef(null)
  const nav = useRef(null)
  useEffect(() => {
    if (!open) return
    function outside(event) {
      if (!nav.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  return <nav ref={nav} aria-label="Main" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }} onKeyDown={event => {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      trigger.current.focus()
    }
  }}>
    <NavLink to="/#home">Home</NavLink>
    <button ref={trigger} aria-expanded={open} aria-controls="store-menu" onClick={() => setOpen(!open)}>
      <span className="wide-trigger">Products <ChevronDown size={15} /></span>
      <span className="compact-trigger">{open ? <X /> : <Menu />}<span className="sr-only">Main menu</span></span>
    </button>
    <div id="store-menu" hidden={!open} onClick={event => {
      if (event.target.closest('a')) setOpen(false)
    }}>
      {open && <>
        <div className="compact-links"><NavLink to="/#home">Home</NavLink><CompanyLinks /></div>
        <CatalogMenu onSelect={filters => {
          setOpen(false)
          trigger.current.focus()
          onBrowse(filters)
        }} />
      </>}
    </div>
    <CompanyLinks />
  </nav>
}

function ProfileMenu({ customer, onSignOut }) {
  const [open, setOpen] = useState(false)
  const container = useRef(null)
  const trigger = useRef(null)
  const fullName = customer?.business_name || customer?.fullName || customer?.name || 'Customer'
  const subtitle = customer?.email || customer?.phone || ''

  useEffect(() => {
    if (!open) return
    function onOutside(event) {
      if (container.current && !container.current.contains(event.target)) setOpen(false)
    }
    function onKey(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onOutside)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onOutside)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={container} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for ${fullName}`}
        onClick={() => setOpen(current => !current)}
        className={open ? 'bg-ivory text-olive-700' : ''}
      >
        <UserRound size={21} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+10px)] z-50 w-64 overflow-hidden rounded-2xl border border-earth-200 bg-paper shadow-[0_18px_45px_-16px_rgba(var(--store-ink-rgb),0.28)]"
        >
          <div className="flex items-center gap-3 border-b border-earth-100 px-4 py-3.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-earth-100 text-earth-600">
              <UserRound size={19} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-earth-900">{fullName}</p>
              {subtitle && <p className="mt-0.5 truncate text-[12px] text-earth-500">{subtitle}</p>}
            </div>
          </div>

          <div className="py-1.5">
            <Link
              to="/account?tab=profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="!min-h-0 !w-full !justify-start gap-3 !rounded-none px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-earth-700 transition hover:bg-earth-50 hover:text-earth-950"
            >
              <Settings size={16} className="shrink-0 text-earth-400" />
              Account settings
            </Link>
            <Link
              to="/account?tab=orders"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="!min-h-0 !w-full !justify-start gap-3 !rounded-none px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-earth-700 transition hover:bg-earth-50 hover:text-earth-950"
            >
              <FileText size={16} className="shrink-0 text-earth-400" />
              Order history
            </Link>
            <Link
              to="/contact"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="!min-h-0 !w-full !justify-start gap-3 !rounded-none px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-earth-700 transition hover:bg-earth-50 hover:text-earth-950"
            >
              <HelpCircle size={16} className="shrink-0 text-earth-400" />
              Help
            </Link>
          </div>

          <div className="border-t border-earth-100 py-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                onSignOut?.()
              }}
              className="!min-h-0 !w-full !justify-start gap-3 !rounded-none px-4 py-2.5 text-left text-[12px] font-semibold uppercase tracking-[0.06em] text-earth-700 transition hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut size={16} className="shrink-0 text-earth-400" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Navbar({ customer, onSignOut, cartCount, onCart, search, onSearch, onBrowse, darkMode, onToggleTheme }) {
  return <header className="store-header">
    <div className="store-bar">
      <Link to="/#home" className="store-logo" aria-label="M.S. Enterprises home"><BrandLogo compactOnMobile /></Link>
      <HeaderSearch search={search} onSearch={onSearch} />
      <Navigation onBrowse={onBrowse} />
      <div className="store-tools">
        <button onClick={onToggleTheme} aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button data-cart-target onClick={onCart} aria-label={`Open cart with ${cartCount} items`} className="mr-1">
          <ShoppingBag size={20} /><span aria-hidden="true">{cartCount}</span>
        </button>
        {customer ? (
          <ProfileMenu customer={customer} onSignOut={onSignOut} />
        ) : (
          <Link to="/account" aria-label="Account and orders"><UserRound size={21} /></Link>
        )}
      </div>
    </div>
  </header>
}
