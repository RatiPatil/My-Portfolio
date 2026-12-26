const root = document.documentElement
const theme = document.querySelector('.theme')
const menu = document.querySelector('.toggle')
const nav = document.querySelector('nav')
const links = [...nav.querySelectorAll('a')]
const sections = links.map(link => document.querySelector(link.hash))
const header = document.querySelector('header')

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const motion = document.querySelector('.motion')
const rail = document.querySelector('.viewport')
const replica = rail.querySelector('.ticker').cloneNode(true)
replica.setAttribute('aria-hidden', 'true')
rail.append(replica)
rail.classList.add('moving')

function motionState() {
  const paused = root.hasAttribute('data-paused')
  motion.hidden = reduced.matches
  motion.setAttribute('aria-label', paused ? 'Resume animations' : 'Pause animations')
  motion.title = motion.getAttribute('aria-label')
  motion.querySelector('use').setAttribute('href', paused ? '#play' : '#pause')
}
motion.addEventListener('click', () => {
  root.toggleAttribute('data-paused')
  motionState()
  try { localStorage.setItem('motion', root.hasAttribute('data-paused') ? 'paused' : 'playing') } catch { /* Session only */ }
})
reduced.addEventListener('change', motionState)
motionState()

function updateTheme() {
  const light = root.dataset.theme === 'light'
  theme.setAttribute('aria-pressed', String(light))
  theme.querySelector('use').setAttribute('href', light ? '#moon' : '#sun')
}
updateTheme()
theme.hidden = false
theme.addEventListener('click', () => {
  const changePalette = () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light'
    updateTheme()
    try { localStorage.setItem('palette', root.dataset.theme) } catch { /* Session only. */ }
  }
  if (document.startViewTransition && !reduced.matches && !root.hasAttribute('data-paused')) {
    document.startViewTransition(changePalette)
  } else changePalette()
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
const mobile = matchMedia('(max-width:840px)')
function positionNav() {
  setMenu(false)
  if (mobile.matches) header.firstElementChild.append(nav)
  else header.firstElementChild.insertBefore(nav, theme.parentElement)
}
mobile.addEventListener('change', positionNav)
positionNav()

const progress = document.querySelector('.progress')
let active
function highlight() {
  const max = Math.max(1, root.scrollHeight - innerHeight)
  progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / max)) + ')'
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
  function dismiss(event) {
    event.preventDefault()
    if (dialog.classList.contains('closing')) return
    if (reduced.matches || root.hasAttribute('data-paused')) return dialog.close()
    dialog.classList.add('closing')
    setTimeout(() => {
      dialog.close()
      dialog.classList.remove('closing')
    }, 185)
  }
  dialog.addEventListener('cancel', dismiss)
  dialog.querySelector('form').addEventListener('submit', dismiss)
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dismiss(event)
  })
}

const message = document.querySelector('.contact-emails [role=status]')
let timeout
for (const row of document.querySelectorAll('.contact-actions')) {
  const copy = row.querySelector('button')
  const address = row.querySelector('a').textContent.trim()
  if (navigator.clipboard?.writeText) copy.hidden = false
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address)
      message.textContent = address + ' copied'
    } catch {
      message.textContent = 'Select the email address to copy it.'
    }
    clearTimeout(timeout)
    timeout = setTimeout(() => { message.textContent = '' }, 2600)
  })
}

if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('appear')
      observer.unobserve(entry.target)
    }
  }, { threshold: 0.05 })
  document.querySelectorAll('[data-reveal]').forEach(item => observer.observe(item))
}

// Subtle depth in the light behind the portrait. The person stays still.
const stage = document.querySelector('.hero')
const halo = stage.querySelector('.celestial')
const fine = matchMedia('(hover:hover) and (pointer:fine)')
stage.addEventListener('pointermove', event => {
  if (reduced.matches || !fine.matches || root.hasAttribute('data-paused')) return
  const bounds = stage.getBoundingClientRect()
  const dx = 18 * ((event.clientX - bounds.left) / bounds.width - .5)
  const dy = 14 * ((event.clientY - bounds.top) / bounds.height - .5)
  halo.style.setProperty('--dx', dx + 'px')
  halo.style.setProperty('--dy', dy + 'px')
})
stage.addEventListener('pointerleave', () => {
  halo.style.removeProperty('--dx')
  halo.style.removeProperty('--dy')
})
