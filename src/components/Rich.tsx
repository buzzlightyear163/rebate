import { Fragment, type ReactNode } from 'react'
import { SmartLink } from './SmartLink'

const TOKEN = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g

/** Inline mini-markup: `code`, **bold**, [label](/path | #id | https://…). */
export function Rich({ text }: { text: string }) {
  const parts = text.split(TOKEN).filter(Boolean)
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('`') && p.endsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>
        if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>
        const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p)
        if (m)
          return (
            <SmartLink key={i} to={m[2]}>
              {m[1]}
            </SmartLink>
          )
        return <Fragment key={i}>{p}</Fragment>
      })}
    </>
  )
}

/** Lines joined with <br/> (each line accepts the same mini-markup as Rich, e.g. **accent**). */
export function Lines({ lines }: { lines: string[] }): ReactNode {
  return lines.map((l, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      <Rich text={l} />
    </Fragment>
  ))
}

/** Code line where **kw** becomes <b>kw</b> (stage slip). */
export function CodeLine({ line }: { line: string }) {
  return (
    <>
      {line.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((p, i) => (p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : <Fragment key={i}>{p}</Fragment>))}
    </>
  )
}
