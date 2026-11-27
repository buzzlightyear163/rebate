import { EditorialHeading } from '../components/PageHeading'
import { LinkButton } from '../components/SmartLink'
import type { StepsPage as Config } from '../config/types'

/** Numbered ledger (reference: /method). */
export function StepsPage({ page }: { page: Config }) {
  return (
    <div className="wrap page">
      <EditorialHeading {...page.heading} />
      <div className="method-ledger">
        {page.steps.map((s, i) => (
          <article className="method-step" key={s.title}>
            <span className="method-index">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <span className="section-label">{s.label}</span>
              <h2>{s.title}</h2>
              <p>{s.body}</p>
            </div>
          </article>
        ))}
      </div>
      {page.bottom && (
        <div className="method-bottom">
          <h2>{page.bottom.title}</h2>
          <p>{page.bottom.body}</p>
          {page.bottom.cta && <LinkButton link={page.bottom.cta} className="button secondary" />}
        </div>
      )}
    </div>
  )
}
