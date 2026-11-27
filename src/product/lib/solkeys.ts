// Minimal Solana key helpers with no dependencies: base58 and program-derived addresses (PDA).
// Used to find the LaunchLab platform fee vault from a public platform config address.

const ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
const MAP = new Map([...ALPHABET].map((c, i) => [c, i]))

export const isAddress = (s: string) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s) && (() => {
  try {
    return decode58(s).length === 32
  } catch {
    return false
  }
})()

export function decode58(s: string): Uint8Array {
  let n = 0n
  for (const c of s) {
    const v = MAP.get(c)
    if (v === undefined) throw new Error('Not base58.')
    n = n * 58n + BigInt(v)
  }
  const bytes: number[] = []
  while (n > 0n) {
    bytes.unshift(Number(n & 0xffn))
    n >>= 8n
  }
  for (const c of s) {
    if (c !== '1') break
    bytes.unshift(0)
  }
  return Uint8Array.from(bytes)
}

export function encode58(b: Uint8Array): string {
  let n = 0n
  for (const x of b) n = (n << 8n) | BigInt(x)
  let out = ''
  while (n > 0n) {
    out = ALPHABET[Number(n % 58n)] + out
    n /= 58n
  }
  for (const x of b) {
    if (x !== 0) break
    out = '1' + out
  }
  return out
}

// ed25519: a 32-byte string is "on the curve" when it decompresses to a point.
const P = 2n ** 255n - 19n
const D = (((-121665n * modpow(121666n, P - 2n)) % P) + P) % P

function modpow(b: bigint, e: bigint): bigint {
  let r = 1n
  b %= P
  while (e > 0n) {
    if (e & 1n) r = (r * b) % P
    b = (b * b) % P
    e >>= 1n
  }
  return r
}

function onCurve(bytes: Uint8Array): boolean {
  let y = 0n
  for (let i = 31; i >= 0; i--) y = (y << 8n) | BigInt(i === 31 ? bytes[i] & 0x7f : bytes[i])
  y %= P
  const y2 = (y * y) % P
  const u = (y2 - 1n + P) % P
  const v = (D * y2 + 1n) % P
  const x2 = (u * modpow(v, P - 2n)) % P
  return x2 === 0n || modpow(x2, (P - 1n) / 2n) === 1n
}

async function sha256(parts: Uint8Array[]): Promise<Uint8Array> {
  const len = parts.reduce((a, p) => a + p.length, 0)
  const buf = new Uint8Array(len)
  let o = 0
  for (const p of parts) {
    buf.set(p, o)
    o += p.length
  }
  return new Uint8Array(await crypto.subtle.digest('SHA-256', buf))
}

const PDA_MARKER = new TextEncoder().encode('ProgramDerivedAddress')

/** Same result as PublicKey.findProgramAddressSync(seeds, programId)[0]. */
export async function findProgramAddress(seeds: Uint8Array[], programId: string): Promise<string> {
  const prog = decode58(programId)
  for (let bump = 255; bump >= 0; bump--) {
    const h = await sha256([...seeds, Uint8Array.of(bump), prog, PDA_MARKER])
    if (!onCurve(h)) return encode58(h)
  }
  throw new Error('No program address found.')
}

export const seed = (s: string) => new TextEncoder().encode(s)
export const key = (address: string) => decode58(address)
