import assert from 'node:assert/strict'
import { readFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const target = 'chrome'
const output = process.env.SITE_SCREENSHOTS
if (output) await mkdir(output, { recursive: true })
const links = JSON.parse(await readFile('dist/site-config.json', 'utf8'))
// Serve the actual build below a prefix to catch accidentally root-relative URLs.
const server = await preview({
  base: '/site/',
  preview: { host: '127.0.0.1', port: 0, open: false },
})
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const home = origin + '/site/'
let browser

async function capture(page, name) {
  if (output) await page.screenshot({ path: join(output, target + '-' + name + '.png') })
}

async function openSite(touch) {
  const context = await browser.newContext({
    viewport: touch ? { width: 360, height: 800 } : { width: 1366, height: 768 },
    hasTouch: touch,
    isMobile: touch,
    reducedMotion: 'reduce',
  })
  const errors = []
  const outbound = []
  // Verify actual new-tab destinations without contacting third parties.
  await context.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin === origin) {
      // Native video controls can use in-memory blob: icons.
      if (url.protocol !== 'blob:' && !url.pathname.startsWith('/site/')) {
        errors.push('Wrong base: ' + url.pathname)
      }
      return route.continue()
    }
    outbound.push(url.href)
    return route.fulfill({ contentType: 'text/plain', body: 'Test destination' })
  })
  const page = await context.newPage()
  page.setDefaultTimeout(12000)
  page.on('pageerror', err => errors.push(err.message))
  page.on('response', res => {
    if (res.status() >= 400) errors.push(res.status() + ' ' + res.url())
  })
  const mediaRequests = []
  const panoramas = new Set()
  page.on('request', req => {
    if (/\.(mp4|mp3)$/.test(req.url())) mediaRequests.push(req.url())
    if (/\/horizon-(?!thumb).*\.webp$/.test(req.url())) {
      panoramas.add(req.url().includes('portrait') ? 'portrait' : 'landscape')
    }
  })
  await page.goto(home)
  await page.waitForSelector('.calls a[href]')
  await page.evaluate(() => document.fonts.ready)
  await page.locator('header .brand img, #game-title img, .network img').evaluateAll(images => Promise.all(images.map(i => i.decode())))
  assert.equal(await page.locator('.terrain img[src]').count(), 0, 'Keep the map off the initial request path')
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  assert.match(await page.title(), /^Nightfalls Protocol \|/)
  assert.equal(await page.locator('header .brand').getAttribute('aria-label'), 'Nightfalls Protocol')
  assert.equal(await page.locator('#game-title').getAttribute('aria-label'), 'Nightfalls Protocol')
  assert.equal(await page.locator('#game-title img[alt]:not(.insignia)').getAttribute('alt'), 'Nightfalls')
  assert.deepEqual(await page.locator('.hero-body .network').allTextContents(), ['First game on X Layer'])
  assert.equal(await page.locator('.network').getByRole('img', { name: 'OKX', exact: true }).count(), 1)
  assert.deepEqual(await page.locator('footer .contract').allTextContents(), ['CA: 0x82859c467e74400f80b95a248dedbb0a5572231b'])
  assert.deepEqual([...panoramas], [touch ? 'portrait' : 'landscape'])
  assert.deepEqual(mediaRequests, [], 'Media must load on demand')
  assert.deepEqual(outbound, [], 'Landing page must not require external services')
  return { page, context, errors, outbound }
}

async function checkLayout(page, width, height) {
  await page.setViewportSize({ width, height })
  await page.waitForFunction(portrait => {
    const image = document.querySelector('.panorama img')
    return image.naturalWidth && image.currentSrc.includes('portrait') === portrait
  }, width <= height)
  const issues = await page.evaluate(() => {
    const box = selector => document.querySelector(selector).getBoundingClientRect()
    const problems = []
    if (document.documentElement.scrollWidth > innerWidth) problems.push('Horizontal overflow')
    if (box('.hero-body').top < box('header').bottom) problems.push('Header overlap')
    if (box('header .brand').right + 10 > box('.header-actions').left) problems.push('Crowded wordmark')
    if (box('.hero').bottom > innerHeight + 1) problems.push('Frame below the fold')
    if (box('.calls').bottom >= box('.hero-base').top) problems.push('Button overlap')
    if (box('.hero-base').bottom > innerHeight + 1) problems.push('Controls below the fold')
    const xLayer = box('.x-layer img')
    const okx = box('.network img[alt="OKX"]')
    if (xLayer.right >= okx.left || Math.abs(xLayer.y - okx.y) > 3) problems.push('Misaligned network logos')
    for (const logo of [xLayer, okx]) {
      if (logo.height < 18 || logo.left < 0 || logo.right > innerWidth ||
          logo.top < box('#game-title').bottom || logo.bottom > box('.calls').top) problems.push('Clipped or undersized network logo')
    }
    const contract = document.querySelector('footer .contract')
    if (!contract.clientHeight || contract.scrollWidth > contract.clientWidth + 1) problems.push('Clipped contract address')
    const pins = [...document.querySelectorAll('.pin')]
    for (const [index, pin] of pins.entries()) {
      const label = pin.querySelector('span')
      if (label.clientHeight > parseFloat(getComputedStyle(label).lineHeight) * 2) problems.push('Wrapped city name')
      const a = pin.getBoundingClientRect()
      for (const other of pins.slice(index + 1)) {
        const b = other.getBoundingClientRect()
        if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) problems.push('Overlapping cities')
      }
    }
    for (const selector of ['header .twitter', '.hero-body .network', '.x-layer img', '.network img[alt="OKX"]',
      '.calls a', '.watch', '.sound button', '.thumb']) {
      const el = document.querySelector(selector)
      const rect = box(selector)
      const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
      if (!rect.width || !el.contains(hit) || el.scrollWidth > el.clientWidth + 1) problems.push(selector)
    }
    return problems
  })
  assert.deepEqual(issues, [], width + '×' + height + ' ' + issues.join(', '))
  await capture(page, width + 'x' + height)
}

async function checkLinks(page, config) {
  const game = await page.locator('.action[href]').evaluateAll(list => list.map(el => el.href))
  const social = await page.locator('.twitter').evaluateAll(list => list.map(el => el.href))
  assert.deepEqual(game, Array(3).fill(new URL(config.gameUrl).href))
  assert.deepEqual(social, Array(2).fill(new URL(config.twitterUrl).href))
  const handle = new URL(config.twitterUrl).pathname.split('/')[1]
  assert.equal(await page.locator('footer .twitter').innerText(), '@' + handle)
}

async function checkMedia(page, tap) {
  const press = selector => tap ? page.tap(selector) : page.click(selector)
  await press('.sound button')
  await page.waitForFunction(() => document.querySelector('audio').currentTime > 0)
  if (tap) await press('.watch')
  else {
    await page.focus('.watch')
    await page.keyboard.press('Enter')
  }
  await page.waitForFunction(() => document.querySelector('video')?.currentTime > 0)
  assert.ok(await page.locator('audio').evaluate(el => el.paused))
  await page.locator('track').evaluate(el => { el.track.mode = 'hidden' })
  await page.waitForFunction(() => document.querySelector('track').track.cues?.length === 4)
  await capture(page, tap ? 'touch-film' : 'film')
  if (tap) await press('.film-header button')
  else await page.keyboard.press('Escape')
  await page.waitForSelector('dialog', { state: 'hidden' })
  await page.waitForFunction(() => !document.querySelector('audio').paused)
  if (!tap) assert.ok(await page.locator('.watch').evaluate(el => el === document.activeElement))
  await press('.sound button')
  assert.ok(await page.locator('audio').evaluate(el => el.paused))
}

async function checkSections(page, tap) {
  const press = selector => tap ? page.tap(selector) : page.click(selector)
  const navigate = async id => {
    if (tap) await press('.menu-toggle')
    await press('nav a[href="#' + id + '"]')
    await page.waitForSelector('nav a[aria-current][href="#' + id + '"]', { state: 'attached' })
    assert.equal(new URL(page.url()).hash, '#' + id)
  }
  await navigate('gameplay')
  await press('.feature:nth-last-child(2) button')
  await page.waitForFunction(() => document.querySelector('.still img').currentSrc.includes('camera-siege'))
  assert.ok(await page.isVisible('.feature:nth-last-child(2) p'))
  await navigate('world')
  await page.waitForFunction(() => [...document.querySelectorAll('.terrain img')].every(image => image.naturalWidth))
  assert.equal(await page.locator('.tower').count(), 3)
  await press('.pin.spire')
  assert.equal(await page.locator('.briefing h3').textContent(), 'Cinder Spire')
  await press('.pin.northstar')
  assert.equal(await page.locator('.briefing h3').textContent(), 'Northstar')
  await press('.pin.frosthold')
  assert.equal(await page.locator('.briefing h3').textContent(), 'Frosthold')
  await capture(page, tap ? 'touch-world' : 'world')
  await navigate('faq')
  await press('summary')
  assert.ok(await page.isVisible('details[open] p'))
  await press('summary')
  assert.equal(await page.locator('details[open]').count(), 0)
  await press('.to-top')
  await page.waitForFunction(() => window.scrollY < 1)
}

async function desktop() {
  const { page, context, errors, outbound } = await openSite(false)
  await checkLayout(page, 1024, 600)
  await checkLayout(page, 1920, 1080)
  await checkLayout(page, 1366, 768)
  await checkLinks(page, links)
  for (const selector of ['.calls a', 'header .twitter']) {
    const [tab] = await Promise.all([context.waitForEvent('page'), page.click(selector)])
    await tab.waitForLoadState()
    await tab.close()
  }
  assert.deepEqual(outbound, [links.gameUrl, links.twitterUrl].map(value => {
    const url = new URL(value)
    url.hash = ''
    return url.href
  }))
  await page.focus('.thumb')
  await page.keyboard.press('ArrowRight')
  await page.waitForSelector('.panorama .spire')
  assert.equal(await page.locator('.thumb:focus').getAttribute('aria-pressed'), 'true')
  await page.click('.step')
  await page.waitForSelector('.panorama .frosthold')
  await checkMedia(page, false)
  await checkSections(page, false)

  const updated = { gameUrl: 'https://game.example.org/play', twitterUrl: 'https://twitter.com/other_name' }
  let config = { ...updated, gameUrl: 'javascript:void(0)' }
  await page.route('**/site-config.json', route => route.fulfill({ json: config }))
  await page.reload()
  await page.waitForSelector('.notice')
  assert.equal(await page.locator('.action[href]').count(), 0)
  config = updated
  await page.click('.notice button')
  await page.waitForSelector('.calls a[href]')
  await checkLinks(page, updated)
  await page.reload()
  await page.waitForSelector('.calls a[href]')
  await checkLinks(page, updated)
  assert.deepEqual(errors, [])
  await context.close()
  console.log('Desktop and runtime configuration passed')
}

async function mobile() {
  const { page, context, errors } = await openSite(true)
  for (const [w, h] of [[320, 568], [390, 844], [412, 915], [568, 320], [844, 390], [360, 800]]) {
    await checkLayout(page, w, h)
  }
  await page.tap('.menu-toggle')
  await page.waitForSelector('nav', { state: 'visible' })
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('nav').isVisible(), false)
  assert.ok(await page.locator('.menu-toggle').evaluate(el => el === document.activeElement))
  await page.tap('.thumb[aria-label="Northstar"]')
  await page.waitForSelector('.panorama .northstar')
  await page.setViewportSize({ width: 844, height: 390 })
  assert.equal(await page.locator('.thumb[aria-pressed="true"]').getAttribute('aria-label'), 'Northstar')
  await checkMedia(page, true)
  await page.setViewportSize({ width: 360, height: 800 })
  await checkSections(page, true)
  assert.deepEqual(errors, [])
  await context.close()
  console.log('Simulated touch, rotation and mobile menu passed')
}

try {
  browser = await chromium.launch({ channel: target })
  console.log(target, browser.version())
  await desktop()
  await mobile()
} finally {
  await browser?.close()
  await server.close()
}
