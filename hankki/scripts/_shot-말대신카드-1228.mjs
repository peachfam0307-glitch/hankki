// 💌 월요일 「말 대신 카드」 샘플 재료 (창업자 2026-12-28 「일단 3초 훅으로 쓴다고 생각하고 샘플하나 뽑아보자」)
//   진짜 앱의 「레시피 공유 → 랜덤 카드 뽑기」 카드를 편마다 두 장(① 카드 ② 레시피) 찍는다 · 스킨은 ?card= 로 정한다
// 실행: SMOKE_CHROMIUM=… node scripts/_shot-말대신카드-1228.mjs
import './_fresh.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
const OUT = process.env.OUT || '/home/user/hankki/hankki/design/promo/말대신카드-2702/카드'
mkdirSync(OUT, { recursive: true })
// 창업자 07:22 「우리카드는 1월껄루」 → 「새해카드는 젤 처음에 넣어줘 하나만」 = 1번만 newyear · 나머지 기본
const 편 = JSON.parse(process.env.LIST || '[["매생이굴국","newyear"],["매생이전","pola"],["어묵탕","warm"],["10분 쌀수제비","panel"]]')
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const PORT = 4378
const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', 'dist'], { stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 900))
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
let 나쁨 = 0
const 한편 = async (i, 이름, 스킨, 친구) => {   // ⭐ 편마다 새 창 — 같은 창으로 다시 열면 앞 편 화면이 이어져 검색 단추가 없다
  const ctx = await b.newContext({ viewport: { width: 411, height: 1000 }, deviceScaleFactor: 4, timezoneId: 'Asia/Seoul', locale: 'ko-KR' })
  await ctx.clock.install({ time: new Date(process.env.ON || '2027-01-04T18:00:00+09:00') })
  await ctx.addInitScript({ content: SEED_COACH_SEEN })
  await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
  const p = await ctx.newPage(), 쉼 = (ms) => p.waitForTimeout(ms); p.setDefaultTimeout(12000)
  try {
    await p.goto(`http://127.0.0.1:${PORT}/?card=${스킨}&글꼴=${process.env.FONT || 1}`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await 쉼(1200)
    const g = p.getByRole('button', { name: /^(괜찮아요|닫기|확인|나중에)$/ }); if (await g.count()) { await g.first().click().catch(() => {}); await 쉼(500) }
    await p.locator('button[aria-label="검색"]').first().click(); await 쉼(700)
    await p.locator('input[placeholder*="요리 이름"], input[placeholder*="검색어"]').first().fill(이름); await 쉼(1200)
    // 창업자 편은 제목 옆에 꼬르곰 뱃지가 붙는다 → 글자가 «보이는» 것 중 마지막을 누른다
    { const 줄 = p.getByText(이름); let 눌 = 0; for (let k = (await 줄.count()) - 1; k >= 0 && !눌; k--) { const t = 줄.nth(k); if (await t.isVisible() && !(await t.innerText()).includes('검색 결과')) { await t.click({ position: { x: 6, y: 8 } }); 눌 = 1 } } if (!눌) throw new Error('레시피를 못 찾음') } await 쉼(1500)
    await p.getByRole('button', { name: '친구와 레시피 공유하기' }).first().click(); await 쉼(600)
    await p.getByText('랜덤 카드 뽑기').first().click(); await 쉼(2200); await p.evaluate(() => document.fonts.ready)
    const 칸 = p.getByRole('button', { name: '① 카드' }).locator('xpath=../preceding-sibling::div[1]')
    if (친구) {   // 👥 창업자 07:25 「레시피카드에 다른 친구들도」·「새해 컷들있으니까」 — 그 친구가 나올 때까지 «다시 뽑기»(앱이 진짜 뽑는 카드)
      let k = 0; while (k++ < 250 && !(await 칸.evaluate((el, c) => [...el.querySelectorAll('img')].some((x) => x.src.includes(c)), 친구))) { await p.getByRole('button', { name: /다시 뽑기/ }).first().click(); await 쉼(60) }
      if (k > 250) throw new Error('250번 뽑아도 안 나옴 ' + 친구); await 쉼(900); console.log('  ', 친구, k + '번째')
    }
    // 창업자 07:23 「레시피카드에 한끼 검색 그거는 뺴줘」 — 찍을 때만 감춘다(앱은 그대로)
    await 칸.evaluate((el) => el.querySelectorAll('span,div').forEach((x) => { if (/한끼 레시피북.*검색/.test(x.textContent) && x.textContent.trim().length < 45) x.style.visibility = 'hidden' }))
    for (const [쪽, 글] of [[1, '① 카드'], [2, '② 레시피']]) { await p.getByRole('button', { name: 글 }).click(); await 쉼(900); await 칸.screenshot({ path: join(OUT, `${i + 1}-${쪽}.png`) }) }
    console.log('📸', 이름, 스킨)
  } catch (e) { 나쁨++; await p.screenshot({ path: `/tmp/claude-0/막힘-${i + 1}.png` }); console.log('⛔', 이름, String(e.message).split('\n')[0]) }
  await ctx.close()
}
await Promise.all(편.map(([n, s, c], i) => 한편(i, n, s, c)))
await b.close(); srv.kill(); process.exit(나쁨 ? 1 : 0)
