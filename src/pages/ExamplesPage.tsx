import { useState } from 'react'
import { EditorialHeading } from '../components/PageHeading'
import { SmartLink } from '../components/SmartLink'
import type { ExamplesPage as Config } from '../config/types'

/** Tabs + before/after code pair (reference: /examples). */
export function ExamplesPage({ page }: { page: Config }) {
  const [active, setActive] = useState(0)
  const a = page.items[active]
  const sides = [
    { head: page.beforeLabel, code: a.before, to: a.beforeTo, button: page.beforeButton, cls: 'button small secondary' },
    { head: page.afterLabel, code: a.after, to: a.afterTo, button: page.afterButton, cls: 'button small ' },
  ]
  return (
    <div className="wrap page">
      <EditorialHeading {...page.heading} />
      <div className="specimen-tabs" role="group" aria-label="Choose example">
        {page.items.map((e, i) => (
          <button key={e.label} className="specimen-tab" aria-pressed={i === active} onClick={() => setActive(i)}>
            {e.label}
          </button>
        ))}
      </div>
      <div id="specimen-detail">
        <section className="specimen-detail">
          <div className="specimen-title">
            <h2>{a.title}</h2>
            <p>{a.note}</p>
          </div>
          <div className="specimen-pair">
            {sides.map((s) => (
              <article key={s.head}>
                <div className="specimen-codehead">
                  <span>{s.head}</span>
                  <code>{a.file}</code>
                </div>
                <pre>
                  <code>{s.code}</code>
                </pre>
                {s.to && (
                  <SmartLink className={s.cls} to={s.to}>
                    {s.button}
                  </SmartLink>
                )}
              </article>
            ))}
          </div>
        </section>
      </div>
      <p className="example-footnote">{page.footnote}</p>
    </div>
  )
}
