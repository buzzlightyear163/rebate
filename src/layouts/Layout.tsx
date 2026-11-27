import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Ambient } from '../components/Ambient'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { brand } from '../brand'
import { useMotion } from '../hooks/useMotion'
import { useWallet } from '../hooks/wallet'

export function Layout({ titles }: { titles: Record<string, string> }) {
  const location = useLocation()
  const { pathname } = location
  const landing = pathname === '/'
  const { notice } = useWallet()
  const prev = useRef(location)

  // Every navigation starts at the top, except in-page #anchors.
  useEffect(() => {
    const p = prev.current
    prev.current = location
    if (p !== location && p.pathname === location.pathname && p.search === location.search && p.hash !== location.hash) return
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [location])

  useEffect(() => {
    const match = titles[pathname] ?? Object.entries(titles).find(([p]) => p.endsWith('/*') && pathname.startsWith(p.slice(0, -1)))?.[1]
    document.title = `${brand.name} | ${landing ? brand.homeTitle : match || 'Not found'}`
  }, [pathname, landing, titles])

  const viewKey = pathname + location.search
  useMotion(viewKey)

  return (
    <>
      <Header key={`h-${viewKey}`} />
      <main id="main" key={viewKey} className={landing ? 'landing' : 'light'} tabIndex={-1}>
        {!landing && <Ambient />}
        <Outlet />
      </main>
      <Footer landing={landing} />
      <div id="wallet-notice" className="wallet-notice" role="status">
        {notice}
      </div>
    </>
  )
}
