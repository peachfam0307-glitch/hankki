// ⏱ 「공유하기」 누른 뒤 그림이 나가기까지 몇 초 걸리나 — 스킨마다 (2026-12-28 · 리뷰띄우기 검사가 새 카드 뒤에 걸려서)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const PORT = 4397, srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', process.env.DIST || 'dist'], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 900))
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
for (const 스킨 of (process.env.KEYS || 'warm,panel,pola,news,comic,board,award,game,receipt').split(',')) {
  const ctx = await b.newContext({ viewport: { width: 411, height: 891 }, deviceScaleFactor: 2, timezoneId: 'Asia/Seoul', locale: 'ko-KR' })
  await ctx.addInitScript({ content: SEED_COACH_SEEN })
  await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {}
    navigator.canShare = () => true; navigator.share = async (o) => { window.__나감 = o.files[0].size } })
  const p = await ctx.newPage(), 쉼 = (ms) => p.waitForTimeout(ms); p.setDefaultTimeout(15000)
  try {
    await p.goto(`http://127.0.0.1:${PORT}/?card=${스킨}`, { waitUntil: 'networkidle' }); await 쉼(800)
    const g = p.getByRole('button', { name: /^(괜찮아요|닫기|확인|나중에)$/ }); if (await g.count()) { await g.first().click().catch(() => {}); await 쉼(400) }
    await p.locator('button[aria-label="검색"]').first().click(); await 쉼(500)
    await p.locator('input[placeholder*="요리 이름"], input[placeholder*="검색어"]').first().fill('두부참치찌개'); await 쉼(900)
    await p.locator('.grid-card .name', { hasText: '두부참치찌개' }).last().click({ position: { x: 6, y: 8 } }); await 쉼(900)
    await p.getByRole('button', { name: '친구와 레시피 공유하기' }).first().click(); await 쉼(400)
    await p.getByText('랜덤 카드 뽑기').first().click(); const t0 = Date.now()
    await p.getByRole('button', { name: /^공유하기$/ }).first().click(); await p.waitForFunction(() => window.__나감, null, { timeout: 40000 })
    console.log(스킨.padEnd(8), ((Date.now() - t0) / 1000).toFixed(1) + '초', Math.round(await p.evaluate(() => window.__나감) / 1024) + 'KB')
  } catch (e) { console.log(스킨, '⛔', e.message.split('\n')[0]) }
  await ctx.close()
}
await b.close(); srv.kill()
