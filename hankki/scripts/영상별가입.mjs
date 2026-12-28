// 🎬➡️👤 영상 올린 뒤 «그날 포함 사흘» 동안 받기 화면·처음 켬·가입이 몇 명이었나 — 평소(올리기 전 7일 하루 평균 ×3)와 나란히
//   📮 창업자 2026-12-29 「응 영상별 가입 변화도 같이 적어줘」 · 올린 영상 = docs/인스타-올린영상.json (창업자가 «올렸다»고 한 것만)
//   ⛔ 사흘 안에 다른 영상이 겹치면 누구 덕인지 모른다 → 「겹침」으로 적는다 · 하루 몇 명이라 «방향만» 본다
// 쓰는 법: node hankki/scripts/영상별가입.mjs [--날수 35]
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const 칸 = new URL('../', import.meta.url)
const 더하기 = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10)
const 오늘 = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10), 어제 = 더하기(오늘, -1)
const i = process.argv.indexOf('--날수'), 날수 = i > 0 ? Number(process.argv[i + 1]) : 35
const 모두 = JSON.parse(readFileSync(new URL('docs/인스타-올린영상.json', 칸), 'utf8')).영상.filter((v) => v.날 >= 더하기(오늘, -날수)).sort((a, b) => a.날.localeCompare(b.날))
if (!모두.length) { console.log('적힌 영상이 없다 — docs/인스타-올린영상.json'); process.exit(0) }
const 글 = execFileSync('node', [new URL('scripts/ga4.mjs', 칸).pathname.split('/').map(decodeURIComponent).join('/'), 'report', '--dims', 'date,pageTitle,pagePath,country', '--metrics', 'activeUsers,screenPageViews', '--from', 더하기(모두[0].날, -7), '--to', 어제, '--limit', '25000'], { encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'inherit'] })
const 셈 = { 받기: {}, 처음: {}, 가입: {} }, 넣 = (k, d, n) => { 셈[k][d] = (셈[k][d] || 0) + n }
for (const 줄 of 글.split('\n')) {
  const [d, t, p, c, u] = 줄.split('\t'); if (c !== 'South Korea' || !/^\d{8}$/.test(d)) continue
  const 날 = `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`, 앱 = p === '/hankki/app' || p === '/hankki/ios'
  if (p === '/hankki/get.html' && t === '한끼 받기') 넣('받기', 날, +u)
  if (앱 && t === 'first_open') 넣('처음', 날, +u)
  if (앱 && t.startsWith('signup_')) 넣('가입', 날, +u)
}
const 합 = (k, 시작, n) => Array.from({ length: n }, (_, j) => 셈[k][더하기(시작, j)] || 0).reduce((a, b) => a + b, 0)
const 날들 = [...new Set(모두.map((v) => v.날))]
console.log('| 올린 날 | 영상 | 받기 화면 | 처음 켬 | 가입 | 곁들임 |\n|---|---|---:|---:|---:|---|')
for (const 날 of 날들) {
  const 것 = 모두.filter((v) => v.날 === 날), 끝 = 더하기(날, 2), 덜참 = 끝 > 어제
  const 칸값 = (k) => `${합(k, 날, 3)} (평소 ${(합(k, 더하기(날, -7), 7) / 7 * 3).toFixed(1)})`
  const 겹 = 날들.some((x) => x !== 날 && x >= 더하기(날, -2) && x <= 끝)
  console.log(`| ${날} | ${것.map((v) => v.제목).join(' · ')} | ${칸값('받기')} | ${칸값('처음')} | ${칸값('가입')} | ${[것.some((v) => v.광고) && '광고', 겹 && '다른 영상과 겹침', 덜참 && '사흘이 덜 찼다'].filter(Boolean).join(' · ')} |`)
}
console.log('\n· 숫자 = 올린 날부터 사흘(한국 · 날마다 센 사람을 더함) · 평소 = 올리기 전 7일 평균의 사흘 치')
