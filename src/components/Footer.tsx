import { Link } from 'react-router-dom'
import { BrandMark } from './BrandMark'
import { Icon } from './Icon'
import { SmartLink } from './SmartLink'
import { TokenStrip } from './TokenStrip'
import { brand } from '../brand'
import { site } from '../site.config'

export function Footer({ landing }: { landing: boolean }) {
  const f = site.footer
  return (
    <footer className="studio-footer">
      <div className="footer-index">
        <div className="footer-purpose">
          <Link className="brand" to="/">
            <BrandMark />
          </Link>
          <p>{f.purpose}</p>
          {f.cta && (
            <SmartLink className="quiet" to={f.cta.to}>
              {f.cta.label}
            </SmartLink>
          )}
        </div>
        {f.columns.map((c) => (
          <nav aria-label={`Footer ${c.title.toLowerCase()}`} key={c.title}>
            <h2>{c.title}</h2>
            {c.links.map((l) => (
              <SmartLink key={l.to + l.label} to={l.to}>
                {l.label}
              </SmartLink>
            ))}
          </nav>
        ))}
      </div>
      <TokenStrip />
      {f.assurance && (
        <div className="footer-assurance">
          <Icon name={f.assurance.icon} />
          <p>{f.assurance.text}</p>
        </div>
      )}
      {landing && f.wordmark && (
        <div className="footer-wordmark" aria-hidden="true" style={{ ['--wm-scale' as string]: Math.min(1, 6.4 / Math.max(brand.name.length, 1)).toFixed(3) }}>
          {brand.name}
          <span>✳</span>
        </div>
      )}
      <div className="footer-bottom">
        <span>{f.bottom}</span>
        <a href="#main">Back to top ↑</a>
      </div>
    </footer>
  )
}
