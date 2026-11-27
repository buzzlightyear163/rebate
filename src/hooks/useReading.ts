import { useEffect, useState } from 'react'
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

type Reading<T> = { state: 'loading' } | { state: 'ready'; data: T } | { state: 'error'; message: string }

/** Async page data with the reference's skeleton → content / error flow. */
export function useReading<T>(load: () => Promise<T> | T, deps: unknown[] = []): Reading<T> {
  const [reading, setReading] = useState<Reading<T>>({ state: 'loading' })
  useEffect(() => {
    let alive = true
    setReading({ state: 'loading' })
    Promise.all([Promise.resolve().then(load), sleep(250)])
      .then(([data]) => alive && setReading({ state: 'ready', data }))
      .catch((e: Error) => alive && setReading({ state: 'error', message: e.message }))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return reading
}
