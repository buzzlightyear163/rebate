import { useCallback, useEffect, useState } from 'react'
import { EditorialHeading } from '../components/PageHeading'
import { SmartLink } from '../components/SmartLink'
import type { StatusPage as Config } from '../config/types'

type Settled = { ok: true; rows: [string, string][]; at: string } | { ok: false; message: string; at: string }

/** Live readings with refresh (reference: /status). */
export function StatusPage({ page }: { page: Config }) {
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('Requesting a fresh reading...')
  const [readings, setReadings] = useState<Settled[]>([])

  const read = useCallback(async () => {
    setBusy(true)
    setProgress('Requesting a fresh reading...')
    const results = await Promise.allSettled(page.readings.map((r) => r.read()))
    setReadings(
      results.map((r) =>
        r.status === 'fulfilled'
          ? { ok: true, rows: r.value, at: new Date().toISOString() }
          : { ok: false, message: (r.reason as Error)?.message || 'No fresh reading returned.', at: new Date().toISOString() },
      ),
    )
    setProgress('Reading complete. Refresh to request another.')
    setBusy(false)
  }, [page.readings])

  useEffect(() => {
    void read()
  }, [read])

  return (
    <div className="wrap page">
      <EditorialHeading {...page.heading} />
      <div className="status-toolbar">
        <span id="status-progress" role="status">
          {progress}
        </span>
        <button className="button small secondary" id="refresh-status" disabled={busy} onClick={() => void read()}>
          Refresh reading
        </button>
      </div>
      <div className="status-ledger" id="service-readings" aria-live="polite">
        {readings.map((r, i) =>
          r.ok ? (
            <article className="service-reading" key={i}>
              <span className="service-state">Response received</span>
              <h2>{page.readings[i].name}</h2>
              <dl>
                {r.rows.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <small>Read {r.at}</small>
            </article>
          ) : (
            <article className="service-reading" key={i}>
              <span className="service-state offline">Reading unavailable</span>
              <h2>{page.readings[i].name}</h2>
              <p>{r.message}</p>
              <small>Attempted {r.at}</small>
            </article>
          ),
        )}
      </div>
      {page.note && (
        <div className="status-note">
          <span className="section-label">{page.note.label}</span>
          <h2>{page.note.title}</h2>
          <p>{page.note.body}</p>
          {page.note.link && (
            <SmartLink className="quiet" to={page.note.link.to}>
              {page.note.link.label}
            </SmartLink>
          )}
        </div>
      )}
    </div>
  )
}
