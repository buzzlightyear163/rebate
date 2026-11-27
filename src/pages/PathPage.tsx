import { EditorialHeading } from '../components/PageHeading'
import { Rich } from '../components/Rich'
import { LinkButton } from '../components/SmartLink'
import type { PathPage as Config } from '../config/types'

/** Four numbered cards + a closing panel (reference: /privacy). */
export function PathPage({ page }: { page: Config }) {
  return (
    <div className="wrap page">
      <EditorialHeading {...page.heading} />
      <div className="privacy-path">
        {page.cards.map((c) => (
          <article key={c.title}>
            <span className="section-label">{c.label}</span>
            <h2>{c.title}</h2>
            <p>
              <Rich text={c.body} />
            </p>
          </article>
        ))}
      </div>
      {page.panel && (
        <section className="privacy-cookie">
          <h2>{page.panel.title}</h2>
          {page.panel.paragraphs.map((p, i) => (
            <p key={i}>
              <Rich text={p} />
            </p>
          ))}
          {page.panel.cta && <LinkButton link={page.panel.cta} className="button secondary" />}
        </section>
      )}
    </div>
  )
}
