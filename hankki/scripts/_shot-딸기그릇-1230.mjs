// 🍓 2월 딸기 그릇 확인판 — 2/28 로 시계를 맞추고 12편이 목록·상세에서 딸기 그릇으로 뜨나 (node … <폴더>)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
const OUT = process.argv[2], DIST = join(new URL('..', import.meta.url).pathname, 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !p) p = '/index.html'
  let body, type = MIME[extname(p)] || 'application/octet-stream'; try { body = readFileSync(join(DIST, p)) } catch { body = readFileSync(join(DIST, 'index.html')); type = 'text/html' }
  s.writeHead(200, { 'content-type': type }); s.end(body) })
await new Promise((r) => srv.listen(0, r))
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const 편 = process.argv[3] ? process.argv[3].split(',') : ['계란새우덮밥', '닭다리살 크림덮밥', '오이참치김밥', '닭가슴살 샐러드 깻잎쌈밥', '닭가슴살 소보로덮밥', '닭가슴살 치즈 치밥', '치킨 부리또', '묵은지 소고기 삼각김밥', '참치마요 밥전', '극락 캔참치 덮밥', '아이 달걀덮밥', '양배추 계란 피자']
const b = await chromium.launch()
const 한조 = async (목록, k) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); await ctx.addInitScript(SEED_COACH_SEEN)
  await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
  const p = await ctx.newPage(); const 오류 = []; p.on('pageerror', (e) => 오류.push(e.message)); await p.clock.setFixedTime(new Date('2027-02-28T10:00:00+09:00'))
  await p.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'load' }); await p.waitForTimeout(2500)
  for (let i = 0; i < 3; i++) { if (!(await p.locator('.sheet-mask').count())) break; await p.keyboard.press('Escape'); await p.waitForTimeout(350) }
  await p.locator('.nav-item', { hasText: '레시피' }).first().click(); await p.waitForTimeout(900)
  for (const [i, t] of 목록.entries()) {
    const c = p.locator('button, a').filter({ hasText: t }).filter({ has: p.locator('img') }).first()
    await c.waitFor({ state: 'attached', timeout: 12000 }).catch(() => {}); if (!(await c.count())) { console.log('⛔ 목록에 없음', t); continue }
    await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500)
    const src = await c.evaluate((x) => [...x.querySelectorAll('img')].map((i) => `${i.currentSrc.split('/').slice(-2).join('/')} ${i.naturalWidth}`).join(' | ')); console.log(/strawberry/.test(src) ? '🍓' : '⛔', t, src)
    if (i === 0) { await p.waitForTimeout(2500); await p.screenshot({ path: `${OUT}/딸기-목록${k}.png` }); await c.click(); await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}/딸기-상세${k}.png` }); await p.goBack().catch(() => {}); await p.waitForTimeout(900) }
  }
  console.log('조', k, '오류', 오류.length, 오류[0] || ''); await ctx.close()
}
await Promise.all([0, 1, 2, 3].map((k) => 한조(편.filter((_, i) => i % 4 === k), k + 1)))
await b.close(); srv.close()
