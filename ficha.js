const art = {
  arrow: '<path d="M3 12h18m-8-8 8 8-8 8"/>',
  out: '<path d="M4 20 20 4M6 4h14v14"/>',
  down: '<path d="M12 3v18m-8-8 8 8 8-8"/>',
  up: '<path d="M12 21V3m8 8-8-8-8 8"/>',
  play: '<path fill="currentColor" d="M5 3 21 12 5 21Z"/>',
  plus: '<path d="M3 12h18M12 3v18"/>',
  expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  mobile: '<rect x="5.5" y="2" width="13" height="20" rx="3"/><path d="M11 18.5h2"/>',
  users:
    '<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 6 0 0 1 14 0v2m0-16a4 4 0 0 1 0 7m2 3q4 1 4 6"/>',
  grid: '<path fill="currentColor" stroke="none" d="M2 2h8v8H2zm12 0h8v8h-8zM2 14h8v8H2zm12 0h8v8h-8z"/>',
  restart: '<path d="M4 10a8.4 8.4 0 1 1 1 7M4 3v7h7"/>',
}
function icon(id) {
  return '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24">' + art[id] + '</svg>'
}
document.querySelectorAll('[data-i]').forEach((n) => (n.outerHTML = icon(n.dataset.i)))
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)')
const q = (s) => document.querySelector(s)
const stories = Array.from(document.querySelectorAll('.stories details'))
const small = matchMedia('(max-width: 780px)')
function showStory(item, fromCover = false) {
  const top = item.getBoundingClientRect().top
  stories.forEach((d) => (d.open = d === item))
  // En móvil el par de capturas acompaña al texto abierto. Mantén el título a la vista.
  if (fromCover) {
    ;(small.matches ? item : q('#diseno')).scrollIntoView({ block: small.matches ? 'start' : 'center' })
  } else if (small.matches && (item.getBoundingClientRect().top < 0 || top > innerHeight * 0.42)) {
    item.scrollIntoView({ block: 'start', behavior: 'instant' })
  }
}
stories.forEach((item) => {
  item.querySelector('summary').addEventListener('click', (event) => {
    event.preventDefault()
    showStory(item)
  })
})
document.querySelectorAll('.character,.marker-link').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const item = document.getElementById(link.hash.slice(1))
    showStory(item, true)
    if (event.detail === 0) item.querySelector('summary').focus({ preventScroll: true })
  })
})
const requested = stories.find((item) => '#' + item.id === location.hash)
if (requested) showStory(requested, true)
const belt = q('.belt')
window.addEventListener(
  'scroll',
  () => {
    if (!lessMotion.matches) belt.style.transform = 'translateX(-' + (40 + scrollY * 0.35) + 'px)'
  },
  { passive: true },
)
