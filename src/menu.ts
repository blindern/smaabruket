const offset = 150

/** Marks the menu link of the section currently in view. */
export function setupMenu() {
  const links = [
    ...document.querySelectorAll<HTMLAnchorElement>('.topbar nav a[href^="#"]'),
  ]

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

  window.addEventListener('scroll', update, { passive: true })
  update()
}
