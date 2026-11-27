/** The inspection-lens illustration (hero core and closing section). */
export function Aperture({ mark }: { mark: string }) {
  return (
    <svg className="aperture-svg" viewBox="0 0 420 420" aria-hidden="true">
      <circle className="outer-track" cx="210" cy="210" r="199" />
      <circle className="aperture-ticks" cx="210" cy="210" r="187" />
      <g className="aperture-ring">
        <circle cx="210" cy="210" r="169" />
        <path d="M210 41A169 169 0 0 1 379 210M210 379A169 169 0 0 1 41 210" />
        <circle className="ring-pin" cx="210" cy="41" r="5" />
        <circle className="ring-pin" cx="210" cy="379" r="5" />
      </g>
      <g className="aperture-blades">
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 60} 210 210)`} d="M210 62C282 62 335 106 354 169L255 147L210 210L169 139Z" />
        ))}
      </g>
      <circle className="lens-window" cx="210" cy="210" r="74" />
      <path className="lens-cross" d="M210 124v20m0 132v20m-86-86h20m132 0h20" />
      <path className="lens-mark" fillRule="evenodd" d={mark} />
    </svg>
  )
}
