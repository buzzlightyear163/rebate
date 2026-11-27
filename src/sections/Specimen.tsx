import { useState } from 'react'
import { Icon } from '../components/Icon'
import { Lines } from '../components/Rich'
import { LinkButton } from '../components/SmartLink'
import type { SpecimenConfig } from '../config/types'

export function Specimen({ s }: { s: SpecimenConfig }) {
  const [after, setAfter] = useState(false)
  const side = after ? s.after : s.before
  return (
    <section className="specimen-section">
      <div className="wrap specimen-layout">
        <div className="specimen-intro">
          <p className="section-note">{s.note}</p>
          <h2>
            <Lines lines={s.title} />
          </h2>
          <p>{s.body}</p>
          <div className="specimen-switch" role="group" aria-label="Choose sample">
            <button data-specimen="original" aria-pressed={!after} onClick={() => setAfter(false)}>
              {s.toggle[0]}
            </button>
            <button data-specimen="repaired" aria-pressed={after} onClick={() => setAfter(true)}>
              {s.toggle[1]}
            </button>
          </div>
          {side.to ? (
            <LinkButton link={{ label: s.ctaLabel, to: side.to, icon: 'arrow' }} className="button" />
          ) : null}
        </div>
        <div className={`specimen-paper${after ? ' is-repaired' : ''}`}>
          <div className="specimen-toolbar">
            <span>
              <Icon name="code" /> {s.file}
            </span>
            <span>{s.badge}</span>
          </div>
          <pre>
            <code id="specimen-code">{side.code}</code>
          </pre>
          <div className="specimen-note" id="specimen-note">
            {side.note}
          </div>
          <div className="paper-tabs" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
    </section>
  )
}
