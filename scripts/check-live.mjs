// A deployment may finish after CI. Compare public content without logging user data.
import {readFileSync} from 'node:fs'
import {setTimeout as delay} from 'node:timers/promises'

const domain = 'https://ratikantpatil.netlify.app'
const files = ['/index.html','/main.js','/index.css','/resume/Ratikant_Patil_Resume.pdf']
const updated = new Set()
for (let attempt = 0; attempt < 4; attempt++) {
  await Promise.all(files.filter(file => !updated.has(file)).map(async file => {
    const path = file === '/index.html' ? '/' : file
    try {
      const response = await fetch(domain + path, {signal: AbortSignal.timeout(9000)})
      if (!response.ok) return
      const bytes = Buffer.from(await response.arrayBuffer())
      const local = readFileSync('dist' + file)
      const matches = bytes.equals(local)
      if (matches) {
        console.log('Public deployment matches the build', path)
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
