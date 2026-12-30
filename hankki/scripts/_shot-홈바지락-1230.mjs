// 2/15 시계로 홈을 열어 「이번 주 재료」 칸을 찍는다
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
const DIST = '/home/user/dep/hankki/dist', OUT = process.argv[2]
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !p) p = '/index.html'
  let body, type = MIME[extname(p)] || 'application/octet-stream'; try { body = readFileSync(join(DIST, p)) } catch { body = readFileSync(join(DIST, 'index.html')); type = 'text/html' }
  s.writeHead(200, { 'content-type': type }); s.end(body) })
await new Promise((r) => srv.listen(0, r))
const { SEED_COACH_SEEN } = await import('/home/user/dep/hankki/src/coach.js')
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
await ctx.addInitScript(SEED_COACH_SEEN)
await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
const p = await ctx.newPage(); const 오류 = []; p.on('pageerror', (e) => 오류.push(e.message)); await p.clock.setFixedTime(new Date('2027-02-15T10:00:00+09:00'))
await p.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'load' }); await p.waitForTimeout(2500)
for (let i = 0; i < 3; i++) { if (!(await p.locator('.sheet-mask').count())) break; await p.keyboard.press('Escape'); await p.waitForTimeout(350) }
const t = p.getByText('바지락이 맛있을 때예요', { exact: false }).first()
console.log('문장', await t.count(), '바지락해장국', await p.getByText('바지락해장국').count(), '오류', 오류.length)
if (await t.count()) { await t.scrollIntoViewIfNeeded(); await p.waitForTimeout(900) }
await p.screenshot({ path: OUT }); await b.close(); srv.close()
