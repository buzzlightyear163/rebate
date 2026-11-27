// ─────────────────────────────────────────────────────────────────────────────
// SITE CONFIG — all copy, navigation, home sections and interior pages.
// Identity lives in brand.ts, colors in theme.ts. Write site copy in English.
// Rich text fields accept `code`, **bold** and [label](/path | #id | https://…).
// ─────────────────────────────────────────────────────────────────────────────
import { brand } from './brand'
import type { SiteConfig } from './config/types'
import { getFinalizedSlot } from './lib/solana'
import { currentPeriod, readPot } from './product/lib/chain'
import { configUpdated, feeWalletCount, historySource, terminals, windowDays } from './product/lib/fees'
import { rebateRules } from './product/settings'

/** REBATE glyph in the lens: a loop arrow that comes back around, with the fee dot in the middle (420×420). */
export const defaultLensMark =
  'M240.11 205.60 A30.78 30.78 0 1 1 213.22 181.39 L213.95 174.38 L226.36 188.06 L211.38 198.87 L212.12 191.86 A20.25 20.25 0 1 0 229.81 207.79 Z M202.55 212.00 a7.45 7.45 0 1 0 14.90 0 a7.45 7.45 0 1 0 -14.90 0 Z'

const n = brand.name
const t = brand.ticker
const week = currentPeriod().week
const pct = `${Math.round(rebateRules.feeShare * 100)}%`

export const site: SiteConfig = {
  nav: {
    primary: [
      { label: 'Check fees', to: '/check' },
      { label: 'Pot', to: '/pot' },
      { label: 'Terminals', to: '/terminals' },
    ],
    groups: [
      {
        label: 'Protocol',
        links: [
          { label: 'Method', to: '/method' },
          { label: 'Field notes', to: '/docs' },
          { label: 'Privacy', to: '/privacy' },
        ],
      },
      {
        label: 'More',
        links: [
          { label: 'Status', to: '/status' },
          { label: `${n} on X ↗`, to: brand.xUrl },
        ],
      },
    ],
    cta: { kind: 'link', link: { label: 'Check my fees', to: '/check', icon: 'arrow' } },
  },

  home: {
    sections: ['hero', 'story', 'specimen', 'scope', 'closing'],
    hero: {
      note: 'Public address only. No keys, ever.',
      title: ['Your fees,', '**paid back.**'],
      intro: ['Terminals take about 1% of every trade.', `Hold ${t} and get a share of your Axiom and GMGN fees back, verified on-chain.`],
      primary: { label: 'Check my fees', to: '/check', icon: 'arrow' },
      secondary: { label: "See this week's pot", to: '/pot' },
      showToken: true,
    },
    stage: {
      ariaLabel: 'Illustration of a terminal fee leaving a trade, passing a verification lens and coming back as a rebate',
      source: {
        caption: 'Fee out',
        icon: 'wallet',
        file: 'Example wallet · 30 days',
        lines: ['Axiom  buy   4.20 SOL', '  fee **0.0315** → fee wallet', 'GMGN   sell  6.10 SOL', '  fee **0.0427** → fee wallet', '30d fees  **1.384 SOL**'],
        ghost: `matched to ${feeWalletCount} terminal fee wallets`,
      },
      evidence: {
        caption: 'Fee back',
        icon: 'return',
        pin: `Your rebate · week ${week}`,
        title: ['0.214 SOL', 'back to you.'],
        body: ["Your share of this week's pot,", 'from 31 verified fee payments.'],
        action: { label: 'Check your wallet', to: '/check', icon: 'arrow' },
      },
      legend: ['Fee leaves your trade', 'Matched on-chain', 'Share comes back'],
      returnLoop: { label: 'Paid back to 7xKp…3fQa' },
      lensMark: defaultLensMark,
    },
    story: {
      note: 'From fee to rebate',
      title: ['Your fee left.', 'Now it returns.'],
      footnote: 'Read-only. A public address is all it takes.',
      chapters: [
        {
          word: 'Match',
          icon: 'scan',
          title: ['Every fee,', 'found.'],
          body: `${n} reads your public history and finds every transfer you sent to a known terminal fee wallet.`,
          visual: { kind: 'evidence', file: 'tx 4xQa…9fWc', code: 'transfer *0.0315 SOL* → Axiom fee wallet', caption: 'Matched to a listed fee wallet' },
          link: { label: 'See the fee wallet list', to: '/terminals' },
        },
        {
          word: 'Weigh',
          icon: 'wallet',
          title: ['Fees paid.', 'Bag held.'],
          body: `Your rebate weighs two things, both read live: the fees you paid this week and how much ${t} you hold.`,
          visual: { kind: 'repair', from: '1.384 SOL in fees', to: '0.214 SOL back' },
          link: { label: 'Check my fees', to: '/check' },
        },
        {
          word: 'Return',
          icon: 'return',
          title: ['Every week,', 'paid back.'],
          body: `The pot fills from ${n}'s own platform fees. Each week closes Monday 00:00 UTC and splits in the open.`,
          visual: { kind: 'tabs', tabs: [`Week ${week} · live`, `Week ${week - 1} · closed`] },
          link: { label: "See this week's pot", to: '/pot' },
        },
      ],
    },
    specimen: {
      note: 'Same trades. A different ending.',
      title: ['Before REBATE.', 'After REBATE.'],
      body: 'The same 30 days of trading, read twice. Once as it ends today, once with your share of the fees coming back.',
      toggle: ['Before', `After ${n}`],
      file: '7xKp…3fQa · 30 days',
      badge: 'Example wallet',
      before: {
        code: 'Axiom  buy   4.20 SOL   fee  0.0315\nGMGN   sell  6.10 SOL   fee  0.0427\nAxiom  buy   2.75 SOL   fee  0.0206\n+ 212 more trades on 3 terminals\n───────────────────────────────────\nFees paid, 30 days       1.3840 SOL\nFees returned            0.0000 SOL',
        note: 'Every fee left the wallet. Nothing ever came back.',
        to: '/check',
      },
      after: {
        code: 'Axiom  buy   4.20 SOL   fee  0.0315\nGMGN   sell  6.10 SOL   fee  0.0427\nAxiom  buy   2.75 SOL   fee  0.0206\n+ 212 more trades on 3 terminals\n───────────────────────────────────\nFees paid, 30 days       1.3840 SOL\nPaid back by REBATE     +0.2140 SOL',
        note: 'Same trades. Part of every fee comes back to the same public address.',
        to: '/check',
      },
      ctaLabel: 'Check my wallet',
    },
    scope: {
      note: 'No keys. No catch.',
      title: ['Public address.', "That's all."],
      body: `Some tools want your private key to skip the terminal fee. ${n} goes the other way: you keep your key, you keep your terminal, and part of the fee comes back.`,
      cta: { label: 'Read the method', to: '/method', icon: 'arrow' },
      notes: [
        { title: 'Never your key.', body: 'No private key, no seed phrase, no login. A public address is enough.' },
        { title: 'Signature to claim.', body: 'A wallet signature is only asked for when you claim, never to check.' },
        { title: 'Estimates, labeled.', body: "Fees match a public list of terminal fee wallets. Unknown routes aren't guessed." },
      ],
    },
    closing: {
      title: ['Fees went out.', '**Get some back.**'],
      cta: { label: 'Check my fees', to: '/check', icon: 'arrow' },
    },
  },

  pages: [
    {
      path: '/method',
      title: 'Method',
      type: 'steps',
      heading: { label: 'How the rebate works', title: 'No black box.', lede: 'A rebate is a sequence of public readings. Every number has a source, a window and a reading time.' },
      steps: [
        { label: 'Input', title: 'A public address', body: `Paste any Solana address. ${n} never asks for a private key, a seed phrase or a wallet connection to check fees.` },
        { label: 'History', title: 'Read the trades', body: `The address's transactions are read through a free Helius endpoint, or the public Solana RPC as a fallback, back ${windowDays} days.` },
        { label: 'Matching', title: 'Find the fees', body: `A fee counts when your address sent SOL or wrapped SOL to one of ${feeWalletCount} listed terminal fee wallets. The list is public and versioned.` },
        { label: 'Weighing', title: 'Read the bag', body: `Your ${t} balance and the total supply are read live from the chain. Holding below the minimum means a rebate of 0.` },
        { label: 'Split', title: 'Share the pot', body: `Your rebate is the smaller of ${pct} of the fees you paid this week and the pot times your share of supply.` },
      ],
      bottom: {
        title: 'What is still beta?',
        body: 'Automatic payouts are not switched on yet. Until they are, each week’s split is shown live and claiming records a wallet signature. It moves no funds.',
        cta: { label: "See this week's pot", to: '/pot' },
      },
    },
    {
      path: '/docs',
      title: 'Field notes',
      type: 'docs',
      heading: { title: 'Field notes.', lede: `How ${n} finds your fees, sizes the pot and splits it. Read this before you trust a number.` },
      sections: [
        {
          id: 'start',
          nav: 'First check',
          title: 'Start with your own address.',
          body: [
            'Open [Check fees](/check) and paste a public Solana address. The history is read page by page, newest first, and fee payments appear as they are found.',
            `If the scan stops before ${windowDays} days are covered, press Read more. Very active wallets can take a few pages.`,
          ],
        },
        {
          id: 'matching',
          nav: 'Fee matching',
          title: 'A fee is a transfer to a known wallet.',
          body: [
            `Terminals and trading bots send their fee to their own wallets. ${n} keeps a public list of ${terminals.length} terminals and bots with ${feeWalletCount} fee wallets (updated ${configUpdated}).`,
            'A transaction counts when your address paid for it and it moved SOL or wrapped SOL into one of those wallets. Failed transactions never count.',
            { link: { label: 'Browse the fee wallet list', to: '/terminals' } },
          ],
        },
        {
          id: 'formula',
          nav: 'The formula',
          title: 'Two caps. The smaller one wins.',
          body: [
            { code: `rebate = min( ${rebateRules.feeShare} × fees this week , pot × held / supply )` },
            `Fees this week are fee payments since Monday 00:00 UTC. Held is your ${t} balance; supply is the token's total supply. Both are read live when you check.`,
            'The fee cap means trading without holding earns nothing. The pot cap means the pot can never pay out more than it holds.',
          ],
        },
        {
          id: 'pot',
          nav: 'The pot',
          title: 'Filled by the coin itself.',
          body: [
            `${n} launched on Raydium LaunchLab with its own platform config. Every ${t} trade on the curve pays a platform fee into that config's fee vault.`,
            'The pot is the unclaimed fees in that vault plus the pot wallet. Both are on-chain and linked from [the pot page](/pot).',
          ],
        },
        {
          id: 'periods',
          nav: 'Periods',
          title: 'One week at a time.',
          body: ['A period runs from Monday 00:00 UTC to the next Monday 00:00 UTC. Fees count toward the week they were paid in. The countdown on every page is to the end of the current week.'],
        },
        {
          id: 'payouts',
          nav: 'Payouts',
          title: 'Automatic payouts are beta.',
          body: [
            'Automatic payouts are not switched on yet. Each week’s split is shown live on the site.',
            'Claiming asks for one wallet signature that proves the address is yours. It is a message, not a transaction: it moves no funds and needs no key.',
          ],
        },
        {
          id: 'limits',
          nav: 'Limits',
          title: 'What the reading cannot see.',
          body: [
            'Fees paid to a terminal wallet that is not on the list are not counted. Trades made directly on a DEX pay no terminal fee. Numbers are estimates and are labeled that way.',
            'Free endpoints can be slow or busy. If a reading fails, wait a moment and read again.',
          ],
        },
      ],
    },
    {
      path: '/status',
      title: 'Status',
      type: 'status',
      heading: { label: 'Live readings', title: 'Check the connection.', lede: `Fresh responses from Solana, the fee wallet list and the pot. A current reading, not an uptime claim.` },
      readings: [
        {
          name: 'Solana mainnet',
          read: async () => {
            const slot = await getFinalizedSlot().catch(() => {
              throw new Error('No fresh reading returned.')
            })
            return [
              ['Finalized slot', slot.toLocaleString('en-US')],
              ['Network', 'Solana mainnet-beta'],
              ['Commitment', 'finalized'],
            ]
          },
        },
        {
          name: 'Fee matching',
          read: async () => {
            const src = await historySource()
            return [
              ['Terminals and bots', String(terminals.length)],
              ['Fee wallets', String(feeWalletCount)],
              ['List updated', configUpdated],
              ['History source', src === 'helius' ? 'Helius (fast)' : 'Public RPC (slower)'],
            ]
          },
        },
        {
          name: 'Rebate pot',
          read: async () => {
            const p = await readPot()
            if (!p.on) throw new Error('The pot is not connected on this site yet.')
            return [
              ['Pot', `${p.totalSol.toFixed(4)} SOL`],
              ['Unclaimed platform fees', `${p.unclaimedSol.toFixed(4)} SOL`],
              ['Pot wallet', `${p.walletSol.toFixed(4)} SOL`],
              ['Week', `${currentPeriod().week}`],
            ]
          },
        },
      ],
      note: {
        label: 'Payouts',
        title: 'Reading is not paying.',
        body: 'Checking fees and reading the pot never move funds. Automatic payouts are beta and not switched on yet.',
        link: { label: "See this week's pot", to: '/pot' },
      },
    },
    {
      path: '/privacy',
      title: 'Privacy',
      type: 'path',
      heading: { label: 'Privacy & keys', title: 'A public address.\nNothing else.', lede: `${n} works on what is already public. Here is everything it touches.` },
      cards: [
        { label: '01 / What you give', title: 'A public address.', body: 'The same address anyone can see on Solscan. Never paste a private key or seed phrase anywhere: if something looks like one, the site clears it and sends nothing.' },
        { label: '02 / What is read', title: 'Public history.', body: 'Your transactions and token balance are read from Solana through a free endpoint. Nothing is written to the chain.' },
        { label: '03 / What is kept', title: 'Almost nothing.', body: 'The address you checked stays in the page link. A signed claim is remembered in this browser only. There are no accounts.' },
        { label: '04 / When you claim', title: 'One signature.', body: 'Claiming asks your wallet to sign a short message that proves the address is yours. It is not a transaction and moves no funds.' },
      ],
      panel: {
        title: 'Why not just skip the fee?',
        paragraphs: [
          'Some fee-skipping tools trade through wallets they hold the keys to. That means trusting a stranger with your funds to save about 1% a trade.',
          `${n} never touches your key. You keep trading where you trade. Part of the fee comes back to the address you already use.`,
        ],
        cta: { label: 'Check my fees', to: '/check' },
      },
    },
  ],

  footer: {
    purpose: `Your terminal fees, paid back. ${n} matches the fees you paid on-chain and returns a share to ${t} holders.`,
    cta: { label: 'Check my fees', to: '/check' },
    columns: [
      {
        title: 'Rebate',
        links: [
          { label: 'Check fees', to: '/check' },
          { label: "This week's pot", to: '/pot' },
          { label: 'Fee wallet list', to: '/terminals' },
        ],
      },
      {
        title: 'Protocol',
        links: [
          { label: 'How it works', to: '/method' },
          { label: 'Field notes', to: '/docs' },
          { label: 'Privacy & keys', to: '/privacy' },
          { label: 'Live status', to: '/status' },
          { label: `${n} on X ↗`, to: brand.xUrl },
        ],
      },
    ],
    assurance: { icon: 'check', text: `${n} only ever reads public addresses. It never asks for a private key or seed phrase. A signature is only used to claim.` },
    bottom: `${n} / Your terminal fees, paid back.`,
    wordmark: true,
  },

  notFound: { message: 'This page does not exist. Check your fees to continue.', cta: { label: 'Check my fees', to: '/check' } },
}
