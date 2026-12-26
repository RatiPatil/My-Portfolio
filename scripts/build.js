import { cpSync, mkdirSync, rmSync } from 'node:fs'

// Include only the public site, never project files or environment settings.
rmSync('dist', { recursive: true, force: true })
mkdirSync('dist/images', { recursive: true })
cpSync('public', 'dist', { recursive: true })
cpSync('index.html', 'dist/index.html')
for (const file of ['index.css', 'theme.js', 'main.js']) cpSync('src/' + file, 'dist/' + file)

