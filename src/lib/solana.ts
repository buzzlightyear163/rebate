// Read-only Solana mainnet access (no keys, no signing).
// Default RPC allows browser (CORS) requests; api.mainnet-beta.solana.com answers 403 to browsers.
import { brand } from '../brand'

/** Memo text format used for report proofs: `<slug>:v1:<digest>`. */
export const memoPrefix = `${brand.slug}:v1:`

const ENDPOINT = (import.meta.env.VITE_SOLANA_RPC as string | undefined) || 'https://solana-rpc.publicnode.com'
const MEMO_PROGRAMS = new Set(['MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr', 'Memo1UhkJRfHyvLMcVucJwxXeuD728EqVDDwQDxFMNo'])

async function rpc<T>(method: string, params: unknown[]): Promise<T> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  })
  if (!res.ok) throw new Error(`Solana RPC answered ${res.status}.`)
  const data = (await res.json()) as { result?: T; error?: { message: string } }
  if (data.error) throw new Error(data.error.message)
  return data.result as T
}

export const getFinalizedSlot = () => rpc<number>('getSlot', [{ commitment: 'finalized' }])

interface ParsedIx {
  programId: string
  parsed?: unknown
}
interface TxResult {
  slot: number
  blockTime: number | null
  meta: { err: unknown; innerInstructions?: { instructions: ParsedIx[] }[] } | null
  transaction: { message: { instructions: ParsedIx[] } }
}

export interface VerifyResult {
  matched: boolean
  reason: string
  slot?: number
  blockTime?: string
  readAt: string
}

export async function verifyMemo(signature: string, digest: string): Promise<VerifyResult> {
  const readAt = new Date().toISOString()
  if (!/^[a-f0-9]{64}$/.test(digest)) throw new Error('Enter a 64-character lowercase SHA-256 digest.')
  if (!/^[1-9A-HJ-NP-Za-km-z]{80,90}$/.test(signature)) throw new Error('Enter a valid base58 transaction signature.')
  let tx: TxResult | null
  try {
    tx = await rpc<TxResult | null>('getTransaction', [signature, { encoding: 'jsonParsed', commitment: 'finalized', maxSupportedTransactionVersion: 0 }])
  } catch {
    throw new Error('Solana RPC could not be read. Try again in a moment.')
  }
  if (!tx) return { matched: false, reason: 'No finalized mainnet transaction was found for this signature.', readAt }
  const base = { slot: tx.slot, blockTime: tx.blockTime ? new Date(tx.blockTime * 1000).toISOString() : undefined, readAt }
  if (tx.meta?.err) return { matched: false, reason: 'The transaction failed, so it cannot prove inclusion.', ...base }
  const all = [...tx.transaction.message.instructions, ...(tx.meta?.innerInstructions ?? []).flatMap((x) => x.instructions)]
  const memos = all.filter((ix) => MEMO_PROGRAMS.has(ix.programId)).map((ix) => (typeof ix.parsed === 'string' ? ix.parsed : ''))
  const expected = memoPrefix + digest
  if (memos.includes(expected)) return { matched: true, reason: `The transaction includes the exact memo ${expected}.`, ...base }
  return {
    matched: false,
    reason: memos.length ? 'A memo was found, but it does not match this digest exactly.' : 'This transaction has no memo from an official Solana Memo program.',
    ...base,
  }
}
