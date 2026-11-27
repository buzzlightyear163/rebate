import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from './Icon'
import type { LinkSpec } from '../config/types'

/** "/path" → router Link, "#id" → anchor, "http…" → new tab. */
export function SmartLink({ to, className, children, ...rest }: { to: string; className?: string; children: ReactNode; 'aria-current'?: 'page' }) {
  if (/^https?:/.test(to))
    return (
      <a href={to} className={className} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    )
  if (to.startsWith('#'))
    return (
      <a href={to} className={className} {...rest}>
        {children}
      </a>
    )
  return (
    <Link to={to} className={className} {...rest}>
      {children}
    </Link>
  )
}

/** Link with optional trailing icon (buttons). */
export function LinkButton({ link, className }: { link: LinkSpec; className?: string }) {
  return (
    <SmartLink to={link.to} className={className}>
      {link.icon ? (
        <>
          {link.label} <Icon name={link.icon} />
        </>
      ) : (
        link.label
      )}
    </SmartLink>
  )
}
