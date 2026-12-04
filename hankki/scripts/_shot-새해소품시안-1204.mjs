// 새해 소품 6종 홈 시안 — 크리스마스 진저 소품 자리(xg)에 새해 소품을 바꿔 끼워 본다(시안 전용)
import { chromium } from 'playwright'
import { createServer } from 'http'; import { readFileSync, existsSync } from 'fs'; import { join, extname } from 'path'
const root = '/home/user/dep/hankki/dist', 밖 = process.argv[2]
const 마을 = 'data:image/webp;base64,' + readFileSync(밖 + '/새해마을.webp').toString('base64')
const 폴더 = '/home/user/hankki/hankki/design/promo/새해홈-2612/소품컷/'
// 사탕→복주머니 · 트리→매화 · 지팡이→연 · 하트사탕→떡국 · 별→양 · 쿠키→엽전 · 진저맨·과자집 = 숨김
const 짝 = { xg04: 'ny01', xg06: 'ny02', xg08: 'ny03', xg02: 'ny04', xg07: 'ny05', xg09: 'ny06' }
const 소품 = {}; for (const [k, n] of Object.entries(짝)) 소품[k] = 'data:image/png;base64,' + readFileSync(폴더 + n + '.png').toString('base64')
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !extname(p)) p = '/index.html'; const f = join(root, p); if (!existsSync(f)) { s.statusCode = 404; return s.end() } s.setHeader('content-type', { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }[extname(f)] || 'application/octet-stream'); s.end(readFileSync(f)) }).listen(5182)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' })
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ko-KR', serviceWorkers: 'block' })
await ctx.clock.setFixedTime(new Date('2026-12-01T11:00:00Z'))
await ctx.addInitScript(() => { try { for (const k of ['hankki:nudge:giftpack', 'hankki:nudge:cloudgate', 'hankki:onboarded', 'hankki:news:off']) localStorage.setItem(k, '1'); localStorage.setItem('hankki-theme', 'apricot'); const g = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { if (typeof k === 'string' && k.startsWith('hankki:coach')) return '1'; return g.call(this, k) } } catch {} })
const p = await ctx.newPage()
await p.goto('http://127.0.0.1:5182/hankki/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3000)
await p.addStyleTag({ content: `:root[data-season='xmas']:not([data-theme='dark']){--bg:#eff1e5 !important;--nav-bg:rgba(239,241,229,.95) !important}
:root[data-season='xmas']:not([data-theme='dark']) .screen[data-tab='home']{background:linear-gradient(#e6ebdd 0,#ebeee0 500px,#eff1e5 1000px) !important}
.xmas-snow,.xmas-village>img.xmas-friend{display:none !important}` })
await p.evaluate((m) => { const v = document.querySelector('.xmas-village > img:not(.xmas-friend)'); if (v) v.src = m }, 마을)
await p.waitForTimeout(2500)
const 찾음 = await p.evaluate((m) => { let n = 0; for (const i of document.querySelectorAll('img')) { const k = ((i.getAttribute('src') || '').match(/xg0\d/) || [])[0]; if (!k) continue; n++; if (m[k]) { i.src = m[k]; const 조정 = { xg04: [1.5, 0, 15], xg06: [1.5, 34, -6], xg08: [1.6, 0, 10], xg02: [1.4, 0, 0], xg07: [1.7, -30, 0], xg09: [1.6, 0, -62] }[k]; const w = parseFloat(i.style.width); i.style.width = w * 조정[0] + 'px'; i.style.left = parseFloat(i.style.left) + 조정[1] + 'px'; i.style.transform = `rotate(${조정[2]}deg)`; if (k === 'xg09') i.style.top = parseFloat(i.style.top) - 22 + 'px'; if (k === 'xg08') { i.style.width = w * 1.7 + 'px'; i.style.top = parseFloat(i.style.top) - 30 + 'px'; i.style.left = parseFloat(i.style.left) - 30 + 'px'; i.style.filter = 'drop-shadow(0 3px 5px rgba(60,40,20,.35))' } } else i.style.display = 'none' } return n }, 소품)
console.log('바꾼 소품 자리', 찾음)
await p.waitForTimeout(800)
for (let k = 0; k < 4; k++) {
  await p.evaluate((y) => { const s = document.querySelector('.screen[data-tab="home"]') || document.scrollingElement; s.scrollTop = y; window.scrollTo(0, y) }, k * 700)
  await p.waitForTimeout(700)
  await p.screenshot({ path: 밖 + `/새해소품시안-${k}.png` })
}
await b.close(); srv.close()
