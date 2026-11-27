import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BrandMark } from './BrandMark'
import { LinkButton, SmartLink } from './SmartLink'
import { brand } from '../brand'
import { site } from '../site.config'
import type { LinkSpec } from '../config/types'
import { useWallet } from '../hooks/wallet'
import { shortAddress } from '../lib/format'

function WalletButton() {
  const { address, connecting, connect } = useWallet()
  return (
    <button className="button small wallet-button" data-wallet disabled={connecting} onClick={() => void connect()}>
      {address ? shortAddress(address) : 'Connect Phantom'}
    </button>
  )
}

export function Header() {
  const { pathname } = useLocation()
  const ref = useRef<HTMLElement>(null)
  const { primary, groups, cta } = site.nav

  // One dropdown open at a time; Escape closes every header menu.
  useEffect(() => {
    const header = ref.current
    if (!header) return
    const all = [...header.querySelectorAll<HTMLDetailsElement>('.nav-group')]
    const onToggle = (e: Event) => {
      const d = e.currentTarget as HTMLDetailsElement
      if (d.open) all.forEach((g) => g !== d && (g.open = false))
    }
    all.forEach((g) => g.addEventListener('toggle', onToggle))
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') header.querySelectorAll('details').forEach((d) => (d.open = false))
    }
    document.addEventListener('keydown', onKey)
    return () => {
      all.forEach((g) => g.removeEventListener('toggle', onToggle))
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  const link = (l: LinkSpec) => (
    <SmartLink key={l.to} to={l.to} aria-current={pathname === l.to ? 'page' : undefined}>
      {l.label}
    </SmartLink>
  )

  return (
    <header className="header" ref={ref}>
      <Link className="brand" to="/" aria-label={`${brand.name} home`}>
        <BrandMark />
      </Link>
      <nav aria-label="Main navigation">
        {primary.map(link)}
        {groups.map((g) => (
          <details key={g.label} className={`nav-group ${g.links.some((l) => l.to === pathname) ? 'active' : ''}`}>
            <summary>{g.label}</summary>
            <div className="nav-dropdown">{g.links.map(link)}</div>
          </details>
        ))}
      </nav>
      {cta.kind === 'wallet' && <WalletButton />}
      {cta.kind === 'link' && <LinkButton link={cta.link} className="button small header-cta" />}
      <details className="mobile-nav">
        <summary>Menu</summary>
        <nav aria-label="Mobile navigation">
          {[...primary, ...groups.flatMap((g) => g.links)].map((l) => (
            <SmartLink key={l.to} to={l.to}>
              {l.label}
            </SmartLink>
          ))}
        </nav>
      </details>
    </header>
  )
}
