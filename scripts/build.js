import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'

// Include only the public site, never project files or environment settings.
rmSync('dist', { recursive: true, force: true })
mkdirSync('dist/images', { recursive: true })
cpSync('public', 'dist', { recursive: true })
cpSync('index.html', 'dist/index.html')
for (const file of ['index.css', 'theme.js', 'main.js']) cpSync('src/' + file, 'dist/' + file)

// A single, lightweight line pattern behind the portrait.
const lines = Array.from({length: 34}, (_, i) =>
  `<path d="M0 ${306+4*i} C210 ${290+7*i} 240 ${86+7*i} 499 ${204+4*i} S795 ${270+6*i} 1000 ${20+i*4}"/>`)
writeFileSync('dist/images/wave.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560">
<defs><linearGradient id="ink"><stop stop-color="#6aa88f" stop-opacity="0"/>
<stop offset=".28" stop-color="#78ac98" stop-opacity=".72"/>
<stop offset=".83" stop-color="#78ac98" stop-opacity=".78"/>
<stop offset="1" stop-color="#78ac98" stop-opacity="0"/></linearGradient></defs>
<g fill="none" stroke="url(#ink)" stroke-width=".9">${lines.join('')}</g></svg>`)
