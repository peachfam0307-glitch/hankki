// 📤 새 기본 카드 6종 — 「공유하기」로 «실제로 나가는 그림»을 받아 눈으로 본다 (글씨 B 가 그림에도 실리나)
import './_fresh.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
const OUT = process.env.OUT || '/tmp/claude-0/나간카드'; mkdirSync(OUT, { recursive: true })
const { SEED_COACH_SEEN } = await import('../src/coach.js')
const PORT = 4391, srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', 'dist'], { stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 900))
const b = await chromium.launch(process.env.SMOKE_CHROMIUM ? { executablePath: process.env.SMOKE_CHROMIUM } : {})
const 한장 = async (스킨) => {
  const ctx = await b.newContext({ viewport: { width: 411, height: 891 }, deviceScaleFactor: 2, timezoneId: 'Asia/Seoul', locale: 'ko-KR' })
  await ctx.clock.install({ time: new Date('2027-03-10T18:00:00+09:00') })
  await ctx.addInitScript({ content: SEED_COACH_SEEN })
  await ctx.addInitScript(() => { try { localStorage.setItem('hankki:onboarded', '1'); localStorage.setItem('hankki:news:off', '1') } catch {}
    navigator.canShare = () => true
    navigator.share = async (o) => { const f = o.files[0]; window.__나감 = await new Promise((r) => { const x = new FileReader(); x.onload = () => r(x.result); x.readAsDataURL(f) }) } })
  const p = await ctx.newPage(), 쉼 = (ms) => p.waitForTimeout(ms); p.setDefaultTimeout(20000)
  p.on('pageerror', (e) => console.log('⛔ pageerror', 스킨, e.message.split('\n')[0]))
  await p.goto(`http://127.0.0.1:${PORT}/?card=${스킨}`, { waitUntil: 'networkidle' }); await 쉼(1000)
  const g = p.getByRole('button', { name: /^(괜찮아요|닫기|확인|나중에)$/ }); if (await g.count()) { await g.first().click().catch(() => {}); await 쉼(400) }
  await p.locator('button[aria-label="검색"]').first().click(); await 쉼(600)
  await p.locator('input[placeholder*="요리 이름"], input[placeholder*="검색어"]').first().fill('어묵탕'); await 쉼(1000)
  await p.getByText('어묵탕', { exact: true }).last().click(); await 쉼(1200)
  await p.getByRole('button', { name: '친구와 레시피 공유하기' }).first().click(); await 쉼(500)
  await p.getByText('랜덤 카드 뽑기').first().click(); await 쉼(1500)
  await p.getByRole('button', { name: /^공유하기$/ }).first().click()
  await p.waitForFunction(() => window.__나감, null, { timeout: 40000 })
  const d = await p.evaluate(() => window.__나감); writeFileSync(`${OUT}/${스킨}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log('📤', 스킨, Math.round(d.length * 0.75 / 1024) + 'KB'); await ctx.close()
}
const 줄 = (process.env.KEYS || 'receipt,news,comic,board,award,game').split(',')
for (let i = 0; i < 줄.length; i += 3) await Promise.all(줄.slice(i, i + 3).map((s) => 한장(s).catch((e) => console.log('⛔', s, e.message.split('\n')[0]))))
await b.close(); srv.kill()
