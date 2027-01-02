import { chromium } from 'playwright'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { SEED_COACH_SEEN } from '/home/user/dep/hankki/src/coach.js'
import { 위젯글 } from '/home/user/dep/hankki/src/widget.js'
const OUT = process.argv[2]; mkdirSync(OUT, { recursive: true })
const DIST = '/home/user/dep/hankki/dist'
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.startsWith('/hankki')) p = p.slice(7); if (p === '/' || !p) p = '/index.html'
  let b, t = MIME[extname(p)] || 'application/octet-stream'; try { b = readFileSync(join(DIST, p)) } catch { b = readFileSync(join(DIST, 'index.html')); t = 'text/html' }
  s.writeHead(200, { 'content-type': t }); s.end(b) })
await new Promise((r) => srv.listen(0, r))
const PICK = process.env.PICK || '만두전골', 날 = '2027-01-14', b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const c = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 3, locale: 'ko-KR', timezoneId: 'Asia/Seoul', userAgent: 'Mozilla/5.0 (Linux; Android 16; SM-S931N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Mobile Safari/537.36' })
await c.clock.setFixedTime(new Date(날 + 'T11:00:00+09:00'))
await c.addInitScript(SEED_COACH_SEEN)
await c.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1'); localStorage.setItem('hankki:nudge:cloudgate', '1'); localStorage.setItem('hankki:push:consent', 'no') } catch {}
  const m = window.matchMedia.bind(window); window.matchMedia = (q) => /display-mode: standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : m(q) })
const p = await c.newPage(); p.on('pageerror', (e) => console.log('오류', e.message))
const 찍 = async (이름, 쉼 = 400) => { await p.waitForTimeout(쉼); await p.screenshot({ path: `${OUT}/앱-${이름}.png` }) }
const 글 = async (이름) => { const s = await p.evaluate(() => JSON.parse(localStorage.getItem('hankki:v1') || '{}')); writeFileSync(`${OUT}/글-${이름}.json`, JSON.stringify(위젯글(s, 날))) }
const 켜 = async (꼬리) => { await p.goto('about:blank'); await p.goto(`http://127.0.0.1:${srv.address().port}/hankki/#wshell=1&n=${Math.random()}${꼬리}`); await p.waitForTimeout(2200)
  for (let i = 0; i < 4 && await p.locator('.sheet-mask').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(350) } }
const 일 = encodeURIComponent(JSON.stringify(['계란', '우유', '콩나물'].map((n, i) => ({ t: 'add', i: 'w' + i, n, k: 'k' + i }))))
await 켜('&go=shop&wops=' + 일); await 찍('장보기1'); await 글('1')
const 둘 = encodeURIComponent(JSON.stringify([{ t: 'add', i: 'w9', n: '두부', k: 'k9' }]))
await 켜('&go=shop&wops=' + 둘)
await p.evaluate(() => { const c = new MessageChannel(); c.port1.onmessage = () => {}; window.__문 = c.port1; window.postMessage('', '*', [c.port2]) })
await 찍('장보기2', 900); await 글('2')
const 칸 = p.getByLabel('살 재료 적기'); console.log('칸', JSON.stringify(await 칸.boundingBox()))
await 켜('&go=shop&wops=' + 일)
if (process.env.MODE !== '국') {
await 켜('&go=gather'); await p.getByLabel('요리 찾기').focus()
for (const [i, t] of ['', '전', '전골'].entries()) { await p.getByLabel('요리 찾기').fill(t); await 찍('전골' + i, 350) }
const 줄들 = await p.locator('.gather-row').allInnerTexts(); console.log(줄들)
const 줄 = p.locator('.gather-row').filter({ hasText: PICK }).first(); console.log('줄', JSON.stringify(await 줄.boundingBox()))
await 줄.dispatchEvent('click'); await 찍('전골골랐다'); const 단 = p.locator('.gather-foot .btn-primary'); console.log(await 단.innerText())
await 단.dispatchEvent('click'); await 찍('전골모은것', 600); await 단.dispatchEvent('click'); await 찍('전골담았다', 600); await 글('전골')
} else {
await 켜('&go=recipe:' + (process.env.ID || 'basic-miyeokguk')); await 찍('미역국', 1200)
const 담 = p.getByText('장보기 담기', { exact: true }).first(); await 담.evaluate((e) => e.scrollIntoView({ block: 'center' })); await 찍('미역국재료', 500); console.log('담기', JSON.stringify(await 담.boundingBox()))
for (const n of ['마른 미역', '소고기 국거리', '해물가루육수']) await p.getByRole('button', { name: new RegExp('^' + n) }).first().dispatchEvent('click')
await 찍('미역국체크', 500); await p.getByText('3개 담기', { exact: true }).first().dispatchEvent('click'); await 찍('미역국누름', 700); await 글('미역국')
console.log('단추들', await p.locator('button:visible').evaluateAll((a) => a.map((e) => { const r = e.getBoundingClientRect(); return [e.innerText.slice(0, 20) || e.ariaLabel, Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(' ') })))
}
await b.close(); srv.close()
