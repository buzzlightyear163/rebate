/** Reading time used on reports and lists (en-GB, UTC). */
export const formatReading = (value: string | number | Date) =>
  new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'medium', timeZone: 'UTC' }) + ' UTC'

/** Reading time used on publication receipts (en-GB, UTC). */
export const formatReceipt = (value: string | number | Date) =>
  new Date(value).toLocaleString('en-GB', { timeZone: 'UTC' }) + ' UTC'

export const lamportsToSol = (lamports: number) => (lamports / 1e9).toFixed(9) + ' SOL'

export const shortAddress = (address: string) => `${address.slice(0, 4)}…${address.slice(-4)}`

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
