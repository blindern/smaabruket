/** Marks the menu link of the section in view, and closes the menu on use. */
export function setupMenu() {
  const topbar = document.querySelector<HTMLElement>('.topbar')!
  const menu = topbar.querySelector<HTMLElement>('#menu')!
  const links = [...menu.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]

  function update() {
    const atBottom =
      Math.ceil(window.scrollY + window.innerHeight) >=
      document.documentElement.scrollHeight
    const offset = topbar.offsetHeight + 80

    const active = atBottom
      ? links.at(-1)
      : links.findLast((link) => {
          const section = document.querySelector(link.hash)
          return section && section.getBoundingClientRect().top <= offset
        })

    for (const link of links) {
      link.classList.toggle('active', link === active)
    }
  }

  for (const link of links) {
    link.addEventListener('click', () => menu.hidePopover())
  }

  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
  // Safari can run this script before the CSS is applied
  window.addEventListener('load', update)
  update()
}
