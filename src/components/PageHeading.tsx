import type { ReactNode } from 'react'

/** Standard page heading (title, lede, optional action). */
export function PageHeading({ title, lede, action }: { title: ReactNode; lede: ReactNode; action?: ReactNode }) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{lede}</p>
      </div>
      {action}
    </div>
  )
}

/** Editorial heading with a small label (Examples, Method, Status, Privacy). */
export function EditorialHeading({ label, title, lede }: { label: string; title: string; lede: string }) {
  return (
    <div className="page-heading editorial-heading">
      <div>
        <span className="section-label">{label}</span>
        <h1>{title}</h1>
        <p>{lede}</p>
      </div>
    </div>
  )
}
