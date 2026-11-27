import { byId } from './lib/fees'

/** Terminal logo from its website (favicon) drawn over its short letters, which show if the logo can't load. */
export function TermLogo({ id }: { id: string }) {
  const t = byId.get(id)
  const bg = t?.domain ? { backgroundImage: `url("https://www.google.com/s2/favicons?domain=${encodeURIComponent(t.domain)}&sz=64")` } : undefined
  return (
    <span className="term-logo" aria-hidden="true">
      {t?.short || '?'}
      {bg && <i style={bg}></i>}
    </span>
  )
}
