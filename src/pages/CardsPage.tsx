import { PageHeading } from '../components/PageHeading'
import { Lines, Rich } from '../components/Rich'
import { LinkButton } from '../components/SmartLink'
import type { CardsPage as Config } from '../config/types'

/** Sticky aside + list of cards with pills (reference: /rules). */
export function CardsPage({ page }: { page: Config }) {
  return (
    <div className="wrap page">
      <PageHeading title={page.heading.title} lede={page.heading.lede} />
      <div className="rule-layout">
        <aside>
          <p>{page.aside.kicker}</p>
          <h2>
            <Lines lines={page.aside.title} />
          </h2>
          <p>{page.aside.body}</p>
          {page.aside.cta && <LinkButton link={page.aside.cta} className="button small" />}
        </aside>
        <div className="rule-list">
          {page.cards.map((c) => (
            <article id={c.id} key={c.id}>
              <div>
                <span className={`pill ${c.tone ?? ''}`}>{c.pill}</span>
                {c.code && <code>{c.code}</code>}
              </div>
              <h2>{c.title}</h2>
              <p>
                <Rich text={c.body} />
              </p>
              {c.subtitle && <h3>{c.subtitle}</h3>}
              {c.subbody && (
                <p>
                  <Rich text={c.subbody} />
                </p>
              )}
              {c.limit && (
                <p className="rule-limit">
                  <strong>Limit:</strong> {c.limit}
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
