# REBATE ($REBATE)

Your terminal fees, paid back. Hold $REBATE and get a share of the fees you paid to terminals like Axiom and GMGN back, verified on-chain from your public address.

Byggd från senvra-mallen (Vite + React + TypeScript). Deployas på Vercel.

## Det här ändrar du

| Fil | Vad |
|---|---|
| `src/brand.ts` | Namn, texter, X-länk och **CA** (`token.address`). Tom CA = token-raden och innehavsläsningen är dolda. |
| `src/product/settings.ts` | **Pottens källa**: `platformAdmin` (wallet som skapade LaunchLab-plattformen) eller `platformId`, och `potWallet`. Formelns andel (`feeShare`) och min-innehav. |
| `src/product/terminals.json` | Terminalernas avgifts-wallets (samma lista som KEYRING). Lägg till en terminal genom att kopiera ett block. |
| `src/site.config.tsx` | All text på sajten. |

## Snabbare historik (valfritt)

Lägg in miljövariabeln `HELIUS_API_KEY` (gratis nyckel från dashboard.helius.dev) i Vercel-projektet. Då läser `/api/history` 100 transaktioner per sida. Utan nyckel används den publika Solana-RPC:n (långsammare men fungerar).

## Starta lokalt

Dubbelklicka på `start.bat`.
