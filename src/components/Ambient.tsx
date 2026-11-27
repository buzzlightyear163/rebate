/** Decorative flowing lines behind interior pages. */
export function Ambient() {
  return (
    <div className="ambient motion" aria-hidden="true">
      <svg viewBox="0 0 260 500">
        <path d="M250-50V70c0 100-180 100-180 210v220M220-50V70c0 85-180 100-180 210v220M190-50V70c0 70-180 100-180 210v220" />
        <path className="ambient-trace" d="M220-50V70c0 85-180 100-180 210v220" />
      </svg>
    </div>
  )
}
