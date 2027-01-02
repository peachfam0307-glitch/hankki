// 🧪 한끼 위젯 안내(넘기는 여섯 장) — 누구에게 뜨고, 넘어가고, 다시 안 뜨나 (2026-12-31)
//   node scripts/_repro-위젯안내-1231.mjs [캡처 폴더]
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { COACH } from '../src/coach.js'
const OUT = process.argv[2], DIST = join(new URL('..', import.meta.url).pathname, 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.startsWith('/hankki')) p = p.slice(7); if (p === '/' || !p) p = '/index.html'
  let b, t = MIME[extname(p)] || 'application/octet-stream'; try { b = readFileSync(join(DIST, p)) } catch { b = readFileSync(join(DIST, 'index.html')); t = 'text/html' }
  s.writeHead(200, { 'content-type': t }); s.end(b) })
await new Promise((r) => srv.listen(0, r))
let 통과 = 0, 실패 = 0; const 본다 = (이름, 참, 덧 = '') => { 참 ? 통과++ : 실패++; console.log(참 ? '  ✓' : '  ✗', 이름, 덧) }
const b = await chromium.launch({ executablePath: process.env.SMOKE_CHROMIUM || undefined }), 오류 = []
const 갤 = 'Mozilla/5.0 (Linux; Android 16; SM-S931N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Mobile Safari/537.36'
const 사과 = (v) => `Mozilla/5.0 (iPhone; CPU iPhone OS ${v}_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148`
// 다른 안내(코치·로그인)는 다 본 상태 — 위젯 안내만 처음
const 연다 = async (ua, 꼬리, { 폭 = 390, 높이 = 844, 부품 = false, 로그인 = true } = {}) => {
  const c = await b.newContext({ viewport: { width: 폭, height: 높이 }, deviceScaleFactor: 2, locale: 'ko-KR', userAgent: ua, hasTouch: true })
  await c.addInitScript(({ 열쇠, 부품, 로그인 }) => { try {
    if (!localStorage.getItem('심음')) { localStorage.setItem('심음', '1'); 열쇠.forEach((k) => { if (로그인 || !/loginpop/.test(k)) localStorage.setItem(k, '1') }); localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1'); localStorage.setItem('hankki:nudge:cloudgate', '1'); localStorage.setItem('hankki:push:consent', 'no') } } catch {}
    const m = window.matchMedia.bind(window); window.matchMedia = (q) => /display-mode: standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : m(q)
    if (로그인) localStorage.setItem('hankki:cloud:on', '1')
    if (부품) { const HankkiWidget = { sync: async () => ({ ok: true, ops: '[]' }), take: async () => ({ ops: '[]' }), addListener: () => ({ remove() {} }) }, 나머지 = new Proxy({}, { get: () => () => Promise.resolve({}) }); window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: new Proxy({ HankkiWidget }, { get: (t, k) => t[k] || 나머지 }) } }
  }, { 열쇠: Object.values(COACH).filter((k) => k !== COACH.widget), 부품, 로그인 })
  const p = await c.newPage(); p.on('pageerror', (e) => 오류.push(String(e)))
  await p.goto(`http://127.0.0.1:${srv.address().port}/hankki/${꼬리}`, { waitUntil: 'load' }); await p.waitForTimeout(1800); return p }
const 있다 = async (p) => (await p.locator('.wg').count()) === 1, 껍데기 = (w) => `#wshell=1&n=${Math.random()}&w=${w}&wops=[]`
const 찍 = async (p, n) => { if (OUT) await p.screenshot({ path: `${OUT}/위젯안내-${n}.png` }) }

const [웹, 붙임, 로그] = await Promise.all([연다(갤, ''), 연다(갤, 껍데기(1)), 연다(갤, 껍데기(0), { 로그인: false })])
본다('위젯 없는 앱(웹·옛 갤럭시)에는 안 뜬다', !(await 있다(웹)))
본다('이미 붙인 갤럭시에는 안 뜬다', !(await 있다(붙임)))
본다('로그인 안내가 뜨는 날은 겹치지 않는다', !((await 로그.getByText('사라져요').count()) > 0 && await 있다(로그)))
await Promise.all([웹, 붙임, 로그].map((p) => p.context().close()))

const g = await 연다(갤, 껍데기(0)); 본다('안 붙인 갤럭시에는 뜬다', await 있다(g))
await 찍(g, '갤1')
for (let i = 2; i <= 6; i++) { await g.locator('.wg-go').click(); await g.waitForTimeout(700); await 찍(g, '갤' + i) }
본다('「다음」 다섯 번 = 마지막 장', (await g.locator('.wg-go').innerText()) === '바탕화면에 붙이기')
본다('갤럭시 세 단계가 보인다', /아래쪽 「위젯」/.test(await g.locator('.wg-one').last().innerText()))
await g.evaluate(() => { const e = document.querySelector('.wg-row'); e.scrollTo({ left: e.clientWidth * 2, behavior: 'instant' }) }); await g.waitForTimeout(300)
본다('손으로 밀어도 점과 단추가 따라온다', (await g.locator('.wg-dots i').nth(2).getAttribute('data-on')) === 'true' && (await g.locator('.wg-go').innerText()) === '다음')
본다('가로로 안 넘친다', await g.evaluate(() => { const e = document.querySelector('.sheet.wg'); return e.scrollWidth <= e.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth }))
await g.goBack(); await g.waitForTimeout(400); 본다('뒤로 가기로 닫힌다', !(await 있다(g)))
await g.reload(); await g.waitForTimeout(1500); 본다('그냥 닫으면 그날은 다시 안 뜬다', !(await 있다(g)))
await g.evaluate((k) => localStorage.setItem(k, '2026-01-01'), COACH.widget); await g.evaluate((h) => { location.hash = h }, 껍데기(0)); await g.reload(); await g.waitForTimeout(1500); 본다('다른 날에는 다시 뜬다', await 있다(g))
await g.getByText('더 이상 보지 않기').click(); await g.waitForTimeout(300); 본다('「더 이상 보지 않기」 = 영영', !(await 있다(g)) && (await g.evaluate((k) => localStorage.getItem(k), COACH.widget)) === '1')
// 🔁 진짜 다시 안 뜨나 — 껐다 켜기 · 내일 · 한 달 뒤 · 1년 뒤 (창업자 2027-01-02 「진짜 다시 안뜨는지 확인하고」)
//   ⛔ 「다른 창이 떠서 가려진 것」을 통과로 세지 않게, 같은 날짜에 표식을 옛 날짜로 바꾸면 «뜨는지»도 같이 본다
const 다시 = async (페이지, 이름, 껍 = '') => {
  for (const [때, 날] of [['껐다 켜도', 0], ['내일', 1], ['한 달 뒤', 30], ['1년 뒤', 365]]) {
    const q = await 페이지.context().newPage(); await q.clock.setSystemTime(Date.now() + 날 * 864e5)
    const 켠다 = async () => { await q.goto('about:blank'); await q.goto('http://127.0.0.1:' + srv.address().port + '/hankki/' + (껍 ? 껍데기(0) : ''), { waitUntil: 'load' }); await q.waitForTimeout(1500); return 있다(q) }
    const 영영 = await 켠다(); await q.evaluate((k) => localStorage.setItem(k, '2026-01-01'), COACH.widget); const 대조 = await 켠다(); await q.evaluate((k) => localStorage.setItem(k, '1'), COACH.widget)
    본다(이름 + ' 「더 이상 보지 않기」 — ' + 때 + ' 안 뜬다', !영영 && 대조, 대조 ? '' : '(대조: 옛 날짜인데도 안 떠서 이 칸은 못 쟀다)'); await q.close()
  }
}
await 다시(g, '갤럭시', 'w')
await g.locator('.nav-item').filter({ hasText: '장보기' }).first().click(); await g.waitForTimeout(600)
await g.locator('[data-widget-guide]').scrollIntoViewIfNeeded(); await 찍(g, '장보기'); await g.locator('[data-widget-guide]').click(); await g.waitForTimeout(400)
본다('장보기에서 다시 볼 수 있다', await 있다(g))
for (let i = 0; i < 5; i++) { await g.locator('.wg-go').click(); await g.waitForTimeout(600) }
const 간곳 = []; const cdp = await g.context().newCDPSession(g); await cdp.send('Page.enable'); cdp.on('Page.frameRequestedNavigation', (e) => 간곳.push(e.url))
await g.locator('.wg-go').click(); await g.waitForTimeout(500)
본다('「바탕화면에 붙이기」 = 폰에게 붙여 달라고 한다', 간곳.some((u) => /^intent:.*pin=1/.test(u)), (간곳[0] || '').slice(0, 40)); 본다('누르면 닫힌다', !(await 있다(g)))
await g.context().close()

const [문, 새, 옛, 작] = await Promise.all([연다(사과(18), '', { 부품: true, 로그인: false }), 연다(사과(18), '', { 부품: true }), 연다(사과(16), '', { 부품: true }), 연다(갤, 껍데기(0), { 폭: 360, 높이: 600 })])
// 아이폰 부품을 알아보는 코드(아이폰위젯)는 아이폰 갈래의 widget.js 에만 있다 — 없는 갈래에서는 재지 않는다
const 아이폰갈래 = /아이폰위젯/.test(readFileSync(new URL('../src/widget.js', import.meta.url), 'utf8'))
if (아이폰갈래) 본다('아이폰(17부터)에는 뜬다', await 있다(새)); else console.log('  – 아이폰 칸은 아이폰 갈래에서 잰다'); 본다('iOS 16 에는 안 뜬다', !(await 있다(옛)) && (await 옛.locator('.nav-item').count()) > 0); 본다('로그인 전 아이폰은 로그인 문이 먼저', !(await 있다(문)) && (await 문.getByText('화면을 그리다').count()) === 0)
if (await 있다(새)) { for (let i = 0; i < 5; i++) { await 새.locator('.wg-go').click(); await 새.waitForTimeout(600) } 본다('아이폰 마지막 장 = 편집 · 위젯 추가 · 알겠어요', /「편집」[\s\S]*「위젯 추가」/.test(await 새.locator('.wg-one').last().innerText()) && (await 새.locator('.wg-go').innerText()) === '알겠어요'); await 찍(새, '아이폰5'); await 새.locator('.wg-go').click(); await 새.waitForTimeout(300); 본다('「알겠어요」로 닫힌다', !(await 있다(새))); await 다시(새, '아이폰') }
본다('작은 폰(360×600)에서도 단추까지 다 보인다', await 작.evaluate(() => { const r = document.querySelector('.wg-end').getBoundingClientRect(); return r.right <= innerWidth && r.bottom <= innerHeight + 1 })); await 작.evaluate(() => { const e = document.querySelector('.wg-row'); e.scrollTo({ left: e.clientWidth * 4, behavior: 'instant' }) }); await 작.waitForTimeout(400); 본다('작은 폰에서 그림 단추 뜻이 안 잘린다', await 작.evaluate(() => [...document.querySelectorAll('.wg-keys > div')].every((d) => d.scrollHeight <= d.clientHeight + 1 && [...d.querySelectorAll('li')].every((l) => l.scrollWidth <= l.clientWidth + 1)))); await 찍(작, '작은폰')
본다('화면 오류 0', 오류.length === 0, 오류.slice(0, 2).join(' | '))
await b.close(); srv.close(); console.log(실패 ? `⛔ ${실패}칸 실패` : `✅ ${통과}칸 전부 통과`); process.exit(실패 ? 1 : 0)
