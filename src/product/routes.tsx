// ─────────────────────────────────────────────────────────────────────────────
// REBATE PRODUCT — fee check (/check), the live pot (/pot) and the fee wallet list (/terminals).
// Read-only: a public address is all it ever takes.
// ─────────────────────────────────────────────────────────────────────────────
import type { ReactNode } from 'react'
import { Check } from './Check'
import { Pot } from './Pot'
import { Terminals } from './Terminals'

export const productRoutes: { path: string; title: string; element: ReactNode }[] = [
  { path: '/check', title: 'Check fees', element: <Check /> },
  { path: '/pot', title: "This week's pot", element: <Pot /> },
  { path: '/terminals', title: 'Terminals', element: <Terminals /> },
]

export function ProductProvider({ children }: { children: ReactNode }) {
  return <>{children}</>
}
