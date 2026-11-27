import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { brand } from '../brand'

interface WalletState {
  address: string
  connecting: boolean
  notice: string
  /** Increments whenever the wallet changes (used to invalidate simulations). */
  version: number
  connect: () => Promise<string>
  provider: () => PhantomProvider | undefined
}

const WalletContext = createContext<WalletState | null>(null)

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState('')
  const [connecting, setConnecting] = useState(false)
  const [notice, setNotice] = useState('')
  const [version, setVersion] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)
  const bound = useRef<PhantomProvider | undefined>(undefined)
  const addressRef = useRef('')

  const apply = useCallback((next = '') => {
    addressRef.current = next
    setAddress(next)
    setNotice('')
    setVersion((v) => v + 1)
  }, [])

  const provider = useCallback(() => {
    const p = window.phantom?.solana
    if (p?.isPhantom && p !== bound.current) {
      bound.current = p
      p.on('accountChanged', (pk) => apply(pk?.toString() || ''))
      p.on('disconnect', () => apply())
      if (p.isConnected) {
        addressRef.current = p.publicKey?.toString() || ''
        setAddress(addressRef.current)
      }
    }
    return p?.isPhantom ? p : undefined
  }, [apply])

  useEffect(() => {
    provider()
  }, [provider])

  const connect = useCallback(async () => {
    if (addressRef.current) {
      setDialogOpen(true)
      return addressRef.current
    }
    const p = provider()
    if (!p) {
      setDialogOpen(true)
      return ''
    }
    setConnecting(true)
    try {
      const res = await p.connect()
      const next = res.publicKey.toString()
      apply(next)
      return next
    } catch {
      setNotice('Connection was not approved. You can try again.')
      return ''
    } finally {
      setConnecting(false)
    }
  }, [apply, provider])

  return (
    <WalletContext.Provider value={{ address, connecting, notice, version, connect, provider }}>
      {children}
      {dialogOpen && <WalletDialog address={address} onClose={() => setDialogOpen(false)} onDisconnected={() => apply()} />}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const ctx = useContext(WalletContext)
  if (!ctx) throw new Error('useWallet must be used inside WalletProvider')
  return ctx
}

function WalletDialog({ address, onClose, onDisconnected }: { address: string; onClose: () => void; onDisconnected: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [micro, setMicro] = useState(`${brand.name} never asks for a recovery phrase or private key.`)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (!d.open) d.showModal()
    const close = () => onClose()
    d.addEventListener('close', close)
    return () => d.removeEventListener('close', close)
  }, [onClose])

  const disconnect = async () => {
    try {
      await window.phantom?.solana?.disconnect()
      onDisconnected()
      ref.current?.close()
    } catch {
      setMicro('Disconnect in Phantom, then try again.')
    }
  }

  return createPortal(
    <dialog ref={ref} id="wallet-dialog" className="wallet-dialog" aria-labelledby="wallet-title">
      <form method="dialog">
        <button className="text-button dialog-close" aria-label="Close wallet details">
          Close
        </button>
      </form>
      <h2 id="wallet-title">Your wallet, your call.</h2>
      <p>Connecting shares your public address. It does not authorize payment or verify ownership of your reports.</p>
      {address ? (
        <>
          <label>
            Connected Phantom address<code className="wallet-address">{address}</code>
          </label>
          <button className="button secondary" id="wallet-disconnect" onClick={disconnect}>
            Disconnect
          </button>
        </>
      ) : (
        <>
          <p>Phantom was not detected. Use a browser with the Phantom extension. On mobile, use Phantom's browser once this site has an HTTPS address.</p>
          <a href="https://phantom.com/download" target="_blank" rel="noopener noreferrer" className="quiet">
            Get Phantom from its official site
          </a>
        </>
      )}
      <p className="micro">{micro}</p>
    </dialog>,
    document.body,
  )
}
