// 🎄 홈 겨울 테마 확인판(2026-12-02 창업자 제보: 스티커 겹침·수금 잘림·눈 중간까지)
// 실행: node scripts/_shot-홈겨울-1202.mjs <출력폴더> [이름]
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync, mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
const OUT = process.argv[2]; const 이름 = process.argv[3] || 'home'
mkdirSync(OUT, { recursive: true })
const DIST = join(new URL('..', import.meta.url).pathname, 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => {
  let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || p === '') p = '/index.html'
  let body, type = MIME[extname(p)] || 'application/octet-stream'
  try { body = readFileSync(join(DIST, p)) } catch { body = readFileSync(join(DIST, 'index.html')); type = 'text/html' }
  s.writeHead(200, { 'content-type': type }); s.end(body)
})
await new Promise((r) => srv.listen(0, r))
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const ctx = await b.newContext({ viewport: { width: Number(process.argv[4] || 412), height: 900 }, deviceScaleFactor: 2 })
await ctx.addInitScript(SEED_COACH_SEEN)
await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
const p = await ctx.newPage()
await p.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'networkidle' })
await p.waitForTimeout(2500)
for (let i = 0; i < 3; i++) { if (!(await p.locator('.sheet-mask').count())) break; await p.keyboard.press('Escape'); await p.waitForTimeout(350) }
const 높이 = await p.evaluate(() => document.querySelector('.screen')?.scrollHeight)
console.log('season', await p.evaluate(() => document.documentElement.dataset.season), 'h', 높이)
for (let y = 0, n = 0; y < 높이 && n < 6; y += 800, n++) {
  await p.evaluate((y) => document.querySelector('.screen').scrollTo(0, y), y)
  await p.waitForTimeout(1500)
  await p.screenshot({ path: `${OUT}/${이름}-${n}.png` })
}
await b.close(); srv.close()
