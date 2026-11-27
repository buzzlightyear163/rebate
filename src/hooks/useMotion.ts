import { useEffect } from 'react'

/**
 * Port of the reference's motion controller:
 * - toggles `.in-view` on every `.motion` element (IntersectionObserver)
 * - drives the review-story dial (`--story-turn`) and active chapter from scroll
 * - eases a pointer parallax on the optical stage (`--pointer-x/y`)
 * - pauses everything when the tab is hidden or reduced motion is requested
 */
export function useMotion(key: string) {
  useEffect(() => {
    const ctrl = new AbortController()
    const signal = ctrl.signal
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const motions = [...document.querySelectorAll<HTMLElement>('.motion')]
    let scrollFrame = 0
    let pointerFrame = 0
    let targetX = 0
    let targetY = 0
    let x = 0
    let y = 0
    const stage = document.querySelector<HTMLElement>('.optical-stage')
    const story = document.querySelector<HTMLElement>('.review-story')
    const visual = document.querySelector<HTMLElement>('.story-visual')
    const chapters = [...document.querySelectorAll<HTMLElement>('[data-chapter]')]

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.classList.toggle('in-view', e.isIntersecting)
        if (stage && !stage.classList.contains('in-view')) {
          cancelAnimationFrame(pointerFrame)
          pointerFrame = 0
        }
      },
      { threshold: 0.02 },
    )
    motions.forEach((m) => io.observe(m))

    const readScroll = () => {
      scrollFrame = 0
      if (document.hidden || reduce.matches || !story || !visual) return
      const rect = story.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > innerHeight) return
      const progress = Math.max(0, Math.min(1, (innerHeight * 0.5 - rect.top) / (rect.height - innerHeight * 0.25)))
      visual.style.setProperty('--story-turn', `${progress * 270}deg`)
      const mid = (el: HTMLElement) => Math.abs(el.getBoundingClientRect().top + el.offsetHeight / 2 - innerHeight / 2)
      let active = chapters[0]
      for (const c of chapters) if (mid(c) < mid(active)) active = c
      for (const c of chapters) c.classList.toggle('chapter-active', c === active)
      const word = visual.querySelector('.story-word')
      if (word && active) word.textContent = active.dataset.chapter || 'Locate'
    }
    const queueScroll = () => {
      if (!scrollFrame && !document.hidden && !reduce.matches) scrollFrame = requestAnimationFrame(readScroll)
    }
    window.addEventListener('scroll', queueScroll, { passive: true, signal })
    window.addEventListener('resize', queueScroll, { passive: true, signal })

    const easePointer = () => {
      pointerFrame = 0
      if (!stage || reduce.matches || document.hidden || !stage.classList.contains('in-view')) return
      x += (targetX - x) * 0.1
      y += (targetY - y) * 0.1
      stage.style.setProperty('--pointer-x', `${x.toFixed(2)}px`)
      stage.style.setProperty('--pointer-y', `${y.toFixed(2)}px`)
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.05) pointerFrame = requestAnimationFrame(easePointer)
    }
    stage?.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse' || innerWidth < 900 || reduce.matches || document.hidden) return
        const r = stage.getBoundingClientRect()
        targetX = ((e.clientX - r.left) / r.width - 0.5) * 18
        targetY = ((e.clientY - r.top) / r.height - 0.5) * 12
        if (!pointerFrame) pointerFrame = requestAnimationFrame(easePointer)
      },
      { signal },
    )
    stage?.addEventListener(
      'pointerleave',
      () => {
        targetX = 0
        targetY = 0
        if (!pointerFrame) pointerFrame = requestAnimationFrame(easePointer)
      },
      { signal },
    )

    const onVisibility = () => {
      document.documentElement.classList.toggle('tab-hidden', document.hidden)
      if (document.hidden || reduce.matches) {
        cancelAnimationFrame(scrollFrame)
        cancelAnimationFrame(pointerFrame)
        scrollFrame = 0
        pointerFrame = 0
      }
      if (reduce.matches) {
        stage?.style.removeProperty('--pointer-x')
        stage?.style.removeProperty('--pointer-y')
        visual?.style.removeProperty('--story-turn')
      } else queueScroll()
    }
    document.addEventListener('visibilitychange', onVisibility, { signal })
    reduce.addEventListener('change', onVisibility, { signal })
    queueScroll()
    onVisibility()

    return () => {
      ctrl.abort()
      io.disconnect()
      cancelAnimationFrame(scrollFrame)
      cancelAnimationFrame(pointerFrame)
    }
  }, [key])
}
