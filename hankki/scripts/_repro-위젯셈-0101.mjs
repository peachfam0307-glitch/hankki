// 🧪📊 위젯을 «얼마나» 쓰나 — 나가는 이름과 횟수를 가짜 폰에서 그대로 센다 (2027-01-01 · 창업자 「횟수는 카운트하자」)
//   누를 때마다 = wg_open_* · wg_do_*   /   하루 한 번 = wg_used · wg_have · wg_none · wg_new · wg_off
//   ⛔ 적은 글자 · 금액 · 레시피 번호가 하나라도 나가면 빨강
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { SEED_COACH_SEEN } from '../src/coach.js'
const DIST = join(new URL('..', import.meta.url).pathname, 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || !p) p = '/index.html'
  let b, t = MIME[extname(p)] || 'application/octet-stream'; try { b = readFileSync(join(DIST, p)) } catch { b = readFileSync(join(DIST, 'index.html')); t = 'text/html' }
  s.writeHead(200, { 'content-type': t }); s.end(b) })
await new Promise((r) => srv.listen(0, r))
const 집 = `http://127.0.0.1:${srv.address().port}/hankki/`
let 통과 = 0, 실패 = 0; const 본다 = (이름, 참, 덧 = '') => { 참 ? 통과++ : 실패++; console.log(참 ? '  ✓' : '  ✗', 이름, 덧) }
const b = await chromium.launch({ executablePath: process.env.SMOKE_CHROMIUM || undefined })
const 오류 = []
const 폰 = async (userAgent) => {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ko-KR', userAgent })
  await c.route(/google|firebase|gstatic/, (r) => r.abort())
  await c.addInitScript(SEED_COACH_SEEN)
  await c.addInitScript(() => {
    for (const [k, v] of [['hankki:onboarded', '1'], ['hankki:news:off', '1'], ['hankki:nudge:cloudgate', '1'], ['hankki:push:consent', 'no'], ['hankki:cloud:on', '1']]) localStorage.setItem(k, v)
    window.__보냄 = []
    const g = (종, 사건, o) => { if (종 === 'event') window.__보냄.push(JSON.stringify(o)) }
    Object.defineProperty(window, 'gtag', { get: () => g, set: () => {} })
    navigator.sendBeacon = (u) => { window.__보냄.push(String(u)); return true }
  })
  return c
}
const 글들 = (p) => p.evaluate(() => window.__보냄)
const 셈 = async (p) => { const n = {}; for (const t of await 글들(p)) { if (/[?&]en=(?!page_view)/.test(t)) continue   /* 아이폰은 «앞 화면에 머문 시간»도 따로 보낸다 — 횟수가 아니다 */
  const m = decodeURIComponent(t).match(/wg_[a-z0-9_]+/); if (m) n[m[0]] = (n[m[0]] || 0) + 1 } return n }
const 같나 = (a, x) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(x).sort())
const 비밀 = /비밀|54321|kkomak/
const 오늘 = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), 어제 = new Date(Date.now() - 15 * 3600e3).toISOString().slice(0, 10)

{ // 🤖 갤럭시
  const c = await 폰('Mozilla/5.0 (Linux; Android 16; SM-S931N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Mobile Safari/537.36')
  const 열기 = async (w, 일 = [], go = '') => { const p = await c.newPage(); p.on('pageerror', (e) => 오류.push(String(e)))
    await p.addInitScript(() => Object.defineProperty(document, 'referrer', { get: () => 'android-app://io.github.peachfam0307_glitch.twa' }))
    await p.goto(`${집}#wshell=1&n=${Math.random()}&w=${w}${go ? '&go=' + go : ''}&wops=${encodeURIComponent(JSON.stringify(일))}`); await p.waitForTimeout(1500); return p }
  let p = await 열기(0); let n = await 셈(p)
  본다('🤖 안 붙인 폰 = wg_none 한 번', 같나(n, { wg_none: 1 }), JSON.stringify(n)); await p.close()
  const 일 = [{ k: 'a1', t: 'add', i: 'w1', n: '비밀재료' }, { k: 'a2', t: 'add', i: 'w2', n: '비밀둘' }, { k: 'a3', t: 'cost', i: 'c1', c: 'out', w: 54321, m: '비밀메모', d: 오늘 }]
  p = await 열기(1, 일, 'recipe:basic-kkomak-muchim'); n = await 셈(p)
  본다('🤖 지금 앱(36판) = 적기 2번 · 쓴 돈 1번 · 들어옴 1번 · 새로 붙임', 같나(n, { wg_have: 1, wg_new: 1, wg_do_add: 2, wg_do_cost: 1, wg_open_recipe: 1, wg_used: 1 }), JSON.stringify(n))
  본다('🔒 적은 글자·금액·레시피 번호가 위젯 셈에 안 실린다', (await 글들(p)).filter((t) => t.includes('wg_')).every((t) => !비밀.test(decodeURIComponent(t))))
  await p.close(); p = await 열기(1, 일, 'shop'); n = await 셈(p)
  본다('🤖 같은 소식이 또 와도 다시 안 센다 · 누른 것만 더 센다', 같나(n, { wg_open_shop: 1 }), JSON.stringify(n))
  const 쓴 = [{ k: 'day' + 어제, t: 'use', i: 'day' }, { k: 'u1', t: 'use', i: 'turn_money' }, { k: 'u2', t: 'use', i: 'turn_money' }, { k: 'u3', t: 'use', i: 'mall_coupang' }, { k: 'day' + 오늘, t: 'use', i: 'day' }]
  await p.evaluate(() => { window.__보냄.length = 0; const c = new MessageChannel(); window.__문 = c.port1; c.port1.onmessage = () => {}; window.postMessage('', '*', [c.port2]) }); await p.waitForTimeout(300)
  for (let i = 0; i < 2; i++) { await p.evaluate((o) => window.__문.postMessage(JSON.stringify({ ops: o })), 쓴); await p.waitForTimeout(300) }
  n = await 셈(p); 본다('🤖 다음 판(37) = 어제 쓴 날이 따로 · 넘기기 2번 · 쿠팡 1번 · 두 번 와도 한 번', 같나(n, { wg_used: 1, wg_do_turn_money: 2, wg_do_mall_coupang: 1 }), JSON.stringify(n))
  await p.close(); p = await 열기(0); n = await 셈(p); 본다('🤖 떼면 wg_off', 같나(n, { wg_off: 1 }), JSON.stringify(n))
  await p.close(); p = await c.newPage(); await p.goto(집); await p.waitForTimeout(1200); n = await 셈(p); 본다('위젯을 모르는 브라우저는 아무것도 안 보낸다', 같나(n, {}), JSON.stringify(n))
  await p.evaluate(() => localStorage.setItem('hankki:founder', '1')); await p.close(); p = await 열기(1, [{ k: 'z1', t: 'add', i: 'z', n: '파' }], 'shop'); n = await 셈(p)
  본다('🙋‍♀️ 창업자 폰은 안 센다', 같나(n, {}), JSON.stringify(n)); await c.close()
}
if (readFileSync(new URL('../src/widget.js', import.meta.url), 'utf8').includes('아이폰위젯켜기')) { // 🍎 아이폰
  const c = await 폰('Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148')
  await c.addInitScript((날) => {
    const 상자 = window.__상자 = { n: 1, 듣기: {}, ops: [{ k: 'i1', t: 'check', i: 'x', d: true }, { k: 'i2', t: 'check', i: 'y', d: true }, { k: 'day' + 날, t: 'use', i: 'day', d: false }, { k: 'i3', t: 'use', i: 'turn_week', d: false }] }
    const HankkiWidget = { sync: async () => ({ ok: true, ops: JSON.stringify(상자.ops) }), take: async () => ({ ops: JSON.stringify(상자.ops), n: 상자.n }), addListener: (w, f) => { 상자.듣기[w] = f } }
    const 나머지 = new Proxy({}, { get: () => () => Promise.resolve({}) })
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: new Proxy({ HankkiWidget }, { get: (t, k) => t[k] || 나머지 }) }
  }, 오늘)
  const p = await c.newPage(); p.on('pageerror', (e) => 오류.push(String(e))); await p.goto(집); await p.waitForTimeout(2500)
  let n = await 셈(p); 본다('🍎 켜면 = 붙인 폰 · 체크 2번 · 넘기기 1번 · 쓴 날 1 (소식이 여러 길로 와도)', 같나(n, { wg_have: 1, wg_do_check: 2, wg_do_turn_week: 1, wg_used: 1 }), JSON.stringify(n))
  for (const g of ['cost', 'cost', 'mall']) { await p.evaluate((x) => window.__상자.듣기.widgetOpen({ go: x }), g); await p.waitForTimeout(500) }
  n = await 셈(p); 본다('🍎 「적기」 두 번 · 「사러가기」 한 번이 그대로 세어진다', n.wg_open_cost === 2 && n.wg_open_mall === 1 && n.wg_used === 1, JSON.stringify(n))
  await c.close()
}
본다('화면 오류 0', 오류.length === 0, 오류.slice(0, 2).join(' | '))
await b.close(); srv.close(); console.log(실패 ? `⛔ ${실패}칸 실패` : `✅ ${통과}칸 전부 통과`); process.exit(실패 ? 1 : 0)
