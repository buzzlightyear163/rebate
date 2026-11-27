import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { brand } from '../brand'
import { Icon } from '../components/Icon'
import { PageHeading } from '../components/PageHeading'
import { useWallet } from '../hooks/wallet'
import { shortAddress } from '../lib/format'
import { showToast } from '../lib/toast'
import { countdown, currentPeriod, holding, readPot, share, supply, type PotReading } from './lib/chain'
import { byId, historySource, looksSecret, newScan, scanPages, windowDays, type Scan } from './lib/fees'
import { isAddress } from './lib/solkeys'
import { rebateRules } from './settings'
import { TermLogo } from './TermLogo'

const sol = (v: number, d = 4) => `${v.toFixed(d)} SOL`
const PAGES_PER_STEP = 10
const fmtDay = (ts: number) => new Date(ts * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

export function Check() {
  const [params, setParams] = useSearchParams()
  const [input, setInput] = useState(params.get('address') || '')
  const [warn, setWarn] = useState('')
  const [scan, setScan] = useState<Scan | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [held, setHeld] = useState<number | null | undefined>(undefined)
  const [sup, setSup] = useState<number | null>(null)
  const [pot, setPot] = useState<PotReading | null>(null)
  const run = useRef(0)
  const period = currentPeriod()

  const start = async (addr: string) => {
    const id = ++run.current
    setError('')
    setBusy(true)
    setHeld(undefined)
    const src = await historySource()
    const st = newScan(addr, src)
    setScan({ ...st })
    holding(addr).then((h) => id === run.current && setHeld(h)).catch(() => id === run.current && setHeld(null))
    supply().then(setSup).catch(() => setSup(null))
    readPot().then(setPot).catch(() => setPot(null))
    await step(st, id)
  }

  const step = async (st: Scan, id: number) => {
    setBusy(true)
    setError('')
    try {
      await scanPages(st, st.src === 'helius' ? PAGES_PER_STEP : 6, () => id === run.current, (s) => id === run.current && setScan(s))
    } catch (e) {
      if (id === run.current) setError((e as Error).message === 'rate' ? 'The free RPC is busy. Wait a few seconds and press Read more.' : 'This wallet could not be read right now. Try again in a minute.')
    }
    if (id === run.current) setBusy(false)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const v = input.trim()
    if (looksSecret(v)) {
      setInput('')
      setWarn('That looks like a private key or seed phrase. It was cleared and never sent. REBATE only needs your public address.')
      return
    }
    if (!isAddress(v)) {
      setWarn('Enter a public Solana address (32 to 44 characters).')
      return
    }
    setWarn('')
    setParams({ address: v }, { replace: true })
    void start(v)
  }

  useEffect(() => {
    const a = params.get('address')
    if (a && isAddress(a)) void start(a)
    return () => {
      run.current++
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="wrap page">
      <PageHeading
        title="Check your fees."
        lede="Paste a public Solana address. REBATE reads its history and matches every fee you paid to a terminal. Read-only, nothing to sign."
        action={
          <Link className="button secondary" to="/pot">
            This week's pot <Icon name="arrow" />
          </Link>
        }
      />
      <div className="workbench rebate-check">
        <div className="editor-pane">
          <div className="pane-heading">
            <h2>Public address</h2>
            <span className="pill dark-pill">Read-only</span>
          </div>
          <form onSubmit={onSubmit} className="address-form">
            <label className="field-label" htmlFor="address">
              Solana wallet address
            </label>
            <input id="address" name="address" autoComplete="off" spellCheck={false} placeholder="e.g. 7xKp…3fQa" value={input} onChange={(e) => setInput(e.target.value)} />
            <button className="button full" disabled={busy}>
              {busy ? 'Reading…' : 'Check fees'} <Icon name="scan" />
            </button>
          </form>
          {warn && (
            <p className="form-warn" role="alert">
              {warn}
            </p>
          )}
          <div className="key-note">
            <Icon name="check" />
            <p>
              <strong>Public address only.</strong> REBATE never asks for a private key, a seed phrase or a wallet connection to check fees.
            </p>
          </div>
          <dl className="pane-facts">
            <div>
              <dt>Window</dt>
              <dd>Last {windowDays} days</dd>
            </div>
            <div>
              <dt>Period</dt>
              <dd>
                Week {period.week} · closes in {countdown(period.end)}
              </dd>
            </div>
            <div>
              <dt>Matching</dt>
              <dd>
                <Link to="/terminals">Public fee wallet list</Link>
              </dd>
            </div>
            {scan && (
              <div>
                <dt>Source</dt>
                <dd>{scan.src === 'helius' ? 'Helius (fast)' : 'Public RPC (slower)'}</dd>
              </div>
            )}
          </dl>
        </div>
        <div className="review-pane">
          {!scan ? <Intro /> : <Results scan={scan} busy={busy} error={error} held={held} sup={sup} pot={pot} onMore={() => void step(scan, run.current)} />}
        </div>
      </div>
    </div>
  )
}

function Intro() {
  return (
    <div className="inspection-intro">
      <Icon name="scan" />
      <h3>Your fees, itemized.</h3>
      <p>Every trade on a terminal sends a fee to that terminal's wallet. REBATE finds those transfers in your public history, adds them up per terminal and shows what part can come back.</p>
      <ol className="mini-steps">
        <li>Paste your public address.</li>
        <li>See fees per terminal, this week and last {windowDays} days.</li>
        <li>See your rebate, with the formula in the open.</li>
      </ol>
    </div>
  )
}

function Results({ scan, busy, error, held, sup, pot, onMore }: { scan: Scan; busy: boolean; error: string; held: number | null | undefined; sup: number | null; pot: PotReading | null; onMore: () => void }) {
  const period = currentPeriod()
  const cutoff = Date.now() / 1000 - windowDays * 86400
  const rows = useMemo(() => {
    const m = new Map<string, { id: string; n: number; lam: number; week: number; weekN: number }>()
    for (const p of scan.payments) {
      if (p.ts < cutoff) continue
      const r = m.get(p.terminal) || { id: p.terminal, n: 0, lam: 0, week: 0, weekN: 0 }
      r.n++
      r.lam += p.lamports
      if (p.ts * 1000 >= period.start) {
        r.week += p.lamports
        r.weekN++
      }
      m.set(p.terminal, r)
    }
    return [...m.values()].sort((a, b) => b.lam - a.lam)
  }, [scan.payments, cutoff, period.start])

  const total = rows.reduce((a, r) => a + r.lam, 0) / 1e9
  const week = rows.reduce((a, r) => a + r.week, 0) / 1e9
  const weekN = rows.reduce((a, r) => a + r.weekN, 0)
  const count = rows.reduce((a, r) => a + r.n, 0)
  const s = share(week, held ?? null, sup, pot?.on ? pot.totalSol : null)
  const covered = scan.done || (scan.oldest !== null && scan.oldest <= cutoff)

  return (
    <div className="check-results">
      <div className="report-summary fee-summary">
        <div>
          <span className="reading-number">{total.toFixed(3)}</span>
          <span>
            SOL in terminal fees
            <br />
            <small>last {windowDays} days</small>
          </span>
        </div>
        <div>
          <span>
            <strong>{count}</strong> verified fee payments across <strong>{rows.length}</strong> {rows.length === 1 ? 'terminal' : 'terminals'}
          </span>
          <small>
            {shortAddress(scan.addr)} · {scan.read} transactions read{scan.oldest ? ` · back to ${fmtDay(scan.oldest)}` : ''}
            {busy ? ' · reading…' : ''}
          </small>
        </div>
      </div>

      {error && <div className="callout">{error}</div>}
      {!busy && !covered && scan.more && (
        <div className="callout read-more">
          Not all {windowDays} days are read yet.{' '}
          <button className="text-button" onClick={onMore}>
            Read more <Icon name="arrow" />
          </button>
        </div>
      )}

      <div className="pane-heading">
        <h2>Fees per terminal</h2>
        <span className="pill">Estimate</span>
      </div>
      {rows.length ? (
        <div className="reports-table fee-table">
          <div className="report-row table-label">
            <span>Terminal</span>
            <span>Payments</span>
            <span>Week {period.week}</span>
            <span>{windowDays} days</span>
          </div>
          {rows.map((r) => {
            const t = byId.get(r.id)
            return (
              <div className="report-row" key={r.id}>
                <span className="term-cell">
                  <TermLogo id={r.id} />
                  <span>
                    <strong>{t?.name || r.id}</strong>
                    <small>{t?.kind}</small>
                  </span>
                </span>
                <span className="count">{r.n}</span>
                <span className="mono">{(r.week / 1e9).toFixed(4)}</span>
                <span className="mono strong">{(r.lam / 1e9).toFixed(4)}</span>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="empty">
          <h3>{busy ? 'Reading your history…' : 'No terminal fees found yet.'}</h3>
          <p>{busy ? 'Matches show up here as each page is read.' : 'No transfers to a listed terminal fee wallet in what was read. Trades made directly on a DEX pay no terminal fee.'}</p>
        </div>
      )}

      <div className="rebate-box">
        <div className="pane-heading">
          <h2>Your rebate · week {period.week}</h2>
          <span className="pill">Live</span>
        </div>
        <div className="formula-rows">
          <div>
            <span>
              A. {Math.round(rebateRules.feeShare * 100)}% of fees you paid this week
              <small>
                {rebateRules.feeShare} × {sol(week)} ({weekN} payments)
              </small>
            </span>
            <strong className={s.binding === 'fees' ? 'binds' : ''}>{sol(s.feeCap)}</strong>
          </div>
          <div>
            <span>
              B. The pot × your share of {brand.ticker}
              <small>
                {pot?.on ? sol(pot.totalSol, 3) : 'pot —'} × {held == null || !sup ? (held === undefined ? 'reading…' : '—') : `${((held / sup) * 100).toFixed(4)}%`}
              </small>
            </span>
            <strong className={s.binding === 'pot' ? 'binds' : ''}>{s.potCap == null ? '—' : sol(s.potCap)}</strong>
          </div>
          <div className="formula-total">
            <span>
              Your rebate = the smaller of A and B
              <small>closes in {countdown(period.end)}</small>
            </span>
            <strong>{s.rebate == null ? '—' : sol(s.rebate)}</strong>
          </div>
        </div>
        {s.rebate == null && (
          <p className="micro">
            {!brand.token.address
              ? `Holdings are read once ${brand.ticker}'s contract address is set on this site.`
              : !pot?.on
                ? 'The pot reading is not connected on this site yet, so B is left empty rather than guessed.'
                : 'Holdings could not be read right now.'}
          </p>
        )}
        {held != null && held < rebateRules.minHold && brand.token.address && <p className="micro">This address holds no {brand.ticker}, so its rebate is 0. Fees are still shown.</p>}
        <Claim addr={scan.addr} amount={s.rebate} week={period.week} />
      </div>
    </div>
  )
}

function Claim({ addr, amount, week }: { addr: string; amount: number | null; week: number }) {
  const { address, connect, provider } = useWallet()
  const [receipt, setReceipt] = useState<string>(() => {
    try {
      return localStorage.getItem(`${brand.slug}:claim:${week}:${addr}`) || ''
    } catch {
      return ''
    }
  })
  const [busy, setBusy] = useState(false)

  const sign = async () => {
    setBusy(true)
    try {
      const a = address || (await connect())
      if (!a) return
      if (a !== addr) {
        showToast('Connect the same wallet you checked to claim.')
        return
      }
      const p = provider()
      if (!p?.signMessage) {
        showToast('This wallet cannot sign messages.')
        return
      }
      const text = `${brand.name} claim\nWeek ${week}\nWallet ${addr}\nRebate ${amount == null ? 'pending' : amount.toFixed(6) + ' SOL'}\nThis signature moves no funds.`
      const { signature } = await p.signMessage(new TextEncoder().encode(text), 'utf8')
      const sig = btoa(String.fromCharCode(...signature)).slice(0, 24)
      const r = `Signed ${new Date().toUTCString()} · ${sig}…`
      setReceipt(r)
      try {
        localStorage.setItem(`${brand.slug}:claim:${week}:${addr}`, r)
      } catch {
        /* storage unavailable */
      }
      showToast('Claim signed for this week.')
    } catch {
      showToast('The signature was not approved.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="claim-card">
      <div>
        <strong>Claim</strong>
        <span className="pill review">Beta</span>
      </div>
      <p>
        Automatic payouts are not switched on yet. Claiming asks for one wallet signature to prove the address is yours. It moves no funds and never asks for a key.
      </p>
      {receipt ? (
        <p className="claim-receipt">
          <Icon name="check" /> {receipt}
        </p>
      ) : (
        <button className="button secondary small" onClick={() => void sign()} disabled={busy}>
          {busy ? 'Waiting for signature…' : 'Sign to claim'}
        </button>
      )}
    </div>
  )
}
