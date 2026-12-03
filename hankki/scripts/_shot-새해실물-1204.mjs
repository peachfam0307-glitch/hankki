// 새해 테마 «실물» 확인 — 날짜를 2027-01-02 로 돌려 진짜 빌드를 찍는다(밝음·다크)
import { chromium } from 'playwright'
import { createServer } from 'http'; import { readFileSync, existsSync } from 'fs'; import { join, extname } from 'path'
const root = '/home/user/dep/hankki/dist', 밖 = process.argv[2]
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !extname(p)) p = '/index.html'; const f = join(root, p); if (!existsSync(f)) { s.statusCode = 404; return s.end() } s.setHeader('content-type', { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }[extname(f)] || 'application/octet-stream'); s.end(readFileSync(f)) }).listen(5183)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' })
for (const 판 of ['apricot', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, locale: 'ko-KR', serviceWorkers: 'block' })
  await ctx.clock.setFixedTime(new Date('2027-01-02T02:00:00Z'))
  await ctx.addInitScript((t) => { try { for (const k of ['hankki:nudge:giftpack', 'hankki:nudge:cloudgate', 'hankki:onboarded', 'hankki:news:off']) localStorage.setItem(k, '1'); localStorage.setItem('hankki-theme', t); const g = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { if (typeof k === 'string' && k.startsWith('hankki:coach')) return '1'; return g.call(this, k) } } catch {} }, 판)
  const p = await ctx.newPage()
  await p.goto('http://127.0.0.1:5183/hankki/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(4000)
  for (let k = 0; k < 4; k++) {
    await p.evaluate((y) => { const s = document.querySelector('.screen[data-tab="home"]') || document.scrollingElement; s.scrollTop = y; window.scrollTo(0, y) }, k * 700)
    await p.waitForTimeout(700)
    await p.screenshot({ path: 밖 + `/새해실물-${판}-${k}.png` })
  }
  await ctx.close()
}
await b.close(); srv.close()
