import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { parseLinks } from '../src/config.js'

test('the published configuration contains a game URL and a Twitter profile', async () => {
  const file = new URL('../public/site-config.json', import.meta.url)
  const config = JSON.parse(await readFile(file, 'utf8'))
  const { game, twitter, handle } = parseLinks(config)
  assert.ok(game && twitter && handle)
})

test('a new profile changes the displayed account, including legacy twitter.com URLs', () => {
  for (const domain of ['x.com', 'www.twitter.com']) {
    const links = parseLinks({
      gameUrl: 'https://play.example.org/start?ref=site#login',
      twitterUrl: `https://${domain}/New_Name9/?lang=en`,
    })
    assert.deepEqual(links, {
      game: 'https://play.example.org/start?ref=site#login',
      twitter: `https://${domain}/New_Name9/?lang=en`,
      handle: '@New_Name9',
    })
  }
})

test('invalid URLs disable only the affected destination', () => {
  assert.deepEqual(parseLinks(null), { game: '', twitter: '', handle: '' })
  for (const gameUrl of ['javascript:alert(1)', '/relative', 'data:text/plain,abc', '']) {
    const links = parseLinks({ gameUrl, twitterUrl: 'https://x.com/Example' })
    assert.equal(links.game, '')
    assert.equal(links.handle, '@Example')
  }
  for (const twitterUrl of ['https://example.org/wrong', 'https://x.com/', 'https://x.com/a/status/3']) {
    const links = parseLinks({ twitterUrl, gameUrl: 'http://localhost:8765/' })
    assert.equal(links.game, 'http://localhost:8765/')
    assert.equal(links.twitter, '')
    assert.equal(links.handle, '')
  }
})
