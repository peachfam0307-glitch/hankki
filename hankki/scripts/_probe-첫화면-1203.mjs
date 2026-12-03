import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
const DIST = '/home/user/dep/hankki/dist'
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || p === '') p = '/index.html'; let body, type = MIME[extname(p)] || 'application/octet-stream'; try { body = readFileSync(join(DIST, p)) } catch { body = readFileSync(join(DIST, 'index.html')); type = 'text/html' } s.writeHead(200, { 'content-type': type }); s.end(body) })
await new Promise((r) => srv.listen(0, r))
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const ctx = await b.newContext({ viewport: { width: 412, height: 900 }, deviceScaleFactor: 2 })
await ctx.addInitScript(SEED_COACH_SEEN)
await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
const p = await ctx.newPage()
p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 200)))
p.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)) })
await p.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'networkidle' }); await p.waitForTimeout(8000)
for (let i = 0; i < 4; i++) { if (!(await p.locator('.sheet-mask').count())) break; await p.keyboard.press('Escape'); await p.waitForTimeout(400) }
await p.locator('.nav-item', { hasText: '레시피' }).first().evaluate((e) => e.click()); await p.waitForTimeout(1500)
const 찾 = process.argv[2] || '두루치기'
console.log('눌렀나', await p.evaluate((t) => { const c = [...document.querySelectorAll('button, a')].find((x) => (x.innerText || '').includes(t) && x.querySelector('img')); c?.click(); return c ? c.innerText.slice(0, 30) : null }, 찾))
await p.waitForTimeout(3000)
console.log('그릇바꾸기단추', await p.locator('[aria-label="그릇 바꾸기"]').count(), await p.evaluate(() => [...document.images].map((i) => i.currentSrc).filter((s) => /ev\/xmas/.test(s)).slice(0, 2)))
await p.screenshot({ path: process.argv[3] })
await b.close(); srv.close()
