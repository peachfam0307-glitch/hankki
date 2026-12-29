// 📣 홈 인스타 「새 글」 표식이 «INSTA_NEW_AT 날부터» 뜨나 — 전날엔 안 뜨고 그날부터 뜨나 (2026-09-30)
//   📮 창업자 = 「오늘 올렸고 10월1일에 홈 인스타에 새로뜨면돼」 → INSTA_NEW_AT = 2026-10-01
import './_fresh.mjs'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
const ROOT = new URL('..', import.meta.url).pathname
const DIST = join(ROOT, 'dist')
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }
const srv = createServer((q, s) => {
  let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/hankki/, ''); if (p === '/' || p === '') p = '/index.html'
  let body, type = MIME[extname(p)] || 'application/octet-stream'
  try { body = readFileSync(join(DIST, p)) } catch { body = readFileSync(join(DIST, 'index.html')); type = 'text/html' }
  s.writeHead(200, { 'content-type': type }); s.end(body)
})
await new Promise((r) => srv.listen(4394, r))
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const { INSTA_NEW_AT, INSTA_NEW_DAYS } = await import('../src/version.js')
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
const { todayKST } = await import('../src/today.js')
const 날더하기 = (d, n) => todayKST(new Date(Date.parse(d + 'T00:00:00Z') + n * 86400000))   // ⛔ toISOString 직접 금지(check-kst) — 오늘 만드는 곳은 today.js 하나
const 결과 = []
const 보기 = async (날, 떠야, 본글 = '', 시 = 12) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 860 } })
  const p = await ctx.newPage()
  await p.clock.setFixedTime(new Date(Date.parse(날 + 'T00:00:00Z') + (시 - 9) * 3600000))   // KST «시»시(보통 정오)
  await p.addInitScript(SEED_COACH_SEEN)
  await p.addInitScript(() => { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') })
  if (본글) await p.addInitScript((v) => localStorage.setItem('hankki:insta:본글', v), 본글)
  await p.goto('http://127.0.0.1:4394/hankki/', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
  const 있나 = (await p.locator('.news-new', { hasText: '새 글' }).count()) > 0
  if (process.env.SHOT && 떠야) { const el = p.locator('.news-new', { hasText: '새 글' }).first(); if (await el.count()) { await el.scrollIntoViewIfNeeded(); await p.screenshot({ path: process.env.SHOT }) } }
  결과.push(있나 === 떠야); console.log(`${있나 === 떠야 ? '✅' : '⛔'} ${날} ${시}시${본글 ? ' (본 글 ' + 본글 + ')' : ''} — 「새 글」 ${있나 ? '뜸' : '안 뜸'} (${떠야 ? '떠야 함' : '안 떠야 함'})`)
  await ctx.close()
}
// 📅 [2026-10-06] 날짜가 여러 개 — 「14,16일날 둘다 새로」(창업자). 날마다 전날·그날·창 끝·창 밖 ＋ 앞 글을 눌러 끈 사람도 다음 날짜엔 다시 뜨나
const 날들 = [].concat(INSTA_NEW_AT).sort()
const 마지막 = 날들[날들.length - 1]
// 📅 [2026-12-29] 월·목·토마다 저절로 새로(INSTA_WEEKLY) — 요일 사이가 창(5일)보다 짧아서, «안 누른 사람»에겐 늘 뜨고 «누른 사람»에겐 다음 요일에 다시 뜬다
for (const d of 날들) await 보기(d, true)
for (let i = 1; i < 날들.length; i++) await 보기(날들[i], true, 날들[i - 1])   // 앞 글을 이미 눌렀어도 새 글이면 뜬다
await 보기(마지막, false, 마지막)                                               // 그 글을 눌렀으면 안 뜬다
await 보기(날더하기(마지막, INSTA_NEW_DAYS - 1), true)
// 날짜를 하나도 안 적은 먼 달(2028-03)로 «요일만» 본다 — 월 6 · 목 9 · 토 11
await 보기('2028-03-06', true, '2028-03-04')        // 월 = 토요일 글을 눌렀어도 다시 뜬다
await 보기('2028-03-08', false, '2028-03-06')       // 수 = 월요일 글을 눌렀으면 조용
await 보기('2028-03-09', false, '2028-03-06', 8)    // 목 아침 8시 = 아직 안 올렸을 때
await 보기('2028-03-09', true, '2028-03-06', 10)    // 목 10시 = 뜬다
await 보기('2028-03-10', false, '2028-03-09')       // 금 = 눌렀으면 조용
await 보기('2028-03-11', true, '2028-03-09')        // 토 = 다시 뜬다
await 보기('2028-03-12', false, '2028-03-11')       // 일 = 눌렀으면 조용
await b.close(); srv.close()
console.log(`\n통과 ${결과.filter(Boolean).length} / ${결과.length}`)
process.exit(결과.every(Boolean) ? 0 : 1)
