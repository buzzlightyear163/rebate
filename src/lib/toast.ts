let timer: number | undefined

/** Same behaviour as the reference: one global #toast, visible for 5.5s. */
export function showToast(message: string) {
  const el = document.querySelector<HTMLElement>('#toast')
  if (!el) return
  el.textContent = message
  el.classList.add('show')
  window.clearTimeout(timer)
  timer = window.setTimeout(() => el.classList.remove('show'), 5500)
}
