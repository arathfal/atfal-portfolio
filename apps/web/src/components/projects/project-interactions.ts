export function enableProjectInteractions() {
  function focusProject() {
    const card = document.getElementById(location.hash.slice(1))
    if (!card?.hasAttribute('data-project')) return

    card.scrollIntoView()
    history.replaceState(history.state, '', location.pathname + location.search)
    card.setAttribute('data-highlighted', '')
    window.setTimeout(() => card.removeAttribute('data-highlighted'), 2500)
  }

  focusProject()
  window.addEventListener('pageshow', focusProject)
  window.addEventListener('hashchange', focusProject)

  const status = document.querySelector('[data-project-status]')
  if (!status) return

  for (const button of document.querySelectorAll<HTMLButtonElement>(
    '[data-copy-project]',
  )) {
    const card = button.closest('[data-project]')
    if (!card) continue

    button.hidden = false
    let reset: number
    button.addEventListener('click', async () => {
      const url = new URL(location.pathname, location.origin)
      url.hash = card.id
      try {
        await navigator.clipboard.writeText(url.href)
      } catch {
        window.prompt('Copy this project link:', url.href)
        return
      }

      status.textContent = 'Project link copied'
      button.setAttribute('data-copied', '')
      window.clearTimeout(reset)
      reset = window.setTimeout(() => {
        button.removeAttribute('data-copied')
        status.textContent = ''
      }, 2000)
    })
  }
}
