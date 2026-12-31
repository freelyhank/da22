function webUrl(value) {
  try {
    const url = new URL(value)
    if (['https:', 'http:'].includes(url.protocol) && !url.username && !url.password) return url
  } catch {
    // Incomplete or missing entries should leave the other link usable.
  }
}

export function parseLinks(config) {
  const game = webUrl(config?.gameUrl)?.href || ''
  const profile = webUrl(config?.twitterUrl)
  const account = profile && /^(www\.)?(x|twitter)\.com$/.test(profile.hostname)
    && profile.pathname.match(/^\/([a-z0-9_]{1,15})\/?$/i)
  return {
    game,
    twitter: account ? profile.href : '',
    handle: account ? '@' + account[1] : '',
  }
}

export async function loadLinks() {
  try {
    const response = await fetch('./site-config.json', { cache: 'no-store' })
    if (response.ok) return parseLinks(await response.json())
  } catch {
    // The page, gallery and trailer remain available when the file is offline.
  }
  return parseLinks(null)
}
