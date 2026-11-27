/// <reference types="vite/client" />

interface PhantomProvider {
  isPhantom?: boolean
  isConnected?: boolean
  publicKey?: { toString(): string } | null
  connect(): Promise<{ publicKey: { toString(): string } }>
  disconnect(): Promise<void>
  signMessage?(message: Uint8Array, display?: 'utf8' | 'hex'): Promise<{ signature: Uint8Array }>
  on(event: 'accountChanged' | 'disconnect', handler: (arg?: { toString(): string } | null) => void): void
}

interface Window {
  phantom?: { solana?: PhantomProvider }
}
