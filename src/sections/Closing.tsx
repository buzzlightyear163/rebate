import { Aperture } from '../components/Aperture'
import { Lines } from '../components/Rich'
import { LinkButton } from '../components/SmartLink'
import type { ClosingConfig } from '../config/types'

export function Closing({ c, lensMark }: { c: ClosingConfig; lensMark: string }) {
  return (
    <section className="studio-closing">
      <div className="wrap">
        <div>
          <h2>
            <Lines lines={c.title} />
          </h2>
          <LinkButton link={c.cta} className="button" />
        </div>
        <div className="closing-aperture motion" aria-hidden="true">
          <Aperture mark={lensMark} />
        </div>
      </div>
    </section>
  )
}
