// Fee matching engine (same engine as KEYRING): read a public wallet's transactions and match every
// transfer to a known terminal fee wallet listed in terminals.json. Read-only. Public address only.
import config from '../terminals.json'

export interface Terminal {
  id: string
  name: string
  short: string
  kind: string
  fee_wallets: string[]
  programs: string[]
  source?: string
  domain?: string
}

export const terminals = config.apps as Terminal[]
export const windowDays = config.window_days || 30
export const configUpdated = config.updated
export const feeWalletCount = terminals.reduce((a, t) => a + t.fee_wallets.length, 0)

const FEE = new Map<string, Terminal>()
const PROG = new Map<string, Terminal>()
terminals.forEach((t) => {
  t.fee_wallets.forEach((w) => FEE.set(w, t))
  t.programs.forEach((p) => PROG.set(p, t))
})

const WSOL = 'So11111111111111111111111111111111111111112'
const RPCS = [(import.meta.env.VITE_SOLANA_RPC as string | undefined) || 'https://solana-rpc.publicnode.com', 'https://api.mainnet-beta.solana.com']
let rpcIndex = 0
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const uniq = (a: string[]) => [...new Set(a.filter(Boolean))]

/** One normalized transaction: positive SOL/WSOL changes to accounts other than the payer. */
export interface Tx {
  sig: string
  ts: number
  payer: string
  err: boolean
  pos: [string, number][]
  wsol: [string, number][]
  top: string[]
  inner: string[]
}

/** Read-only JSON-RPC with fallback and backoff on the free endpoints. */
export async function rpc<T>(method: string, params: unknown[], tries = 4): Promise<T> {
  for (let k = 0; k < tries; k++) {
    let r: Response
    try {
      r = await fetch(RPCS[rpcIndex], { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) })
    } catch (e) {
      if (rpcIndex < RPCS.length - 1) {
        rpcIndex++
        continue
      }
      if (k === tries - 1) throw e
      await sleep(800)
      continue
    }
    if ((r.status === 401 || r.status === 403) && rpcIndex < RPCS.length - 1) {
      rpcIndex++
      k--
      continue
    }
    if (r.status === 429) {
      await sleep(1300 * (k + 1))
      continue
    }
    const j = (await r.json()) as { result?: T; error?: { message?: string } }
    if (j.error) {
      if (/rate|too many|429/i.test(j.error.message || '')) {
        await sleep(1300 * (k + 1))
        continue
      }
      throw new Error(j.error.message || 'RPC error')
    }
    return j.result as T
  }
  throw new Error('rate')
}

interface RawTx {
  blockTime: number | null
  transaction: { message: { accountKeys: (string | { pubkey: string })[]; instructions: { programId: string }[] } }
  meta: {
    err: unknown
    preBalances: number[]
    postBalances: number[]
    preTokenBalances?: { accountIndex: number; mint: string; owner?: string; uiTokenAmount: { amount: string } }[]
    postTokenBalances?: { accountIndex: number; mint: string; owner?: string; uiTokenAmount: { amount: string } }[]
    innerInstructions?: { instructions: { programId: string }[] }[]
  } | null
}

function normRaw(tx: RawTx, sig: string): Tx {
  const m = tx.transaction.message
  const meta = tx.meta || { err: null, preBalances: [], postBalances: [] }
  const keys = m.accountKeys.map((k) => (typeof k === 'string' ? k : k.pubkey))
  const payer = keys[0]
  const pos: [string, number][] = []
  const wsol: [string, number][] = []
  keys.forEach((k, i) => {
    const d = (meta.postBalances[i] || 0) - (meta.preBalances[i] || 0)
    if (d > 0 && k !== payer) pos.push([k, d])
  })
  const tb = new Map<number, { mint: string; owner?: string; pre: number; post: number }>()
  ;(meta.preTokenBalances || []).forEach((b) => tb.set(b.accountIndex, { mint: b.mint, owner: b.owner, pre: +b.uiTokenAmount.amount, post: 0 }))
  ;(meta.postTokenBalances || []).forEach((b) => {
    const e = tb.get(b.accountIndex) || { mint: b.mint, owner: b.owner, pre: 0, post: 0 }
    e.post = +b.uiTokenAmount.amount
    e.owner = e.owner || b.owner
    tb.set(b.accountIndex, e)
  })
  tb.forEach((e) => {
    const d = e.post - e.pre
    if (d > 0 && e.mint === WSOL && e.owner && e.owner !== payer) wsol.push([e.owner, d])
  })
  const inner: string[] = []
  ;(meta.innerInstructions || []).forEach((g) => g.instructions.forEach((i) => inner.push(i.programId)))
  return { sig, ts: tx.blockTime || 0, payer, err: !!meta.err, pos, wsol, top: uniq(m.instructions.map((i) => i.programId)), inner: uniq(inner) }
}

interface Page {
  src: 'helius' | 'rpc'
  txs: Tx[]
  next: string | null
}

/** Fast path: the site's own Vercel function (/api/history) with a free Helius key, 100 transactions per page. */
async function heliusPage(addr: string, before: string | null): Promise<Page> {
  const r = await fetch(`/api/history?address=${addr}${before ? '&before=' + before : ''}`)
  if (r.status === 429) throw new Error('rate')
  if (!r.ok) throw new Error('helius ' + r.status)
  const j = (await r.json()) as { txs: Tx[]; next: string | null }
  return { src: 'helius', txs: j.txs, next: j.next }
}

const RPC_PAGE = 40

/**
 * Fallback: free public RPC, 40 transactions per page, two at a time.
 * If the endpoint starts rate limiting mid-page, the page stops at the first unread transaction and the
 * next page resumes from there, so no fee payment is skipped.
 */
async function rpcPage(addr: string, before: string | null, alive: () => boolean): Promise<Page> {
  const sigs = await rpc<{ signature: string; err: unknown }[]>('getSignaturesForAddress', [addr, { limit: RPC_PAGE, ...(before ? { before } : {}) }])
  const got: (Tx | null | undefined)[] = sigs.map((s) => (s.err ? null : undefined))
  let i = 0
  let limited = false
  const worker = async () => {
    while (i < sigs.length && !limited && alive()) {
      const k = i++
      if (got[k] === null) continue
      try {
        const t = await rpc<RawTx | null>('getTransaction', [sigs[k].signature, { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0, commitment: 'confirmed' }])
        got[k] = t ? normRaw(t, sigs[k].signature) : null
      } catch (e) {
        if ((e as Error).message === 'rate') limited = true
        else got[k] = null
      }
      await sleep(200)
    }
  }
  await Promise.all([worker(), worker()])
  const gap = got.findIndex((g) => g === undefined)
  const txs = (gap === -1 ? got : got.slice(0, gap)).filter((g): g is Tx => !!g)
  if (gap === 0) throw new Error('rate')
  if (gap > 0) {
    await sleep(2500)
    return { src: 'rpc', txs, next: sigs[gap - 1].signature }
  }
  return { src: 'rpc', txs, next: sigs.length === RPC_PAGE ? sigs[sigs.length - 1].signature : null }
}

/** Is the fast path configured on this deployment? */
export async function historySource(): Promise<'helius' | 'rpc'> {
  try {
    const r = await fetch('/api/history?ping=1', { cache: 'no-store' })
    if (!r.ok) return 'rpc'
    const j = (await r.json()) as { helius?: boolean }
    return j.helius ? 'helius' : 'rpc'
  } catch {
    return 'rpc'
  }
}

export interface Payment {
  sig: string
  ts: number
  terminal: string
  lamports: number
}

export interface Scan {
  addr: string
  src: 'helius' | 'rpc'
  read: number
  oldest: number | null
  next: string | null
  more: boolean
  done: boolean
  payments: Payment[]
}

/** One fee payment, if this transaction paid a known terminal fee wallet. */
function match(t: Tx, wallet: string): Payment | null {
  if (t.err || t.payer !== wallet) return null
  let term: Terminal | null = null
  let lam = 0
  for (const [a, l] of t.pos) {
    const x = FEE.get(a)
    if (x && (!term || x === term)) {
      term = x
      lam += l
    }
  }
  for (const [o, n] of t.wsol) {
    const x = FEE.get(o)
    if (x && (!term || x === term)) {
      term = x
      lam += n
    }
  }
  if (!term || lam <= 0) return null
  return { sig: t.sig, ts: t.ts, terminal: term.id, lamports: lam }
}

export const newScan = (addr: string, src: 'helius' | 'rpc'): Scan => ({ addr, src, read: 0, oldest: null, next: null, more: true, done: false, payments: [] })

/**
 * Read pages until the scan covers the window (30 days) or `maxPages` pages were read.
 * Calls `onPage` after each page. Returns the updated scan.
 */
export async function scanPages(st: Scan, maxPages: number, alive: () => boolean, onPage: (s: Scan) => void): Promise<Scan> {
  const cutoff = Date.now() / 1000 - windowDays * 86400
  for (let i = 0; i < maxPages && st.more && alive(); i++) {
    let page: Page
    if (st.src === 'helius') {
      try {
        page = await heliusPage(st.addr, st.next)
      } catch (e) {
        if (st.read) throw e
        st.src = 'rpc'
        page = await rpcPage(st.addr, st.next, alive)
      }
    } else page = await rpcPage(st.addr, st.next, alive)
    if (!alive()) break
    for (const t of page.txs) {
      if (t.ts && (!st.oldest || t.ts < st.oldest)) st.oldest = t.ts
      const p = match(t, st.addr)
      if (p && !st.payments.some((x) => x.sig === p.sig)) st.payments.push(p)
    }
    st.read += page.txs.length
    st.next = page.next
    st.more = !!page.next && (!st.oldest || st.oldest > cutoff)
    st.done = !st.more
    onPage({ ...st, payments: [...st.payments] })
  }
  return st
}

/** Looks like something secret (private key or seed phrase) rather than a public address. */
export function looksSecret(s: string): boolean {
  const t = s.trim()
  const words = t.split(/\s+/)
  if (words.length >= 12 && words.every((w) => /^[a-z]+$/.test(w))) return true
  if (/^[1-9A-HJ-NP-Za-km-z]{60,100}$/.test(t)) return true
  if (/^\[\s*\d+(\s*,\s*\d+){30,}\s*\]$/.test(t)) return true
  return false
}

export const byId = new Map(terminals.map((t) => [t.id, t]))
