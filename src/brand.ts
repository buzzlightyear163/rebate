// ─────────────────────────────────────────────────────────────────────────────
// BRAND — every identity value of the project. Pure data (also read by vite.config.ts).
// ─────────────────────────────────────────────────────────────────────────────
export const brand = {
  /** Display name: header, footer wordmark, copy, <title>. */
  name: 'REBATE',
  /** Lowercase id: storage keys, memo prefix, export file names. */
  slug: 'rebate',
  ticker: '$REBATE',
  /** Home <title> becomes "Name | homeTitle". */
  homeTitle: 'Your terminal fees, paid back.',
  description: 'Hold $REBATE and get a share of the fees you paid to terminals like Axiom and GMGN back. Verified on-chain from your public address. Never your key.',
  ogDescription: 'Your terminal fees, paid back. Verified on-chain, public address only.',
  /** 64×64 SVG logo mark, drawn in code. Header shows it at 38×38. */
  mark: '/assets/brand/mark.svg',
  xUrl: 'https://x.com/',
  /** Token strip (hero + footer). address: '' hides the strip. */
  token: {
    address: 'DfhLu82HY7v8Pzs2nnH5XVskS4imZL2jjFCr6z74u3hC',
    url: (address: string) => `https://raydium.io/launchpad/token/?mint=${address}`,
    linkLabel: 'View on Raydium LaunchLab',
  },
} as const
