// Chrome is supplied by the GitHub-hosted runner. The production site has no JS dependencies.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const base = 'http://127.0.0.1:4173'
const browser = await chromium.launch({ channel: 'chrome' })
mkdirSync('screenshots', { recursive: true })
try {
  for (const width of [1440, 390, 768, 320, 1024]) {
    const page = await browser.newPage({
      viewport: { width, height: width < 700 ? 860 : 960 },
      reducedMotion: width === 320 ? 'reduce' : 'no-preference'
    })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
    page.setDefaultTimeout(6000)
    await page.goto(base)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => document.querySelector('.headshot img').naturalWidth > 0)
    await page.evaluate(() => Promise.all(document.getAnimations()
      .filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished)))
    const info = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      titleHeight: document.querySelector('h1').getBoundingClientRect().height,
      lineHeight: parseFloat(getComputedStyle(document.querySelector('h1')).lineHeight),
      rings: document.querySelector('.orbit').getAnimations().length,
    }))
    console.log(width, info)
    await page.screenshot({ path: 'screenshots/home-' + width + '.png' })
    assert.ok(info.overflow <= 1)
    assert.ok(info.titleHeight < info.lineHeight * 1.5)
    assert.equal(info.rings, width === 320 ? 0 : 1)
    if (width === 1440 || width === 390) {
      await page.getByRole('button', {name:'Pause animations'}).click()
      assert.equal(await page.locator('.orbit-a').evaluate(el => getComputedStyle(el).animationPlayState), 'paused')
      await page.getByRole('button', {name:'Resume animations'}).click()
      const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.resume').click()])
      assert.deepEqual(readFileSync(await download.path()), readFileSync('public/resume/Ratikant_Patil_Resume.pdf'))
    }
    if (width <= 840) await page.locator('.toggle').click()
    await page.locator('nav a[href="#projects"]').click()
    await page.waitForURL('**/#projects')
    await page.waitForFunction(() => Math.abs(document.querySelector('#projects').getBoundingClientRect().top -
      document.querySelector('header').offsetHeight) < 3)
    if (width === 1440 || width === 390) {
      await page.waitForFunction(() => [...document.querySelectorAll('.cover img')].slice(0,2).every(img => img.complete && img.naturalWidth))
      await page.evaluate(() => Promise.all(document.querySelectorAll('.project')[0].getAnimations().map(a => a.finished)))
      await page.screenshot({ path: 'screenshots/projects-' + width + '.png' })
      for (const name of ['PharmaSafe','Codovate']) {
        await page.getByRole('link', {name: 'Live demo of ' + name}).click({trial:true})
      }
    }
    for (const id of ['codovate','pharmasafe','codefledge','lingua']) {
      const card = page.locator('[data-dialog="' + id + '"]')
      await card.click()
      const modal = page.locator('dialog[open]')
      await modal.waitFor()
      if (id === 'pharmasafe') {
        assert.equal(await modal.locator('.primary').getAttribute('href'), 'https://pharmasafe-frontend.onrender.com/')
      }
      await page.keyboard.press('Escape')
      await modal.waitFor({state:'hidden'})
    }
    const addresses = ['ratikantpatil413@gmail.com', 'patilratikant8@gmail.com']
    const shortcuts = page.locator('.profiles a[href^="mailto:"]')
    assert.deepEqual(await shortcuts.evaluateAll(links => links.map(link => link.href)), Array(2).fill('mailto:' + addresses[0]))
    await page.context().grantPermissions(['clipboard-read','clipboard-write'], { origin:base })
    for (const email of addresses) {
      const link = page.getByRole('link', { name:email, exact:true })
      assert.equal(await link.getAttribute('href'), 'mailto:' + email)
      await page.getByRole('button', { name:'Copy ' + email }).click()
      await page.getByRole('status').filter({ hasText:email + ' copied' }).waitFor()
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), email)
    }
    await page.locator('.theme').click()
    await page.waitForSelector('html[data-theme="light"]')
    assert.deepEqual(errors, [])
    await page.close()
  }
} finally { await browser.close() }
