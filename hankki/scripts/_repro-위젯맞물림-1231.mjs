// 🧪 진짜 앱 화면 ＋ 위젯 규칙(WidgetStore.receive · WidgetReceiveActivity.again · WidgetLink 를 옮긴 것)을 «맞물려» 돌린다.
//   창업자 2026-12-31 「3-4번째인거 같아 이거 안되는데..」 · 「꼼꼼히보고 한번에 고치자 시뮬도 돌려줘」
//   길 다섯 × 하는 일 넷. 판정은 하나 = «앱과 위젯의 날짜가 같아졌나».
//   DIST=<옛 dist> 옛껍데기=1 로 돌리면 31판·v15.39 의 모습(빨간불이어야 이 시험이 산 것이다)
//   ⚠️ 위젯 규칙은 자바를 손으로 옮긴 것이다 — 자바를 고치면 여기도(자바 쪽 시험 = android/widget/test/WidgetTest.java)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { SEED_COACH_SEEN } from '../src/coach.js'
import { 부름잡기 } from './_위젯부름.mjs'
const DIST = process.env.DIST || join(new URL('..', import.meta.url).pathname, 'dist'), 옛 = !!process.env['옛껍데기']
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json' }
const srv = createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.startsWith('/hankki')) p = p.slice(7); if (p === '/' || !p) p = '/index.html'; let b, t = MIME[extname(p)] || 'application/octet-stream'; try { b = readFileSync(join(DIST, p)) } catch { b = readFileSync(join(DIST, 'index.html')); t = 'text/html' } s.writeHead(200, { 'content-type': t }); s.end(b) })
await new Promise((r) => srv.listen(0, r)); const b = await chromium.launch({ executablePath: process.env.SMOKE_CHROMIUM || undefined })
const 갤 = 'Mozilla/5.0 (Linux; Android 16; SM-S931N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Mobile Safari/537.36'
const 쉼 = (n) => new Promise((r) => setTimeout(r, n)); let 번호 = 0
const 길들 = {
  산길: '글문이 잘 산다',
  벙어리: '글문은 열렸는데 껍데기가 처음부터 못 듣는다',
  없음: '새 판으로 새로고침한 뒤 글문이 아예 없다',
  잠듦: '듣다가 폰이 껍데기를 재웠다',
  느림: '대답이 1.6초 걸린다',
  더딤: '대답이 2.6초 걸린다',
}
async function 돌리기(길, 밀린것) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', userAgent: 갤 }); await c.addInitScript(SEED_COACH_SEEN)
  await c.addInitScript(() => {
    for (const [k, v] of [['hankki:onboarded', '1'], ['hankki:news:off', '1'], ['hankki:nudge:cloudgate', '1'], ['hankki:push:consent', 'no'], ['hankki:coach:widget', '1']]) localStorage.setItem(k, v)
    const m = window.matchMedia.bind(window); window.matchMedia = (q) => /standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : m(q)
  })
  // ── 껍데기(위젯)
  const w = { ms: 1, ws: 1, ops: [], 앱것: null, 이어짐: false, 산: true, 부름: 0 }
  const 받다 = (d) => {
    w.앱것 = d.ms + '/' + d.ws
    w.ms = d.ms; w.ws = d.ws; w.ops = w.ops.filter((o) => !(d.ack || []).includes(o.k))
    if (!옛) w.ops = w.ops.filter((o) => !(o.t === 'start' && o.at < (d.sa || 0)))
    for (const o of w.ops) if (o.t === 'start') { w.ms = o.ms; w.ws = o.ws }
  }
  const 넣다 = async (글) => { if (길 === '없음') return false; await p.evaluate((g) => window.__글문?.postMessage(g), 글).catch(() => {}); return true }
  const 넘기다 = async () => { if (!w.이어짐) return false; if (!w.산) return 옛; return 넣다(JSON.stringify({ ops: w.ops })) }   // 옛 껍데기 = 끊긴 길에도 「넘겼다」
  const 앱열기 = () => p.evaluate((h) => { location.hash = h }, `#wshell=1&n=x${++번호}&w=1&wops=` + encodeURIComponent(JSON.stringify(w.ops)))
  await 부름잡기(c, async (u) => { w.부름++; const q = new URLSearchParams(u.split('#Intent')[0].split('?')[1]); 받다(JSON.parse(q.get('d'))); if (q.get('s') === '1' && w.ops.length && !(옛 && (await 넘기다()))) await 앱열기() })
  await c.exposeFunction('__껍데기', async (글) => { if (길 === '벙어리' || !w.산) return; const o = JSON.parse(글); if (o.v) 받다(o); if (길 === '느림' || 길 === '더딤') await 쉼(길 === '느림' ? 1600 : 2600); await 넣다('{"pong":1}'); if (o.ping && w.ops.length) await 넘기다() })
  const p = await c.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}/hankki/#wshell=1&n=x${++번호}&w=1&go=money`); await p.waitForTimeout(1300)
  const 앱 = () => p.evaluate(() => { const f = JSON.parse(localStorage.getItem('hankki:v1')).foodBudget || {}; return (f.start || 1) + '/' + (Number.isInteger(f.wstart) ? f.wstart : 1) })
  const 정한다 = (ms, ws) => { w.ms = ms; w.ws = ws; w.ops = w.ops.filter((o) => o.t !== 'start'); w.ops.push({ k: 'k' + (++번호), t: 'start', ms, ws, ...(옛 ? {} : { at: Date.now() }) }); return 넘기다() }
  // 가계부 첫 화면에 「바꾸기」가 나오게 한 줄 적는다
  if (!(await p.locator('.fc-set').count())) { await p.getByText('외식·배달 적기').first().click(); await p.locator('.fc-key', { hasText: /^9$/ }).first().click(); await p.locator('.fc-key', { hasText: /^000$/ }).first().click(); await p.locator('.fc-save').first().click(); await p.waitForTimeout(500) }
  if (길 !== '없음') { await p.evaluate(() => { const m = new MessageChannel(); window.__글문 = m.port1; m.port1.onmessage = (e) => window.__껍데기(e.data); m.port1.postMessage('hankki-widget'); window.dispatchEvent(new MessageEvent('message', { data: '', ports: [m.port2] })) }); w.이어짐 = true }
  else { 받다({ ms: 1, ws: 1 }); await p.waitForTimeout(8300) }
  await p.waitForTimeout(700); if (w.앱것 === null) 받다({ ms: 1, ws: 1 })
  if (길 === '잠듦') w.산 = false
  if (밀린것) { const 살림 = w.산, 이음 = w.이어짐; w.산 = false; w.이어짐 = false; await 정한다(12, 3); w.산 = 살림; w.이어짐 = 이음 }   // 앱이 꺼져 있을 때 위젯에서 정한 것
  const 바꾼다 = async (날, 요일) => { await p.locator('.fc-set').click(); const 첫 = p.locator('.fc-span section').first(); await 첫.locator('.fc-span-pick button').nth(날 === 1 ? 0 : 1).click(); if (날 !== 1) await 첫.locator('input').fill(String(날)); await p.getByText(요일).click(); await p.locator('.fc-save').click() }
  const 답 = []
  // ① 앱에서 저장하고 «더 안 누르고» 바탕화면으로
  await 바꾼다(25, '일요일부터'); await p.waitForTimeout(4300)
  답.push(['앱→위젯', (await 앱()) === '25/0' && w.ms + '/' + w.ws === '25/0', `앱 ${await 앱()} · 위젯 ${w.ms}/${w.ws}`])
  // ② 위젯에서 정하고 앱으로 돌아와 한 번 누른다
  await 정한다(13, 4); await 쉼(3200); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(길 === '느림' || 길 === '더딤' ? 2700 : 1300); await p.locator('.h-section, .fc-tiles').first().click({ position: { x: 4, y: 4 } }); await p.waitForTimeout(1500)
  답.push(['위젯→앱', (await 앱()) === '13/4' && w.ms + '/' + w.ws === '13/4', `앱 ${await 앱()} · 위젯 ${w.ms}/${w.ws}`])
  // ③ 곧바로 다시 앱에서 — 나중에 정한 쪽이 이긴다
  await p.waitForTimeout(1500); await 바꾼다(1, '월요일부터'); await p.waitForTimeout(4300)
  답.push(['다시 앱→위젯', (await 앱()) === '1/1' && w.ms + '/' + w.ws === '1/1', `앱 ${await 앱()} · 위젯 ${w.ms}/${w.ws}`])
  // ⑤ 저장하고 1.2초 만에 바탕화면으로 나간다(가려진 앱은 껍데기를 못 부른다)
  await p.waitForTimeout(5200); await p.locator('.fc-set').click(); await p.waitForTimeout(1500); await p.locator('.fc-span section').first().locator('.fc-span-pick button').nth(0).click(); await p.getByText('일요일부터').click(); await p.locator('.fc-save').click(); await p.waitForTimeout(1200)
  await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }) }); await p.waitForTimeout(3000)
  답.push(['저장하고 바로 나감', w.ms + '/' + w.ws === '1/0', `앱 ${await 앱()} · 위젯 ${w.ms}/${w.ws}`]); await p.evaluate(() => { delete document.visibilityState }); await p.waitForTimeout(1500); await p.locator('.h-section, .fc-tiles').first().click({ position: { x: 4, y: 4 } }); await p.waitForTimeout(3600)
  // ④ 다 맞은 뒤에는 누를 때마다 껍데기를 부르지 않는다(화면이 깜빡인다)
  await p.waitForTimeout(3000); const 앞 = w.부름; for (let i = 0; i < 16; i++) { await p.locator('.h-section, .fc-tiles').first().click({ position: { x: 4, y: 4 } }); await p.waitForTimeout(600) }
  답.push(['조용함', w.부름 === 앞 && (길 !== '산길' || w.부름 === 0), `부름 ${앞} → ${w.부름}번`])
  await c.close(); return 답
}
const 판 = []; for (const 길 of Object.keys(길들)) for (const 밀 of [false, true]) 판.push([길, 밀])
const 끝 = await Promise.all(판.map(async ([길, 밀]) => { try { return [길, 밀, await 돌리기(길, 밀)] } catch (e) { return [길, 밀, [['돌리기', false, String(e.message).slice(0, 200)]]] } }))
let 실패 = 0; for (const [길, 밀, 답] of 끝) { console.log(`\n${길} — ${길들[길]}${밀 ? ' ＋ 위젯에 못 넘긴 날짜가 남아 있다' : ''}`); for (const [n, 참, 덧] of 답) { if (!참) 실패++; console.log(참 ? '  ✓' : '  ✗', n, 덧) } }
await b.close(); srv.close(); console.log(실패 ? `\n⛔ ${실패}칸 실패` : '\n✅ 전부 통과'); process.exit(실패 ? 1 : 0)
