import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, readdirSync } from 'node:fs'

const read = path => readFileSync(path, 'utf8')
const html = read('dist/index.html')
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1])
const vercel = JSON.parse(read('vercel.json'))
const netlify = read('netlify.toml')

test('Section links, dialogs and project repositories agree', () => {
  assert.equal(new Set(ids).size, ids.length)
  for (const [, id] of html.matchAll(/(?:href="#|aria-labelledby="|aria-controls="|data-dialog=")([^"]+)"/g)) {
    assert.ok(ids.includes(id), id)
  }
  const projects = [...html.matchAll(/<article class="project"[\s\S]*?<\/article>/g)]
  assert.equal(projects.length, 4)
  for (const [project] of projects) {
    const [,href,id] = project.match(/<a href="(https:[^"]+)" data-dialog="([^"]+)"/)
    const [,dialog] = project.split('<dialog id="' + id + '"')
    assert.ok(dialog.includes('href="' + href + '"'))
    assert.ok(project.includes('src="/images/' + id + '.svg"'))
  }
})

test('Both featured applications have live links on their cards and in their dialogs', () => {
  for (const url of ['https://codovate.in/', 'https://pharmasafe-frontend.onrender.com/']) {
    assert.ok(html.includes('class="live" href="' + url + '"'))
    assert.ok(html.includes('class="button primary" href="' + url + '"'))
  }
})

test('The tab icon uses the header logo with a multi-size ICO fallback', () => {
  const logo = html.match(/class="logo"[^>]*><img src="([^"]+)"/)[1]
  assert.equal(logo, '/ratikant-r.svg')
  assert.ok(html.includes('<link rel="icon" href="' + logo + '"'))
  assert.ok(html.includes('<link rel="icon" href="/favicon.ico"'))
  const ico = readFileSync('dist/favicon.ico')
  assert.equal(ico.readUInt16LE(2), 1)
  assert.equal(ico.readUInt16LE(4), 3)
  assert.deepEqual([6,22,38].map(pos => ico[pos]), [16,32,48])
})

test('All local assets resolve and a PDF is included', () => {
  for (const [,path] of (html + read('dist/index.css')).matchAll(/(?:src="|href="|url\()(\/[^")]+)/g)) {
    assert.ok(existsSync('dist' + path), path)
  }
  assert.ok(read('dist/resume/Ratikant_Patil_Resume.pdf').startsWith('%PDF-'))
  assert.ok(read('dist/images/ratikant-patil.webp').startsWith('RIFF'))
})

test('Build contains only approved web assets and no external resources', () => {
  for (const path of readdirSync('dist', { recursive: true, withFileTypes: true })) {
    if (!path.isDirectory()) assert.match(path.name, /^(?:favicon\.ico|LICENSE\.txt|index\.html|index\.css|main\.js|theme\.js|Ratikant_Patil_Resume\.pdf|ratikant-patil\.webp|[\w-]+\.woff|[\w-]+-OFL\.txt|[\w-]+\.svg)$/)
  }
  assert.doesNotMatch(html, /<(?:script|img|link(?! rel="canonical"))\b[^>]*(?:src|href)="(?!\/(?!\/))/i)
  assert.doesNotMatch(html, /\son\w+=|<iframe|javascript:/i)
  for (const [tag] of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) assert.match(tag, /rel="noopener noreferrer"/)
})

test('Both hosts enforce matching policies and support old bookmarks', () => {
  for (const {key,value} of vercel.headers[0].headers) {
    assert.ok(netlify.includes(key + ' = "' + value + '"'))
  }
  const csp = vercel.headers[0].headers.find(header => header.key === 'Content-Security-Policy').value
  assert.match(csp, /default-src 'none'/)
  assert.match(csp, /frame-ancestors 'none'/)
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval/)
  for (const route of vercel.redirects) {
    assert.ok(ids.includes(route.destination.slice(2)))
    assert.ok(netlify.includes('from = "' + route.source + '"'))
  }
})
