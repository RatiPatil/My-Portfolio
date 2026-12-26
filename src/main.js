const root = document.documentElement
const theme = document.querySelector('.theme')
const menu = document.querySelector('.toggle')
const nav = document.querySelector('nav')
const links = [...nav.querySelectorAll('a')]
const sections = links.map(link => document.querySelector(link.hash))
const header = document.querySelector('header')

function updateTheme() {
  const dark = root.dataset.theme === 'dark'
  theme.setAttribute('aria-pressed', String(dark))
  theme.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon')
}
updateTheme()
theme.hidden = false
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  updateTheme()
  try { localStorage.setItem('theme', root.dataset.theme) } catch { /* Session only. */ }
})

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
}
menu.hidden = false
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false)
    menu.focus()
  }
})
// The menu follows its toggle in the mobile keyboard order.
const mobile = matchMedia('(max-width:740px)')
function positionNav() {
  setMenu(false)
  if (mobile.matches) header.firstElementChild.append(nav)
  else header.firstElementChild.insertBefore(nav, theme.parentElement)
}
mobile.addEventListener('change', positionNav)
positionNav()

let active
function highlight() {
  const end = scrollY + innerHeight >= root.scrollHeight - 2
  const target = sections.findIndex(section => '#' + section.id === location.hash)
  const finalSection = target > 0 && sections[target].getBoundingClientRect().top >= header.offsetHeight - 2
    ? target : sections.length - 1
  const at = end ? finalSection : sections.findLastIndex(el =>
    el.getBoundingClientRect().top <= header.offsetHeight + 90)
  const current = links[Math.max(0, at)]
  if (current === active) return
  links.forEach(link => link.removeAttribute('aria-current'))
  current.setAttribute('aria-current', 'location')
  active = current
}
window.addEventListener('scroll', highlight, { passive: true })
window.addEventListener('resize', highlight)
window.addEventListener('hashchange', highlight)
highlight()

// Without dialog support each project links directly to the source.
for (const link of document.querySelectorAll('[data-dialog]')) {
  const dialog = document.getElementById(link.dataset.dialog)
  if (!dialog.showModal) continue
  link.setAttribute('aria-haspopup', 'dialog')
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    dialog.showModal()
  })
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close()
  })
}

const copy = document.querySelector('#copy-email')
const message = document.querySelector('[role=status]')
let timeout
if (navigator.clipboard?.writeText) copy.hidden = false
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copy.previousElementSibling.textContent.trim())
    message.textContent = 'Email copied'
  } catch {
    message.textContent = 'Select the email address to copy it.'
  }
  clearTimeout(timeout)
  timeout = setTimeout(() => { message.textContent = '' }, 2600)
})

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('appear')
      observer.unobserve(entry.target)
    }
  }, { threshold: 0.05 })
  document.querySelectorAll('[data-reveal]').forEach(item => observer.observe(item))
}
