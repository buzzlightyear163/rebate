import { useState } from 'react'
import { brand } from '../brand'

export function TokenStrip() {
  const [message, setMessage] = useState('')
  const { address } = brand.token
  if (!address) return null
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address)
      setMessage('Address copied.')
    } catch {
      setMessage('Copy unavailable. Select the address to copy it.')
    }
  }
  return (
    <section className="token-strip" aria-label={`${brand.name} token address`}>
      <strong>{brand.name} token</strong>
      <code>{address}</code>
      <button type="button" data-copy-token onClick={copy}>
        Copy CA
      </button>
      <a href={brand.token.url(address)} target="_blank" rel="noopener noreferrer">
        {brand.token.linkLabel}
      </a>
      <span className="token-message" role="status">
        {message}
      </span>
    </section>
  )
}
