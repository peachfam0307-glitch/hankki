// 📸 새해 편지 — 설 연휴로 날짜를 돌려 놓고 「한끼 소식」 줄과 편지를 찍는다. node scripts/_shot-새해편지-1231.mjs <폴더>
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { SEED_COACH_SEEN } from '../src/coach.js'
const OUT = process.argv[2], DIST = join(new URL('..', import.meta.url).pathname, 'dist'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.startsWith('/hankki')) p = p.slice(7); if (p === '/' || !p) p = '/index.html'; let b, t = MIME[extname(p)] || 'application/octet-stream'; try { b = readFileSync(join(DIST, p)) } catch { b = readFileSync(join(DIST, 'index.html')); t = 'text/html' } s.writeHead(200, { 'content-type': t }); s.end(b) })
await new Promise((r) => srv.listen(0, r)); const b = await chromium.launch({ executablePath: process.env.SMOKE_CHROMIUM || undefined }); let 실패 = 0
const 본다 = (n, 참, 덧 = '') => { if (!참) 실패++; console.log(참 ? '  ✓' : '  ✗', n, 덧) }
for (const [날, 있어야] of [['2027-02-04', 0], ['2027-02-06', 1], ['2027-02-15', 0]]) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block' }); await c.addInitScript(SEED_COACH_SEEN)
  await c.addInitScript(() => { for (const [k, v] of [['hankki:onboarded', '1'], ['hankki:news:off', '1'], ['hankki:nudge:cloudgate', '1'], ['hankki:push:consent', 'no']]) localStorage.setItem(k, v) })
  const p = await c.newPage(); await p.clock.setFixedTime(new Date(날 + 'T03:00:00Z')); await p.goto(`http://127.0.0.1:${srv.address().port}/hankki/`); await p.waitForTimeout(1800)
  await p.locator('.news-card').first().click(); await p.waitForTimeout(700); const n = await p.locator('[data-letter]').count(); 본다(`${날} 편지 줄 ${있어야 ? '있다' : '없다'}`, n === 있어야)
  if (n) {
    if (OUT) await p.screenshot({ path: OUT + '/편지1-소식.png' }); await p.locator('[data-letter]').click(); await p.waitForTimeout(1200); 본다('누르면 편지가 열린다', (await p.locator('.lt').count()) === 1)
    본다('옆으로 안 넘친다', await p.evaluate(() => { const e = document.querySelector('.lt'); return e.scrollWidth <= e.clientWidth }))
    if (OUT) for (let i = 0; i < 5; i++) { await p.evaluate((i) => { const e = document.querySelector('.lt'); e.scrollTop = i * (e.clientHeight - 60) }, i); await p.waitForTimeout(250); await p.screenshot({ path: `${OUT}/편지${i + 2}.png` }) }
    await p.getByText('잘 읽었어요').click(); await p.waitForTimeout(400); 본다('닫으면 소식으로 돌아온다', (await p.locator('.lt').count()) === 0 && (await p.locator('[data-letter]').count()) === 1)
  }
  await c.close()
}
await b.close(); srv.close(); console.log(실패 ? `⛔ ${실패}칸 실패` : '✅ 전부 통과'); process.exit(실패 ? 1 : 0)
