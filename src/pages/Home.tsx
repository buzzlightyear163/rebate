import { Closing } from '../sections/Closing'
import { Hero } from '../sections/Hero'
import { Scope } from '../sections/Scope'
import { Specimen } from '../sections/Specimen'
import { Story } from '../sections/Story'
import { site, defaultLensMark } from '../site.config'

export function Home() {
  const h = site.home
  const mark = h.stage?.lensMark ?? defaultLensMark
  return (
    <>
      {h.sections.map((s) => {
        if (s === 'hero') return <Hero key={s} hero={h.hero} stage={h.stage} />
        if (s === 'story' && h.story) return <Story key={s} story={h.story} />
        if (s === 'specimen' && h.specimen) return <Specimen key={s} s={h.specimen} />
        if (s === 'scope' && h.scope) return <Scope key={s} s={h.scope} />
        if (s === 'closing' && h.closing) return <Closing key={s} c={h.closing} lensMark={mark} />
        return null
      })}
    </>
  )
}
