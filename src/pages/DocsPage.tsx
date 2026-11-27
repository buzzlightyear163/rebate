import { PageHeading } from '../components/PageHeading'
import { Rich } from '../components/Rich'
import { SmartLink } from '../components/SmartLink'
import type { DocBlock, DocsPage as Config } from '../config/types'

function Block({ b }: { b: DocBlock }) {
  if (typeof b === 'string')
    return (
      <p>
        <Rich text={b} />
      </p>
    )
  if ('code' in b)
    return (
      <pre>
        <code>{b.code}</code>
      </pre>
    )
  if ('dl' in b)
    return (
      <dl>
        {b.dl.map(([dt, dd]) => (
          <div key={dt}>
            <dt>{dt}</dt>
            <dd>{dd}</dd>
          </div>
        ))}
      </dl>
    )
  return (
    <SmartLink className="quiet" to={b.link.to}>
      {b.link.label}
    </SmartLink>
  )
}

/** Sidebar + prose sections (reference: /docs). */
export function DocsPage({ page }: { page: Config }) {
  return (
    <div className="wrap page">
      <PageHeading title={page.heading.title} lede={page.heading.lede} />
      <div className="docs-layout">
        <aside>
          <nav aria-label="Documentation">
            {page.sections.map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                {s.nav}
              </a>
            ))}
          </nav>
        </aside>
        <article className="prose">
          {page.sections.map((s) => (
            <section id={s.id} key={s.id}>
              <h2>{s.title}</h2>
              {s.body.map((b, i) => (
                <Block key={i} b={b} />
              ))}
            </section>
          ))}
        </article>
      </div>
    </div>
  )
}
