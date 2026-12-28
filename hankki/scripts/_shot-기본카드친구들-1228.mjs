// 👥 기본 카드에 다섯 친구가 고르게 나오나 (창업자 2026-12-28 「기본카드에 캐릭터가 애들도 골고루」)
//   ① 스킨마다 「다시 뽑기」를 눌러 누가 몇 번 나오나 센다 ② 스킨×친구 한 장씩 찍어 넘침·잘림을 눈으로 본다
import './_fresh.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
const OUT = process.env.OUT || '/tmp/claude-0/기본카드친구들'; mkdirSync(OUT, { recursive: true })
const 스킨들 = (process.env.KEYS || 'warm,panel,pola,mag,arch,night,post,ticket').split(','), 횟수 = +(process.env.N || 60)
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const PORT = 4379, srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', 'dist'], { stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 900))
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
const 누구 = (s) => /\/win_/.test(s) ? '겨울' + /win_([a-z]+)/.exec(s)[1] : /\/ka_/.test(s) ? '카롱' : /\/xb_/.test(s) ? '뾰미' : /\/fr_/.test(s) ? '함께' : /\/kb_/.test(s) ? '꼬비' : /\/pjs?_/.test(s) ? '펭펭' : /\/(gom|gc|gn|gp)_/.test(s) ? '꼬르곰' : /\/duo/.test(s) ? '콤비' : /\/scene_/.test(s) ? '장면' : null
const 한장 = async (스킨) => {
  const ctx = await b.newContext({ viewport: { width: 411, height: 1000 }, deviceScaleFactor: 2, timezoneId: 'Asia/Seoul', locale: 'ko-KR' })
  await ctx.clock.install({ time: new Date(process.env.ON || '2027-03-10T18:00:00+09:00') })
  await ctx.addInitScript({ content: SEED_COACH_SEEN }); await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
  const p = await ctx.newPage(), 쉼 = (ms) => p.waitForTimeout(ms); p.setDefaultTimeout(15000)
  await p.goto(`http://127.0.0.1:${PORT}/?card=${스킨}`, { waitUntil: 'networkidle' }); await 쉼(1000)
  const g = p.getByRole('button', { name: /^(괜찮아요|닫기|확인|나중에)$/ }); if (await g.count()) { await g.first().click().catch(() => {}); await 쉼(400) }
  await p.locator('button[aria-label="검색"]').first().click(); await 쉼(600)
  await p.locator('input[placeholder*="요리 이름"], input[placeholder*="검색어"]').first().fill('어묵탕'); await 쉼(1000)
  await p.getByText('어묵탕', { exact: true }).last().click(); await 쉼(1200)
  await p.getByRole('button', { name: '친구와 레시피 공유하기' }).first().click(); await 쉼(500)
  await p.getByText('랜덤 카드 뽑기').first().click(); await 쉼(1500)
  const 칸 = p.getByRole('button', { name: '① 카드' }).locator('xpath=../preceding-sibling::div[1]'), 다시 = p.getByRole('button', { name: /다시 뽑기/ }).first()
  const 셈 = {}, 찍음 = {}
  for (let i = 0; i < 횟수; i++) {
    const 이 = await 칸.evaluate((el) => [...el.querySelectorAll('img')].map((x) => x.src)); let w = null; for (const s of 이) { w = 누구(s); if (w) break }
    셈[w || '모름'] = (셈[w || '모름'] || 0) + 1
    if (w && !찍음[w]) { 찍음[w] = 1; await 쉼(450); await 칸.screenshot({ path: `${OUT}/${스킨}-${w}.png` }) }
    await 다시.click(); await 쉼(40)
  }
  console.log(스킨.padEnd(7), JSON.stringify(셈)); await ctx.close()
}
for (let i = 0; i < 스킨들.length; i += 4) await Promise.all(스킨들.slice(i, i + 4).map((s) => 한장(s).catch((e) => console.log('⛔', s, String(e.message).split('\n')[0]))))
await b.close(); srv.kill()
