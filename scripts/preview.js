import { createServer } from 'node:http'
import { readFileSync, readdirSync } from 'node:fs'
import { extname } from 'node:path'
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css',
  '.ico':'image/x-icon', '.svg':'image/svg+xml', '.woff':'font/woff', '.webp':'image/webp', '.pdf':'application/pdf' }
const config = JSON.parse(readFileSync('vercel.json'))
const files = new Set(readdirSync('dist', {recursive:true}).map(file => '/' + file.replaceAll('\\','/')))
createServer((req, res) => {
  for (const { key, value } of config.headers[0].headers) res.setHeader(key, value)
  const path = req.url.split('?')[0].replace(/^\/$/, '/index.html')
  const route = config.redirects.find(rule => rule.source === path)
  if (route) return res.writeHead(302, { Location: route.destination }).end()
  if (!files.has(path) || !types[extname(path)]) return res.writeHead(404).end()
  res.writeHead(200, { 'Content-Type': types[extname(path)] })
  res.end(readFileSync('dist' + path))
}).listen(4173, '127.0.0.1', () => console.log('Preview at http://127.0.0.1:4173'))
