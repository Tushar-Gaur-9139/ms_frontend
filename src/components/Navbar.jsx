import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Menu, Moon, Search, ShoppingBag, Sun, UserRound, X } from 'lucide-react'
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

export default function Navbar({ cartCount, onCart, search, onSearch, onBrowse, darkMode, onToggleTheme }) {
  return <header className="store-header">
    <div className="store-bar">
      <Link to="/#home" className="store-logo" aria-label="M.S. Enterprises home"><BrandLogo compactOnMobile /></Link>
      <HeaderSearch search={search} onSearch={onSearch} />
      <Navigation onBrowse={onBrowse} />
      <div className="store-tools">
        <button onClick={onToggleTheme} aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <Link to="/account" aria-label="Account and orders"><UserRound size={21} /></Link>
        <button data-cart-target onClick={onCart} aria-label={`Open cart with ${cartCount} items`}>
          <ShoppingBag size={20} /><span aria-hidden="true">{cartCount}</span>
        </button>
      </div>
    </div>
  </header>
}
