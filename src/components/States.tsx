import { Link } from 'react-router-dom'
import { PageHeading } from './PageHeading'

/** Skeleton view while data loads. */
export function Loading({ title, lede = 'Reading your browser workspace…' }: { title: string; lede?: string }) {
  return (
    <div className="wrap page">
      <PageHeading title={title} lede={lede} />
      <div className="skeleton" aria-label="Loading"></div>
    </div>
  )
}

/** Error / not-found view. */
export function ErrorView({ message, cta = { label: 'Back to home', to: '/' } }: { message: string; cta?: { label: string; to: string } }) {
  return (
    <div className="wrap page">
      <PageHeading title="Could not open this view." lede={message} />
      <Link className="button" to={cta.to}>
        {cta.label}
      </Link>
    </div>
  )
}
