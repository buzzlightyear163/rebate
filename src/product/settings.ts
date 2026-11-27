// ─────────────────────────────────────────────────────────────────────────────
// REBATE SETTINGS — the pot source and the formula. Edit here, push, done.
// The token CA lives in src/brand.ts (token.address).
// ─────────────────────────────────────────────────────────────────────────────

export const potConfig = {
  /** REBATE's Raydium LaunchLab platform config address (fill this OR platformAdmin). */
  platformId: '',
  /** The wallet that created the platform config. The config address is derived from it. */
  platformAdmin: '',
  /** Wallet that holds claimed fees for the pot. Empty = the admin wallet. */
  potWallet: '',
}

export const rebateRules = {
  /** Share of the fees you paid this week that can come back (0.5 = up to half). */
  feeShare: 0.5,
  /** Minimum $REBATE held to qualify. */
  minHold: 1,
  /** Automatic payouts are not switched on yet (shown as Beta on the site). */
  autoPayouts: false,
}
