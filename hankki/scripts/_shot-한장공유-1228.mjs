// 📜 「1장이면 겹치는제목빼고 그림카드아래 바로 레시피넣음 되겠다」(창업자 2026-12-28) — «진짜로 나가는 파일»을 저장해 본다
//   실행: OUT=폴더 LIST=이름,이름 CARD=panel SMOKE_CHROMIUM=/opt/pw-browsers/chromium node scripts/_shot-한장공유-1228.mjs
import './_fresh.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const OUT = process.env.OUT; if (!OUT) throw new Error('OUT 이 없다'); mkdirSync(OUT, { recursive: true })
const LIST = (process.env.LIST || '10분 쌀수제비').split(','), CARDS = (process.env.CARD || 'panel').split(',')
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const PORT = +(process.env.PORT || 4397), srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', 'dist'], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900))
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
const 한편 = async (이름, 카드) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 1, timezoneId: 'Asia/Seoul', locale: 'ko-KR' })
  if (process.env.ON) await ctx.clock.install({ time: new Date(process.env.ON) })
  await ctx.addInitScript({ content: SEED_COACH_SEEN })
  await ctx.addInitScript(() => {
    try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {}
    window.__보냄 = []; navigator.canShare = () => true
    navigator.share = async (o) => { for (const f of o.files) { const u = await new Promise((r) => { const d = new FileReader(); d.onload = () => r(d.result); d.readAsDataURL(f) }); window.__보냄.push({ n: o.files.length, name: f.name, text: o.text, u }) } }
  })
  const p = await ctx.newPage(), 쉼 = (ms) => p.waitForTimeout(ms); p.setDefaultTimeout(15000); const 앞 = `${카드}-${이름}`
  p.on('pageerror', (e) => { console.log('⛔ pageerror', e.message); process.exitCode = 1 })
  try {
    await p.goto(`http://127.0.0.1:${PORT}/?card=${카드}`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await 쉼(1000)
    const g = p.getByRole('button', { name: /^(괜찮아요|닫기|확인|나중에)$/ }); if (await g.count()) { await g.first().click().catch(() => {}); await 쉼(400) }
    await p.locator('button[aria-label="검색"]').first().click(); await 쉼(600)
    await p.locator('input[placeholder*="요리 이름"], input[placeholder*="검색어"]').first().fill(이름); await 쉼(1000)
    { const 줄 = p.getByText(이름); let 눌 = 0; for (let k = (await 줄.count()) - 1; k >= 0 && !눌; k--) { const t = 줄.nth(k); if (await t.isVisible() && !(await t.innerText()).includes('검색 결과')) { await t.click({ position: { x: 6, y: 8 } }); 눌 = 1 } } if (!눌) throw new Error('레시피를 못 찾음') }; await 쉼(1500)
    await p.getByRole('button', { name: '친구와 레시피 공유하기' }).first().click(); await 쉼(700)
    await p.locator('button').filter({ hasText: '랜덤 카드 뽑기' }).first().click(); await 쉼(1800)
    await p.screenshot({ path: join(OUT, `${앞}-화면.png`) })
    const 틀 = p.locator('[data-share-preview]')
    if (process.env.CUT) { let k = 0; while (k++ < 250 && !(await 틀.evaluate((el, c) => [...el.querySelectorAll('img')].some((x) => x.src.includes(c)), process.env.CUT))) { await p.getByRole('button', { name: /다시 뽑기/ }).first().click(); await 쉼(60) } if (k > 250) throw new Error('안 나옴 ' + process.env.CUT); await 쉼(1500) }; await 틀.evaluate((e) => { e.scrollTop = 1e6 }); await 쉼(300)
    await p.screenshot({ path: join(OUT, `${앞}-화면아래.png`) })
    await p.getByRole('button', { name: /공유하기$/ }).last().click()
    await p.waitForFunction(() => window.__보냄.length > 0, null, { timeout: 40000 }); await 쉼(500)
    const 한 = await p.evaluate(() => window.__보냄); writeFileSync(join(OUT, `${앞}.jpg`), Buffer.from(한[0].u.split(',')[1], 'base64'))
    // ✂️ 카드와 레시피가 갈리는 자리(0~1) — 릴스가 카드만/레시피까지 갈라 쓴다
    const 갈 = await 틀.evaluate((e) => { const c = e.firstElementChild.firstElementChild.firstElementChild; return c.firstElementChild.offsetHeight / c.offsetHeight }); writeFileSync(join(OUT, `${앞}.txt`), String(갈))
    console.log('📸', 앞, 한.length + '번', 한[0].n + '장', 한[0].name, Math.round(한[0].u.length * .75 / 1024) + 'KB', JSON.stringify(한[0].text))
  } catch (e) { console.log('⛔', 앞, String(e.message).split('\n')[0]); process.exitCode = 1 }
  await ctx.close()
}
for (const c of CARDS) await Promise.all(LIST.map((x) => 한편(x, c)))
await b.close(); srv.kill()
