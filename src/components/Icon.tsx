export type IconName = 'arrow' | 'scan' | 'compare' | 'proof' | 'code' | 'copy' | 'check' | 'close' | 'wallet' | 'return'

const paths: Record<IconName, JSX.Element> = {
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  scan: <path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M7 12h10" />,
  compare: <path d="M8 3v18m8-18v18M3 7h10m-2 10h10" />,
  proof: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 14l2 2 5-5" />,
  code: <path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16" />,
  copy: (
    <>
      <rect x="8" y="8" width="12" height="13" rx="2" />
      <path d="M15 8V3H3v12h5" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  wallet: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M16 12.5h2M6 6l9-3 1 3" />
    </>
  ),
  return: <path d="M20 12a8 8 0 1 1-2.4-5.7M20 3.5v4.8h-4.8" />,
}

/** Stroke icon set used across the reference (24px grid, 1.6 stroke). */
export function Icon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name] ?? paths.scan}
    </svg>
  )
}
