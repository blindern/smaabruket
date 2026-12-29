/** Marks the menu link of the section currently in view. */
export function setupMenu() {
  const topbar = document.querySelector<HTMLElement>('.topbar')!
  const links = [
    ...topbar.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]'),
  ]
  let offset = 0

  function update() {
    const atBottom =
      Math.ceil(window.scrollY + window.innerHeight) >=
      document.documentElement.scrollHeight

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

  // The bar's height depends on how the menu wraps, and the bar must not cover
  // the heading a link scrolls to
  function measure() {
    offset = topbar.offsetHeight + 80
    document.documentElement.style.scrollPaddingTop = `${topbar.offsetHeight + 16}px`
    update()
  }

  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', measure)
  // Safari can run this script before the CSS is applied
  window.addEventListener('load', measure)
  measure()
}
