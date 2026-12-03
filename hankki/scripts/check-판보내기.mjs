// 📋🔒 [절대원칙 · 창업자 2026-12-04] **검수판은 보내기 «전»에 매번 이걸 돌린다**
//   📮 창업자 = *"검수판 다시.(보내기전에 매번 확인필수 도구만들어서 박아둬)"*
//
// ⛔ 그날 사고 (2026-12-04 아침 · 1/1 꾸미기 47컷 판)
//   ① 파일로 보냈다 — 폰 Claude 앱 파일 카드는 «소스 글자»만 보인다(CLAUDE.md 「검수판 = 아티팩트로 게시」 11/15 규칙을 어겼다)
//   ② 16.8MB — 아티팩트 한도(16MB)를 넘어 게시도 안 되는 판이었다
//   ③ 진한·밝은 두 바탕뿐 — 규칙 13 은 진한·밝은·«빨간» ＋ «실제 앱 크기»다
//
// ✅ 이 도구가 보는 것 (하나라도 걸리면 exit 1 · 통과표 안 찍음)
//   · 크기 ≤ 15MB (아티팩트 16MB 한도 · 여유 1MB)
//   · 폰 폭 390px 에서 띄워 → 깨진 그림 0 · 가로 넘침 0
//   · 그림이 있는 판 = data-bg 진한·밝은·빨간 «셋 다» ＋ data-app(실제 앱 크기) 칸
//   · 체크 버튼 ＋ 복사 버튼 ＋ localStorage ＋ 화면에 글 띄우기(복사 실패 폴백) — 실제로 하나 누르고 복사를 눌러 글이 뜨는지 본다
//   · 캡처 2장(맨 위 · 가운데)을 찍어 경로를 준다 → ⛔ Read 로 «눈으로 보고» 게시한다
//   · 통과하면 .claude/판통과/<sha256>.ok — 훅(pan-send-guard.py)이 이 표 없이는 게시를 막는다. 판을 고치면 sha 가 바뀌어 다시 돌려야 한다.
//
// 쓰기: node hankki/scripts/check-판보내기.mjs <판.html>
import { readFileSync, statSync, mkdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, dirname, resolve, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const 판 = process.argv[2]
if (!판) { console.error('쓰기: node hankki/scripts/check-판보내기.mjs <판.html>'); process.exit(2) }
const 길 = resolve(판)
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const 걸림 = []
const 크기MB = statSync(길).size / 1024 / 1024
if (크기MB > 15) 걸림.push(`크기 ${크기MB.toFixed(1)}MB — 아티팩트 한도 16MB(여유 두고 15MB) 넘음 · 그림은 한 번만 싣고 무손실 webp 로`)

const require = createRequire(import.meta.url)
let chromium
try { ({ chromium } = require('playwright')) } catch { ({ chromium } = createRequire('/usr/lib/node_modules/')('playwright')) }
const 찍는곳 = process.env.CLAUDE_SCRATCHPAD_DIR || '/tmp'
const 이름 = basename(길, '.html')
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 390, height: 844 } })
const 콘솔오류 = []
p.on('pageerror', (e) => 콘솔오류.push(String(e)))
await p.goto('file://' + 길, { waitUntil: 'load' })
await p.waitForTimeout(800)
const 잰것 = await p.evaluate(() => ({
  그림: document.images.length,
  깨짐: [...document.images].filter((i) => !i.complete || !i.naturalWidth).length,
  넘침: document.documentElement.scrollWidth - innerWidth,
  바탕: [...new Set([...document.querySelectorAll('[data-bg]')].map((x) => x.dataset.bg))],
  앱칸: document.querySelectorAll('[data-app]').length,
  고를것: document.querySelectorAll('button[data-v], input[type=checkbox], input[type=radio]').length,
  높이: document.documentElement.scrollHeight,
  글: document.documentElement.outerHTML,
}))
if (콘솔오류.length) 걸림.push('페이지 오류: ' + 콘솔오류.slice(0, 2).join(' / '))
if (잰것.깨짐) 걸림.push(`깨진 그림 ${잰것.깨짐}/${잰것.그림}`)
if (잰것.넘침 > 1) 걸림.push(`폰 폭에서 가로로 ${잰것.넘침}px 넘친다`)
if (잰것.그림) {
  for (const 색 of ['진한', '밝은', '빨간']) if (!잰것.바탕.includes(색)) 걸림.push(`바탕 «${색}» 칸이 없다(data-bg) — 규칙 13`)
  if (!잰것.앱칸) 걸림.push('실제 앱 크기 칸이 없다(data-app) — 규칙 13')
}
if (!잰것.고를것) 걸림.push('고를 칸(체크·버튼)이 없다 — 검수판은 «무조건» 체크＋복사')
if (!/localStorage/.test(잰것.글)) 걸림.push('localStorage 가 없다 — 새로고침하면 고른 게 날아간다')
const 복사 = await p.$('#cp, button:has-text("복사")')
if (!복사) 걸림.push('복사 버튼이 없다')
else {
  const 첫 = await p.$('button[data-v], input[type=checkbox], input[type=radio]')
  if (첫) await 첫.click()
  await 복사.click()
  await p.waitForTimeout(300)
  const 뜬글 = await p.evaluate(() => (document.querySelector('#out') || document.body).innerText)
  if (!/\S/.test(뜬글) || !/좋다|다시|모르겠다|✅|☑|체크|\[/.test(뜬글)) 걸림.push('복사를 눌러도 화면에 고른 글이 안 뜬다(복사 실패 폴백)')
}
await p.evaluate(() => { try { localStorage.clear() } catch {} })
const 캡1 = join(찍는곳, `판확인-${이름}-위.png`), 캡2 = join(찍는곳, `판확인-${이름}-가운데.png`)
await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: 캡1 })
await p.evaluate((h) => scrollTo(0, h / 2), 잰것.높이); await p.waitForTimeout(200); await p.screenshot({ path: 캡2 })
await b.close()

console.log(`📋 ${이름} — ${크기MB.toFixed(1)}MB · 그림 ${잰것.그림} · 바탕 ${잰것.바탕.join('·') || '-'} · 앱크기칸 ${잰것.앱칸} · 고를칸 ${잰것.고를것}`)
if (걸림.length) {
  console.log('⛔ 못 보낸다:\n' + 걸림.map((x) => '   · ' + x).join('\n'))
  process.exit(1)
}
const sha = createHash('sha256').update(readFileSync(길)).digest('hex')
mkdirSync(join(ROOT, '.claude/판통과'), { recursive: true })
writeFileSync(join(ROOT, '.claude/판통과', sha + '.ok'), `${길}\n${new Date().toISOString()}\n`)
console.log(`✅ 통과 — 통과표 ${sha.slice(0, 12)}`)
console.log(`👀 ⛔ 게시 전에 Read 로 «눈으로» 볼 것:\n   ${캡1}\n   ${캡2}`)
console.log('📤 보내는 길 = 아티팩트 게시(링크) · ⛔ SendUserFile 로 .html 보내지 않는다')
