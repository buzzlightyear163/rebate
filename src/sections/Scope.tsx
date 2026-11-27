import { Lines } from '../components/Rich'
import { LinkButton } from '../components/SmartLink'
import type { ScopeConfig } from '../config/types'

export function Scope({ s }: { s: ScopeConfig }) {
  return (
    <section className="scope-section wrap">
      <div className="scope-copy">
        <p className="section-note">{s.note}</p>
        <h2>
          <Lines lines={s.title} />
        </h2>
        <p>{s.body}</p>
        {s.cta && <LinkButton link={s.cta} className="button secondary" />}
      </div>
      <div className="scope-notes">
        {s.notes.map((n) => (
          <div key={n.title}>
            <span>{n.title}</span>
            <p>{n.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
