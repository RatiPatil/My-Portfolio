// Check the public build. The hosting layer may rewrite the HTML.
import {readFileSync} from 'node:fs'
import {setTimeout as delay} from 'node:timers/promises'

const domain = 'https://ratikantpatil.netlify.app'
const files = ['/index.html','/ratikant-r.svg','/favicon.ico','/main.js','/index.css','/resume/Ratikant_Patil_Resume.pdf',
  '/images/ratikant-patil.webp','/images/lingua.svg','/images/pharmasafe.svg','/images/codovate.svg']
const updated = new Set()
function checkPage(bytes) {
  const html = bytes.toString()
  const demos = [...html.matchAll(/<a\b[^>]*class=["']?live\b[^>]*>/g)].map(match => match[0])
  return /<link[^>]+rel=["']?icon["']?[^>]+ratikant-r\.svg/.test(html) &&
    html.includes('Java Full Stack Intern') && html.includes('I co-founded Codovate') &&
    html.includes('mailto:ratikantpatil413@gmail.com') && html.includes('mailto:patilratikant8@gmail.com') &&
    html.includes('/resume/Ratikant_Patil_Resume.pdf') && html.includes('portrait-shape') &&
    demos.some(tag => tag.includes('https://codovate.in/')) &&
    demos.some(tag => tag.includes('https://pharmasafe-frontend.onrender.com/'))
}

for (let attempt = 0; attempt < 4; attempt++) {
  await Promise.all(files.filter(file => !updated.has(file)).map(async file => {
    const path = file === '/index.html' ? '/' : file
    try {
      const response = await fetch(domain + path, {signal: AbortSignal.timeout(9000)})
      if (!response.ok) return
      const bytes = Buffer.from(await response.arrayBuffer())
      const matches = file === '/index.html' ? checkPage(bytes) : bytes.equals(readFileSync('dist' + file))
      if (matches) {
        console.log('Public deployment verified', path)
        updated.add(file)
      }
    } catch { console.warn('Could not check', path) }
  }))
  if (updated.size === files.length) break
  if (attempt < 3) await delay(5000)
}
if (updated.size !== files.length) {
  console.warn('Unconfirmed files:', files.filter(file => !updated.has(file)))
  process.exitCode = 1
}
