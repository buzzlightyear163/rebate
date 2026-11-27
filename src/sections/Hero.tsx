import { Fragment, useEffect, useRef } from 'react'
import { Aperture } from '../components/Aperture'
import { Icon } from '../components/Icon'
import { CodeLine, Lines } from '../components/Rich'
import { LinkButton, SmartLink } from '../components/SmartLink'
import { TokenStrip } from '../components/TokenStrip'
import type { HeroConfig, StageConfig } from '../config/types'

export function Hero({ hero, stage }: { hero: HeroConfig; stage?: StageConfig }) {
  return (
    <section className="studio-hero">
      <div className="hero-heading wrap">
        <div>
          <p className="opening-note">
            <span></span> {hero.note}
          </p>
          <h1>
            <Lines lines={hero.title} />
          </h1>
        </div>
        <div className="hero-intent">
          <p>
            <Lines lines={[hero.intro[0], hero.intro.slice(1).join(' ')].filter(Boolean)} />
          </p>
          <LinkButton link={hero.primary} className="button" />
          {hero.secondary && (
            <SmartLink to={hero.secondary.to} className="quiet">
              {hero.secondary.label}
            </SmartLink>
          )}
        </div>
      </div>
      {hero.showToken && (
        <div className="wrap token-home">
          <TokenStrip />
        </div>
      )}
      {stage && <Stage stage={stage} />}
    </section>
  )
}

function Stage({ stage }: { stage: StageConfig }) {
  const { source, evidence } = stage
  return (
    <div className="optical-stage motion" aria-label={stage.ariaLabel}>
      <div className="stage-grid" aria-hidden="true"></div>
      <div className="stage-baseline" aria-hidden="true"></div>
      <div className="source-feed">
        <div className="feed-caption">
          {source.caption} <Icon name={source.icon} />
        </div>
        <div className="source-slip">
          <span>{source.file}</span>
          <code>
            {source.lines.map((l, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                <CodeLine line={l} />
              </Fragment>
            ))}
          </code>
          <div className="feed-line"></div>
        </div>
        <div className="ghost-slip" aria-hidden="true">
          {source.ghost}
        </div>
      </div>
      <div className="optical-core">
        <Aperture mark={stage.lensMark} />
      </div>
      <div className="evidence-output">
        <div className="feed-caption">
          {evidence.caption} <Icon name={evidence.icon} />
        </div>
        <div className="evidence-slip">
          <div className="finding-pin">
            <Icon name="scan" /> {evidence.pin}
          </div>
          <h2>
            <Lines lines={evidence.title} />
          </h2>
          <p>
            <Lines lines={evidence.body} />
          </p>
          {evidence.action && <LinkButton link={evidence.action} className="text-button" />}
        </div>
      </div>
      <div className="inspection-rail" aria-hidden="true">
        <span></span>
      </div>
      <div className="stage-label">
        <span className="diagram-legend">{stage.legend[0]}</span>
        <span>{stage.legend[1]}</span>
        <span>{stage.legend[2]}</span>
      </div>
      {stage.returnLoop && <ReturnLoop label={stage.returnLoop.label} />}
    </div>
  )
}

/**
 * Return loop (config: stage.returnLoop). A dot leaves the source slip, passes through the lens,
 * lands on the evidence slip and travels back under the stage to where it started.
 */
function ReturnLoop({ label }: { label: string }) {
  const svg = useRef<SVGSVGElement>(null)
  const chip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = svg.current
    const stage = el?.parentElement
    if (!el || !stage) return
    const src = stage.querySelector<HTMLElement>('.source-slip')
    const core = stage.querySelector<HTMLElement>('.optical-core')
    const ev = stage.querySelector<HTMLElement>('.evidence-slip')
    const [pIn, pOut, pRet] = ['.loop-in', '.loop-out', '.loop-ret'].map((q) => el.querySelector<SVGPathElement>(q)!)
    const dots = [...el.querySelectorAll<SVGGElement>('.loop-dot')]
    if (!src || !core || !ev) return
    let L1 = 0, L2 = 0, L3 = 0
    const box = (n: HTMLElement) => {
      const s = stage.getBoundingClientRect(), r = n.getBoundingClientRect()
      return { l: r.left - s.left, r: r.right - s.left, t: r.top - s.top, b: r.bottom - s.top, cx: (r.left + r.right) / 2 - s.left, cy: (r.top + r.bottom) / 2 - s.top, h: r.height }
    }
    const layout = () => {
      const S = stage.getBoundingClientRect()
      el.setAttribute('viewBox', `0 0 ${S.width} ${S.height}`)
      const a = box(src), c = box(core), e = box(ev)
      const row = Math.abs(a.cy - c.cy) < c.h / 2
      if (row) {
        const y = c.cy
        pIn.setAttribute('d', `M${a.r} ${y} L${c.cx} ${y}`)
        pOut.setAttribute('d', `M${c.cx} ${y} L${e.l} ${y}`)
        const low = Math.min(S.height - 58, Math.max(a.b, e.b) + 56)
        pRet.setAttribute('d', `M${e.cx} ${e.b} C${e.cx} ${low} ${e.cx - 80} ${low} ${c.cx} ${low} S${a.cx} ${low} ${a.cx} ${a.b}`)
        if (chip.current) Object.assign(chip.current.style, { left: `${c.cx}px`, top: `${low}px`, right: 'auto' })
      } else {
        // Stacked (mobile): back along the left edge, from the evidence slip up to the source slip.
        const x = 14
        pIn.setAttribute('d', `M${a.cx} ${a.b} L${c.cx} ${c.cy}`)
        pOut.setAttribute('d', `M${c.cx} ${c.cy} L${e.cx} ${e.t}`)
        pRet.setAttribute('d', `M${e.l} ${e.cy} C${x} ${e.cy} ${x} ${e.cy} ${x} ${e.cy - 40} L${x} ${a.b + 40} C${x} ${a.b} ${x} ${a.b} ${a.l + 24} ${a.b}`)
      }
      L1 = pIn.getTotalLength()
      L2 = pOut.getTotalLength()
      L3 = pRet.getTotalLength()
    }
    layout()
    const ro = new ResizeObserver(layout)
    ro.observe(stage)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dots.forEach((d) => d.setAttribute('opacity', '0'))
      return () => ro.disconnect()
    }
    let visible = true
    const io = new IntersectionObserver(([x]) => (visible = x.isIntersecting))
    io.observe(stage)
    const last = dots.map(() => -1)
    const t0 = performance.now()
    let raf = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!visible || !L1) return
      const T = L1 + L2 + L3
      const base = ((now - t0) / 1000) * 110
      dots.forEach((d, i) => {
        const s = (base + (i * T) / dots.length) % T
        let p: DOMPoint, seg: number
        if (s < L1) (p = pIn.getPointAtLength(s)), (seg = 0)
        else if (s < L1 + L2) (p = pOut.getPointAtLength(s - L1)), (seg = 1)
        else (p = pRet.getPointAtLength(s - L1 - L2)), (seg = 2)
        d.setAttribute('transform', `translate(${p.x} ${p.y})`)
        d.setAttribute('opacity', String(Math.min(1, Math.min(s, T - s) / 40)))
        d.classList.toggle('is-back', seg > 0)
        if (seg !== last[i]) {
          if (seg === 1) {
            core.classList.add('flash')
            window.setTimeout(() => core.classList.remove('flash'), 280)
          }
          if (seg === 2) {
            ev.classList.remove('landed')
            void ev.offsetWidth
            ev.classList.add('landed')
          }
          last[i] = seg
        }
      })
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [])
  return (
    <>
      <svg ref={svg} className="return-loop" aria-hidden="true">
        <path className="loop-in" />
        <path className="loop-out" />
        <path className="loop-ret" />
        {[0, 1, 2, 3].map((i) => (
          <g className="loop-dot" key={i} opacity="0">
            <circle className="halo" r="11" />
            <circle className="core" r="5.5" />
          </g>
        ))}
      </svg>
      <div ref={chip} className="return-chip" aria-hidden="true">
        <Icon name="return" /> {label}
      </div>
    </>
  )
}
