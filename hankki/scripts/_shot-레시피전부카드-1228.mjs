// 📜 「레시피카드공유시에 레시피가 싹다가게하자」(창업자 2026-12-28) — 카드·레시피 장을 «원래 크기»로 찍고, 이어붙인 한 장도 만든다
//   실행: OUT=폴더 LIST=이름,이름 SMOKE_CHROMIUM=/opt/pw-browsers/chromium node scripts/_shot-레시피전부카드-1228.mjs
import './_fresh.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
const OUT = process.env.OUT; if (!OUT) throw new Error('OUT 이 없다'); mkdirSync(OUT, { recursive: true })
const LIST = (process.env.LIST || '10분 쌀수제비,라이스페이퍼 반쎄오,샤브샤브').split(',')
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const PORT = +(process.env.PORT || 4397), srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', 'dist'], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900))
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
const 한편 = async (이름) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 1, timezoneId: 'Asia/Seoul', locale: 'ko-KR' })
  await ctx.addInitScript({ content: SEED_COACH_SEEN }); await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {} })
  const p = await ctx.newPage(), 쉼 = (ms) => p.waitForTimeout(ms); p.setDefaultTimeout(12000)
  try {
    await p.goto(`http://127.0.0.1:${PORT}/?card=${process.env.CARD || 'panel'}`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await 쉼(1000)
    const g = p.getByRole('button', { name: /^(괜찮아요|닫기|확인|나중에)$/ }); if (await g.count()) { await g.first().click().catch(() => {}); await 쉼(400) }
    await p.locator('button[aria-label="검색"]').first().click(); await 쉼(600)
    await p.locator('input[placeholder*="요리 이름"], input[placeholder*="검색어"]').first().fill(이름); await 쉼(1000)
    await p.getByText(이름, { exact: true }).last().click({ position: { x: 6, y: 8 } }); await 쉼(1500)
    await p.getByRole('button', { name: '친구와 레시피 공유하기' }).first().click(); await 쉼(700)
    await p.locator('button').filter({ hasText: '랜덤 카드 뽑기' }).first().click(); await 쉼(1800)
    await p.screenshot({ path: join(OUT, `${이름}-화면1.png`) })
    await p.getByRole('button', { name: '② 레시피' }).click(); await 쉼(500)
    await p.screenshot({ path: join(OUT, `${이름}-화면2.png`) })
    const 재 = await p.evaluate(() => {
      const 틀 = [...document.querySelectorAll('button')].find((x) => x.textContent === '① 카드').parentElement.parentElement.firstElementChild
      const [카드, 레시피] = [...틀.firstElementChild.children].map((x) => x.firstElementChild)
      const 판 = document.createElement('div'); 판.id = '판'; 판.style.cssText = 'position:absolute;left:0;top:0;z-index:99999;width:1080px;background:#fff'
      판.innerHTML = 카드.innerHTML + '<div id="레">' + 레시피.innerHTML + '</div>'
      document.body.innerHTML = ''; document.documentElement.style.cssText = document.body.style.cssText = 'overflow:visible;height:auto;max-width:none;position:static;transform:none'; document.body.append(판)
      return { 레시피: document.getElementById('레').offsetHeight, 전체: 판.offsetHeight }
    })
    await p.setViewportSize({ width: 1080, height: 재.전체 }); await 쉼(700)
    await p.screenshot({ path: join(OUT, `${이름}-한장.png`) }); await p.locator('#레').screenshot({ path: join(OUT, `${이름}-레시피.png`) })
    console.log('📸', 이름, JSON.stringify(재))
  } catch (e) { console.log('⛔', 이름, String(e.message).split('\n')[0]); process.exitCode = 1 }
  await ctx.close()
}
await Promise.all(LIST.map(한편)); await b.close(); srv.kill()
