// Run with Node 22.18 or newer. No external network or service secrets.
import assert from 'node:assert/strict'
import { loadHomeLists } from '../lib/home-data.ts'

const upstream = 'https://gaza-aid-platform-backend-five.vercel.app/api/v1'
for (const [env, base, proxy] of [
  ['production', upstream, false],
  ['preview', upstream + '/', true],
  ['preview', 'https://example.invalid/api/v1', false],
  ['preview', '', false],
]) {
  process.env.VERCEL_ENV = env
  process.env.NEXT_PUBLIC_API_URL = base
  const { default: config } = await import('../next.config.mjs?' + env + base)
  assert.equal(config.env?.NEXT_PUBLIC_PROXY_LISTS === '1', proxy)
  if (!base) assert.equal(config.env.NEXT_PUBLIC_API_URL, '/api/v1')
}

process.env.NEXT_PUBLIC_API_URL = 'https://example.invalid/api/v1'
let calls = 0
global.fetch = async (url, options) => {
  calls++
  assert.ok(url.startsWith(process.env.NEXT_PUBLIC_API_URL + '/'))
  assert.ok(url.endsWith('&locale=ar'))
  assert.equal(options.headers, undefined)
  assert.equal(options.redirect, 'error')
  assert.equal(options.next.revalidate, 60)
  return url.includes('/categories?') ? Response.json({ success: true, data: [{id:'one'}] }) : new Response('', {status:503})
}
assert.deepEqual(await loadHomeLists(), [[{id:'one'}], undefined])
assert.equal(calls, 2)
global.fetch = async () => Response.json({success:true, data:[null]})
assert.deepEqual(await loadHomeLists(), [undefined, undefined])
console.log('PASS preview routing, anonymous list caching, partial failure and malformed data')
