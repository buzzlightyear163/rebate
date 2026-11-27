// Live on-chain readings: $REBATE holdings, supply, the rebate pot and the weekly period.
import { brand } from '../../brand'
import { potConfig, rebateRules } from '../settings'
import { rpc } from './fees'
import { findProgramAddress, isAddress, key, seed } from './solkeys'

export const LAUNCHLAB = 'LanMV9sAd7wArD4vJFi2qDdfnVhFxYSUg6eADduJ3uj'
const WSOL = 'So11111111111111111111111111111111111111112'

/** $REBATE held by a public address (all token accounts for the mint). */
export async function holding(owner: string): Promise<number | null> {
  const mint = brand.token.address
  if (!mint) return null
  const r = await rpc<{ value: { account: { data: { parsed: { info: { tokenAmount: { uiAmount: number | null } } } } } }[] }>('getTokenAccountsByOwner', [
    owner,
    { mint },
    { encoding: 'jsonParsed', commitment: 'confirmed' },
  ])
  return r.value.reduce((a, x) => a + (x.account.data.parsed.info.tokenAmount.uiAmount || 0), 0)
}

let SUPPLY: number | null = null
export async function supply(): Promise<number | null> {
  const mint = brand.token.address
  if (!mint) return null
  if (SUPPLY) return SUPPLY
  const r = await rpc<{ value: { uiAmount: number | null } }>('getTokenSupply', [mint])
  SUPPLY = r.value.uiAmount || null
  return SUPPLY
}

export interface PotReading {
  on: boolean
  platformId?: string
  vault?: string
  wallet?: string
  unclaimedSol: number
  walletSol: number
  totalSol: number
  readAt: string
}

let POT: { at: number; v: PotReading } | null = null

/**
 * The pot = unclaimed platform fees in REBATE's LaunchLab platform fee vault + the pot wallet's SOL.
 * Vault = PDA([platformConfig, WSOL], LaunchLab); platformConfig = PDA(["platform_config", admin]).
 */
export async function readPot(): Promise<PotReading> {
  if (POT && Date.now() - POT.at < 30000) return POT.v
  const readAt = new Date().toISOString()
  let platformId = potConfig.platformId.trim()
  const admin = potConfig.platformAdmin.trim()
  const wallet = (potConfig.potWallet || admin).trim()
  if (!platformId && !admin && !wallet) return { on: false, unclaimedSol: 0, walletSol: 0, totalSol: 0, readAt }
  if (!platformId && isAddress(admin)) platformId = await findProgramAddress([seed('platform_config'), key(admin)], LAUNCHLAB)
  const vault = platformId ? await findProgramAddress([key(platformId), key(WSOL)], LAUNCHLAB) : undefined
  const [vb, wb] = await Promise.all([
    vault ? rpc<{ value: { uiAmount: number | null } }>('getTokenAccountBalance', [vault]).catch(() => null) : null,
    wallet && isAddress(wallet) ? rpc<{ value: number }>('getBalance', [wallet]).catch(() => null) : null,
  ])
  const unclaimedSol = vb?.value?.uiAmount || 0
  const walletSol = wb?.value != null ? wb.value / 1e9 : 0
  const v: PotReading = { on: true, platformId, vault, wallet: wallet || undefined, unclaimedSol, walletSol, totalSol: unclaimedSol + walletSol, readAt }
  POT = { at: Date.now(), v }
  return v
}

// ── Weekly periods: Monday 00:00 UTC → next Monday 00:00 UTC ─────────────────
export interface Period {
  week: number
  start: number
  end: number
}

export function currentPeriod(now = Date.now()): Period {
  const d = new Date(now)
  const day = (d.getUTCDay() + 6) % 7 // Monday = 0
  const start = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day)
  return { week: isoWeek(start), start, end: start + 7 * 86400000 }
}

export function isoWeek(ms: number): number {
  const d = new Date(ms)
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
  const dayNum = t.getUTCDay() || 7
  t.setUTCDate(t.getUTCDate() + 4 - dayNum)
  const yearStart = Date.UTC(t.getUTCFullYear(), 0, 1)
  return Math.ceil(((t.getTime() - yearStart) / 86400000 + 1) / 7)
}

export function countdown(end: number, now = Date.now()): string {
  let s = Math.max(0, Math.floor((end - now) / 1000))
  const d = Math.floor(s / 86400)
  s -= d * 86400
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  return `${d}d ${h}h ${String(m).padStart(2, '0')}m`
}

// ── The formula ──────────────────────────────────────────────────────────────
export interface Share {
  feeCap: number
  potCap: number | null
  holdShare: number | null
  rebate: number | null
  binding: 'fees' | 'pot' | null
}

/**
 * rebate = min( feeShare × fees you paid this week , pot × your share of the supply )
 * Both parts are read live. The smaller one is what you get.
 */
export function share(feesWeekSol: number, held: number | null, totalSupply: number | null, potSol: number | null): Share {
  const feeCap = feesWeekSol * rebateRules.feeShare
  if (held == null || !totalSupply || potSol == null) return { feeCap, potCap: null, holdShare: null, rebate: null, binding: null }
  const holdShare = held / totalSupply
  const potCap = potSol * holdShare
  const rebate = held >= rebateRules.minHold ? Math.min(feeCap, potCap) : 0
  return { feeCap, potCap, holdShare, rebate, binding: feeCap <= potCap ? 'fees' : 'pot' }
}
