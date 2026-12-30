// 📺 유튜브 편 상세 확인 — 2/28 시계로 레시피 이름을 열어 위(그림)와 원본 썸네일 자리를 찍는다 (node … <폴더> "<이름,이름>")
//   이 환경은 유튜브 그림 서버를 브라우저가 못 열 수 있어 썸네일은 <폴더>/썸/<영상id>.jpg 가 있으면 그걸 대신 준다(흉내)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync, existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
const OUT = process.argv[2], 편 = process.argv[3].split(','), DIST = join(new URL('..', import.meta.url).pathname, 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !p) p = '/index.html'
  let body, type = MIME[extname(p)] || 'application/octet-stream'; try { body = readFileSync(join(DIST, p)) } catch { body = readFileSync(join(DIST, 'index.html')); type = 'text/html' }
  s.writeHead(200, { 'content-type': type }); s.end(body) })
await new Promise((r) => srv.listen(0, r))
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const b = await chromium.launch()
const 하나 = async (t, k) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); await ctx.addInitScript(SEED_COACH_SEEN)
  await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
  const p = await ctx.newPage(); const 오류 = []; p.on('pageerror', (e) => 오류.push(e.message)); await p.clock.setFixedTime(new Date('2027-02-28T10:00:00+09:00'))
  await p.route('**/i.ytimg.com/vi/*/**', (r) => { const f = join(OUT, '썸', r.request().url().split('/vi/')[1].split('/')[0] + '.jpg'); return existsSync(f) ? r.fulfill({ path: f, contentType: 'image/jpeg' }) : r.continue() })
  await p.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'load' }); await p.waitForTimeout(2500)
  for (let i = 0; i < 3; i++) { if (!(await p.locator('.sheet-mask').count())) break; await p.keyboard.press('Escape'); await p.waitForTimeout(350) }
  await p.locator('.nav-item', { hasText: '레시피' }).first().click(); await p.waitForTimeout(900)
  const c = p.locator('button, a').filter({ hasText: t }).first(); await c.waitFor({ state: 'attached', timeout: 12000 }); await c.scrollIntoViewIfNeeded(); await c.click(); await p.waitForTimeout(1500)
  const 썸 = p.locator('img[src*="ytimg"]').first(); const 있음 = await 썸.count(); if (있음) { await 썸.scrollIntoViewIfNeeded(); await p.waitForTimeout(900) }
  console.log(있음 && (await 썸.evaluate((x) => x.naturalWidth)) > 0 ? '📺' : '⛔', t, '오류', 오류.length); await p.screenshot({ path: `${OUT}/${k + 1}.png` }); await ctx.close()
}
for (let i = 0; i < 편.length; i += 4) await Promise.all(편.slice(i, i + 4).map((t, j) => 하나(t, i + j)))
await b.close(); srv.close()
