// 🎄 12월 「이번 주 한끼」 릴스 4편 공통 — 목록(앱과 같은 함수)·그림·굽기
// 창업자 2026-12-02 「이번주한끼 12월분 미리 만들어두자. 디자인. 구성 스타일 다 다르게」·「총 4편」
// 목록 = 앱 홈이 그 주 «월요일»에 보여주는 것 그대로(weeklyNow · thisWeekNow · hankkiPickNow) ＋ 그 주 새로 열리는 편 ＋ 장바구니(일~토)
// 데이터 = 배포판(DATA · 기본 /home/user/dep/hankki) — 문서 갈래 src 는 낡았다
import { chromium } from 'playwright'
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
export const DATA = process.env.DATA || '/home/user/dep/hankki'
export const 여기 = new URL('.', import.meta.url).pathname
const 더 = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10) }
export const md = (d) => `${+d.slice(5, 7)}/${+d.slice(8, 10)}`
export const 요일 = (d) => '일월화수목금토'[new Date(d + 'T00:00:00Z').getUTCDay()]
const b64 = (p, t) => `data:image/${t};base64,${readFileSync(p).toString('base64')}`
export const 폰트 = readFileSync(join(DATA, 'design/promo/fonts-embed.css'), 'utf8')
export const 앱아이콘 = b64(join(DATA, 'public/icons/icon-512-v7.png'), 'png')
export const 스티커 = (k) => b64(join(DATA, `src/assets/stickers/season/${k}.webp`), 'webp')
export const 그림파일 = (p) => b64(p, p.endsWith('.webp') ? 'webp' : 'png')

export async function 주목록(월) {
  const { allBasicRecipes: L } = await import(join(DATA, 'src/data/basics.js'))
  const W = await import(join(DATA, 'src/data/weekly.js'))
  const now = new Date(월 + 'T12:00:00+09:00'), 일 = 더(월, 6)
  const 재 = W.weeklyNow(L, now), 이번 = W.thisWeekNow(L, now)
  const 그림 = (r) => {
    const n = join(DATA, `public/ev/newyear/${r.id}.webp`)   // 🐑 1/1부터 열리는 편 = 새해 양 그릇
    if (r.from >= '2027-01-01' && existsSync(n)) return { src: 그림파일(n), 새해: true }
    const x = join(DATA, `public/ev/xmas/${r.id}.webp`)
    if (existsSync(x)) return { src: 그림파일(x), 크리스마스: true }
    const p = join(DATA, `src/assets/stickers/photo/${r.icon}.png`)
    if (!existsSync(p)) throw new Error('그림 없음 ' + r.title)
    return { src: 그림파일(p), 크리스마스: false }
  }
  const 편 = (r) => ({ 이름: r.title, ...그림(r) })
  const 묶음 = []
  묶음.push({ 갈래: `${재.kicker === '이번 주 재료' ? '이번 주 재료' : '이번 주 특별한 한끼'} · ${재.title}`, 짧게: 재.title, 편: 재.items.map(편) })
  const 월새 = L.filter((r) => r.from === 월 && !재.items.some((x) => x.id === r.id))
  if (월새.length) 묶음.push({ 갈래: '월요일 집밥', 짧게: '월요일 집밥', 편: 월새.map(편) })
  const 수금 = L.filter((r) => r.from > 월 && r.from <= 일).sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0))
  if (수금.length) 묶음.push({ 갈래: '이번 주 레시피 · 수·금', 짧게: '이번 주 레시피', 편: 수금.map((r) => ({ ...편(r), 작게: `${요일(r.from)} ${md(r.from)}${r.theme ? ' · ' + r.theme[0] : ''}` })) })
  const pick = W.hankkiPickNow(L, now, [...(이번?.items || []), ...(재?.items || [])])
  묶음.push({ 갈래: '한끼 레시피', 짧게: '한끼 레시피', 편: pick.items.map(편) })
  // 장바구니 = 이 주 일~토(트리판과 같은 잣대: 월 전날 ~ 토)
  const cur = readFileSync(join(DATA, 'src/data/curation.js'), 'utf8')
  const 줄들 = []; { let g = ''; for (const l of cur.split('\n')) { const m = l.match(/^\s*cat: '.*icon: '([^']+)'/); if (m) g = m[1]; if (/^\s*\{ name: '/.test(l) && !/뺌:/.test(l)) 줄들.push([l, g]) } }
  const 장 = 줄들.map(([l, g]) => ({ 이름: (l.match(/name: '([^']+)'/) || [])[1], icon: (l.match(/icon: '([^']+)'/) || [])[1] || g, brand: (l.match(/brand: '([^']*)'/) || [])[1] || '', from: (l.match(/from: '([\d-]+)'/) || [])[1] }))
    .filter((p) => p.from && p.from >= 더(월, -1) && p.from <= 더(월, 5)).sort((a, b) => (a.from < b.from ? -1 : 1))
    .map((p) => ({ 이름: p.이름, 작게: `${요일(p.from)} ${md(p.from)}${p.brand ? ' · ' + p.brand : ''}`, src: 그림파일(join(DATA, `src/assets/curation/${p.icon}.png`)), 장: true }))
  if (장.length) 묶음.push({ 갈래: '주부의 장바구니', 짧게: '장바구니', 편: 장 })
  // 🔢 [2026-12-25] 같은 편이 두 갈래(월요일 집밥·한끼 레시피)에 나오면 한 번만 센다 — 12/28 판이 19라고 적었는데 실제는 15편
  return { 월, 일, 묶음, 레시피수: new Set(묶음.filter((g) => g.갈래 !== '주부의 장바구니').flatMap((g) => g.편.map((p) => p.이름))).size, 장수: 장.length }
}

// 굽기 — render(t) 가 있는 html 을 24fps 로 찍어 mp4 · PREVIEW=초,초 면 그 장면만 png
export async function 굽기(html, 총, 이름, OUT) {
  const FPS = 24, 장수 = Math.round(총 * FPS)
  mkdirSync(join(OUT, 'frames'), { recursive: true })
  writeFileSync(join(OUT, 이름 + '.html'), html)
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } })
  await pg.setContent(html, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready)
  if (process.env.PREVIEW) {
    for (const 초 of process.env.PREVIEW.split(',').map(Number)) { await pg.evaluate((tt) => window.render(tt), 초); await pg.screenshot({ path: join(OUT, `${이름}-미리-${초}.png`) }) }
    await b.close(); return
  }
  rmSync(join(OUT, 'frames'), { recursive: true, force: true }); mkdirSync(join(OUT, 'frames'))
  for (let i = 0; i < 장수; i++) { await pg.evaluate((tt) => window.render(tt), i / FPS); await pg.screenshot({ path: join(OUT, 'frames', String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 }) }
  await b.close()
  const 파일 = join(OUT, 이름 + '.mp4')
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(OUT, 'frames/%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', 파일])
  rmSync(join(OUT, 'frames'), { recursive: true, force: true })
  console.log('✅', 파일, 총.toFixed(1) + '초')
}

// 장면 줄 — [{s,d,종류,...}]
export const 줄만들기 = () => { const 장면 = []; let t = 0; return { 넣기: (d, 종류, 내용 = {}) => { 장면.push({ s: t, d, 종류, ...내용 }); t += d }, 장면, get 총() { return t } } }
// 끝 장 공통 문구(두 스토어 · 영어 표기 · 절대원칙 2026-09-16)
export const 스토어 = 'App Store · Google Play'
export const 이즈JS = `const 이즈=(x)=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3),$=(i)=>document.getElementById(i),구간=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));`
