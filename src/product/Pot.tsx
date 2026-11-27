import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { brand } from '../brand'
import { Icon } from '../components/Icon'
import { PageHeading } from '../components/PageHeading'
import { formatReading, shortAddress } from '../lib/format'
import { countdown, currentPeriod, readPot, type PotReading } from './lib/chain'
import { rebateRules } from './settings'

const solscan = (a: string) => `https://solscan.io/account/${a}`
const day = (ms: number) => new Date(ms).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })

export function Pot() {
  const [pot, setPot] = useState<PotReading | null>(null)
  const [err, setErr] = useState('')
  const [, tick] = useState(0)
  const period = currentPeriod()

  useEffect(() => {
    let alive = true
    const load = () =>
      readPot()
        .then((p) => alive && (setPot(p), setErr('')))
        .catch(() => alive && setErr('The pot could not be read right now. It refreshes every minute.'))
    void load()
    const a = window.setInterval(load, 60000)
    const b = window.setInterval(() => tick((x) => x + 1), 20000)
    return () => {
      alive = false
      window.clearInterval(a)
      window.clearInterval(b)
    }
  }, [])

  const progress = Math.min(1, (Date.now() - period.start) / (period.end - period.start))

  return (
    <div className="wrap page">
      <PageHeading
        title="This week's pot."
        lede={`Filled by ${brand.name}'s own Raydium LaunchLab platform fees. Read live from the chain, split by the formula below.`}
        action={
          <Link className="button" to="/check">
            Check my fees <Icon name="arrow" />
          </Link>
        }
      />

      <div className="report-summary pot-summary">
        <div>
          <span className="reading-number">{pot?.on ? pot.totalSol.toFixed(3) : '—'}</span>
          <span>
            SOL in the pot
            <br />
            <small>{pot?.on ? `read ${formatReading(pot.readAt)}` : err || (pot ? 'not connected on this site yet' : 'reading…')}</small>
          </span>
        </div>
        <div className="period-meter">
          <span>
            <strong>Week {period.week}</strong> · {day(period.start)} → {day(period.end)} (UTC)
          </span>
          <div className="meter" aria-hidden="true">
            <i style={{ width: `${progress * 100}%` }}></i>
          </div>
          <small>Closes in {countdown(period.end)}</small>
        </div>
      </div>

      {pot && !pot.on && (
        <div className="callout">
          The pot reads from {brand.name}'s LaunchLab platform config. It is not connected on this site yet, so nothing is shown rather than a made-up number.
        </div>
      )}

      <div className="report-grid">
        <div>
          <div className="pane-heading">
            <h2>Where the pot comes from</h2>
            <span className="pill">On-chain</span>
          </div>
          <div className="status-ledger pot-ledger">
            <article className="service-reading">
              <h3>Unclaimed platform fees</h3>
              <p className="pot-value">{pot?.on ? `${pot.unclaimedSol.toFixed(4)} SOL` : '—'}</p>
              <p>Every {brand.ticker} trade on its LaunchLab curve pays a platform fee into this vault.</p>
              {pot?.vault && (
                <a className="quiet" href={solscan(pot.vault)} target="_blank" rel="noopener noreferrer">
                  Vault {shortAddress(pot.vault)} ↗
                </a>
              )}
            </article>
            <article className="service-reading">
              <h3>Pot wallet</h3>
              <p className="pot-value">{pot?.on ? `${pot.walletSol.toFixed(4)} SOL` : '—'}</p>
              <p>Claimed fees wait here until the week closes and the split is made.</p>
              {pot?.wallet && (
                <a className="quiet" href={solscan(pot.wallet)} target="_blank" rel="noopener noreferrer">
                  Wallet {shortAddress(pot.wallet)} ↗
                </a>
              )}
            </article>
          </div>

          <div className="pane-heading formula-heading">
            <h2>The formula</h2>
            <span className="pill">Open</span>
          </div>
          <div className="formula-card">
            <code>rebate = min( {rebateRules.feeShare} × your fees this week , pot × your share of supply )</code>
            <p>
              <strong>Your fees this week</strong> are the transfers from your address to a listed terminal fee wallet since Monday 00:00 UTC.{' '}
              <strong>Your share of supply</strong> is the {brand.ticker} your address holds divided by the total supply, both read live.
            </p>
            <p>The smaller part is what you get. Trading without holding gets nothing. Holding without trading gets nothing. Both together is the point.</p>
          </div>
        </div>
        <aside className="report-aside">
          <h3>Payouts</h3>
          <p>
            <span className="pill review">Beta</span> Automatic payouts are not switched on yet. Each week's split is shown live; claiming takes one wallet signature and moves no funds.
          </p>
          <h3>Periods</h3>
          <p>A period runs Monday 00:00 UTC to the next Monday. Fees count toward the week they were paid in.</p>
          <h3>No keys</h3>
          <p>Checking fees needs only a public address. A signature is only asked for to claim.</p>
          <Link className="quiet" to="/docs">
            Read the field notes
          </Link>
        </aside>
      </div>
    </div>
  )
}
