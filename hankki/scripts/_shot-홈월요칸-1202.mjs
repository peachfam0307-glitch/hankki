// 📸 홈 「이번 주 재료」 칸 — 그날(KST 아침) 폰 폭으로 찍기 (2026-12-02 · 창업자 「홈칸에 옆으로 밀게 해서 다 넣으면」)
// 쓰는 법: SMOKE_CHROMIUM=… AT=2026-12-07T00:30:00Z OUT=<폴더> node scripts/_shot-홈월요칸-1202.mjs
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync, mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
const OUT = process.env.OUT || '/tmp/홈샷'; mkdirSync(OUT, { recursive: true })
const DIST = join(new URL('..', import.meta.url).pathname, 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => {
  let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || p === '') p = '/index.html'
  let body, type = MIME[extname(p)] || 'application/octet-stream'
  try { body = readFileSync(join(DIST, p)) } catch { body = readFileSync(join(DIST, 'index.html')); type = 'text/html' }
  s.writeHead(200, { 'content-type': type }); s.end(body)
})
await new Promise((r) => srv.listen(4392, r))
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
const 순간 = new Date(process.env.AT).getTime()
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul', deviceScaleFactor: 2 })
const p = await ctx.newPage()
await p.addInitScript(SEED_COACH_SEEN)
await p.addInitScript(() => { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') })
await p.addInitScript(`{ const 고정=${순간}; const R=Date; Date=class extends R{constructor(...a){if(!a.length)super(고정);else super(...a)} static now(){return 고정}}; Date.parse=R.parse; Date.UTC=R.UTC }`)
await p.goto('http://127.0.0.1:4392/hankki/', { waitUntil: 'networkidle' })
await p.waitForTimeout(1500)
const 칸 = await p.$('.week-pair')
if (!칸) { console.log('⛔ 주간 칸 없음'); process.exit(1) }
await 칸.scrollIntoViewIfNeeded()
console.log((await 칸.innerText()).split('\n').filter(Boolean).join(' / '))
await 칸.screenshot({ path: join(OUT, `월요칸-${process.env.AT.slice(0, 10)}.png`) })
const 레일 = await p.$('.week-pair .weekly-row.rail')
if (레일) { await 레일.evaluate((e) => (e.scrollLeft = e.scrollWidth)); await p.waitForTimeout(300); await 칸.screenshot({ path: join(OUT, `월요칸-${process.env.AT.slice(0, 10)}-민뒤.png`) }) }
await b.close(); srv.close()
