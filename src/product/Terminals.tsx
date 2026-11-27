import { useState } from 'react'
import { PageHeading } from '../components/PageHeading'
import { Icon } from '../components/Icon'
import { showToast } from '../lib/toast'
import { configUpdated, feeWalletCount, terminals } from './lib/fees'
import { TermLogo } from './TermLogo'

export function Terminals() {
  const [q, setQ] = useState('')
  const list = terminals.filter((t) => !q || (t.name + t.kind + t.fee_wallets.join(' ')).toLowerCase().includes(q.toLowerCase()))
  const copy = async (w: string) => {
    try {
      await navigator.clipboard.writeText(w)
      showToast('Address copied.')
    } catch {
      showToast('Copy unavailable. Select the address to copy it.')
    }
  }
  return (
    <div className="wrap page">
      <PageHeading
        title="Every fee wallet, listed."
        lede={`${terminals.length} terminals and bots, ${feeWalletCount} fee wallets. A fee only counts when your address sent it to one of these. List updated ${configUpdated}.`}
      />
      <div className="terminal-search">
        <input placeholder="Search a terminal or paste a fee wallet" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search terminals" />
      </div>
      <div className="terminal-list">
        {list.map((t) => (
          <details className="finding terminal-item" key={t.id}>
            <summary>
              <TermLogo id={t.id} />
              <strong>{t.name}</strong>
              <span className="pill">{t.kind}</span>
              <span className="location">{t.fee_wallets.length} fee wallets</span>
            </summary>
            <div className="finding-body">
              <ul className="wallet-list">
                {t.fee_wallets.map((w) => (
                  <li key={w}>
                    <code>{w}</code>
                    <button className="icon-button" aria-label="Copy address" onClick={() => void copy(w)}>
                      <Icon name="copy" />
                    </button>
                  </li>
                ))}
              </ul>
              {t.source && <p className="micro">Source: {t.source}</p>}
            </div>
          </details>
        ))}
        {!list.length && (
          <div className="empty">
            <h3>No match.</h3>
            <p>That wallet is not on the list. Fees sent to it are not counted.</p>
          </div>
        )}
      </div>
    </div>
  )
}
