// 🐞 오류 브리핑 — 매일 저녁 8시 ops-check 가 남긴 «ERRSUM|» 줄을 읽어 최근 7일 앱 오류를 요약한다
//   📮 창업자 2026-12-19 「매일 오류확인하고 브리핑할때넣어줘」 → /안녕 브리핑에 넣는다
//   ⛔ 저장소가 공개라 로그엔 메시지 본문이 없다(개수·판·기기·화면·종류·코드 위치만). 본문은 ops.html 「최근 오류」(창업자 열쇠)
//   쓰는 법: node hankki/scripts/오류브리핑.mjs   (gh 필요)
import { execFileSync } from 'node:child_process'
const R = 'peachfam0307-glitch/hankki'
const gh = (p) => execFileSync('gh', ['api', p], { encoding: 'utf8', maxBuffer: 64 << 20 })
const runs = JSON.parse(gh(`repos/${R}/actions/workflows/ops-check.yml/runs?per_page=5`)).workflow_runs
if (!runs.length) { console.log('🐞 오류 브리핑 — ops-check 기록이 없다'); process.exit(0) }
let 줄 = [], 어느 = null
for (const run of runs) {
  const jobs = JSON.parse(gh(`repos/${R}/actions/runs/${run.id}/jobs`)).jobs
  for (const j of jobs) {
    let log = ''
    try { log = gh(`repos/${R}/actions/jobs/${j.id}/logs`) } catch { continue }
    const z = log.split('\n').map((l) => l.replace(/^\S+Z\s/, '')).filter((l) => l.startsWith('ERRSUM|') || l.startsWith('ERRBOOT|'))
    if (z.length) { 줄 = z; 어느 = run; break }
  }
  if (어느) break
}
if (!어느) { console.log(`🐞 오류 브리핑 — 최근 ops-check(${runs[0].created_at.slice(0, 10)})에 오류 요약 줄이 없다(ERRSUM 단계가 생기기 전 판이거나 열쇠 없음)`); process.exit(0) }
const 총 = 줄.find((l) => l.startsWith('ERRSUM|총|'))
console.log(`🐞 앱 오류 — 최근 7일 (ops-check ${어느.created_at} · run ${어느.id})`)
if (줄.includes('ERRSUM|읽기실패')) console.log('   ⚠️ 오류 목록을 못 읽었다(워커 응답 이상)')
console.log(`   종류 ${총 ? 총.split('|')[2] : '?'}가지`)
const 켜짐줄 = 줄.filter((l) => l.startsWith('ERRBOOT|')).map((l) => l.split('|').slice(1))
const 표 = 줄.filter((l) => l.startsWith('ERRSUM|') && !l.startsWith('ERRSUM|총|') && l !== 'ERRSUM|읽기실패').map((l) => l.split('|').slice(1))
const 날별 = {}
for (const [날, 몇번] of 표) 날별[날] = (날별[날] || 0) + (Number(몇번) || 0)
console.log('   날짜별(적어도) = ' + (Object.entries(날별).sort().map(([d, n]) => `${d.slice(5)} ${n}번`).join(' · ') || '없음'))
for (const [날, 몇번, 판, 기기, 화면, 종류, 위치] of 표.slice(0, 10)) console.log(`   · ${날.slice(5)} ${몇번}번 · ${판} · ${기기} · ${화면} · ${종류} · ${위치}`)
// 🩺 [2026-12-22] 곰 화면 멈춤 = 「켜짐」 보고 본문(숫자만) — 마지막 단계·걸린 ms·sw·망·html/js 가 캐시였나
if (켜짐줄.length) { console.log('   🩺 켜짐(곰 화면 멈춤·느림) 기록:'); for (const [날, 판, 기기, 말] of 켜짐줄.slice(0, 6)) console.log(`     · ${날.slice(5)} ${판} ${기기} — ${말}`) }
console.log('   👉 메시지 본문은 ops.html 「최근 오류」(창업자 열쇠) · 위치 풀기 = node hankki/scripts/오류위치풀기.mjs')
