#!/usr/bin/env node
// 📱 바탕화면 «이번 주 레시피» 위젯이 받아 갈 파일 굽기 — `dist/widget/week.json` ＋ 이달의 테마 그림  (2026-12-30 · `npm run build` 뒤에 저절로)
//   ⭐ 앞으로 다섯 주치를 같이 담는다 → 인터넷이 없어도 월요일이 되면 위젯이 저절로 바뀐다.
//   ⭐ 이달의 테마 그림도 여기서 준다 → 매달 «앱을 새로 올리지 않고» 메모지가 바뀐다. 새 달 = 아래 테마들에 한 줄.
//   ⛔ 날짜를 여기서 또 정하지 않는다 — weekly.js(주)·seasonDecor.js(명절창) 가 정한 것을 읽는다.
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { WEEKLY, thisWeekNow, hankkiPickNow } from '../src/data/weekly.js'
import { allBasicRecipes } from '../src/data/basics.js'
import { 명절창 } from '../src/data/seasonDecor.js'
import { todayKST, daysAheadKST } from '../src/today.js'

const 뿌리 = join(dirname(fileURLToPath(import.meta.url)), '..'), DIST = join(뿌리, 'dist')
// img = 장보기 장 · img1 = 가계부·레시피 장(글자가 오른쪽까지 차서 더 연하게). 폭 344dp 에 3배, 아래 50dp 는 단추 자리, 연한 정도까지 그림에 넣어 둔다(껍데기는 그대로 그린다)
//   📮 창업자 2026-12-31 「설날은 초록색이 진해서 잘 안보이고 살짝 촌스러워 보여. 우리 뽑은 양 도 한마리 넣을까」 → 「1번 양과 매화」 · 그리기 = design/가게줄시안-2612/위젯-설날종이-그리기.py
const 그림 = { newyear: { src: 'src/assets/season/widget-newyear', base: '#FBF4EA' } }
// 🐰 앱 설정 「테마」 칸은 안 만들고 «위젯에만» 여는 종이 — 여는 날을 여기 적는다. img2 = 레시피 장(43판·148판부터 읽는다, 옛 판은 img1)
//   📮 창업자 2027-01-02 「아기토끼+핑크할까」 「장보기랑 가계뿌랑 레시피에 토끼 각각 다르게」 「봄 종이 넣고 둘 다 구워」 → 「개나리색」 「토끼2」 「노랑 한방울만」 · 그리기 = design/가게줄시안-2701/위젯-봄종이-그리기.py
//   🍓 딸기 = 설날(2/7) 다음 날부터 · 「딸기1」 「딸기는 괜찮았어 그대로」 · 그리기 = design/가게줄시안-2701/위젯-딸기종이-그리기.py
const 위젯만 = [{ key: 'strawberry', from: '2027-02-08', src: 'src/assets/season/widget-strawberry', base: '#FBF8F2', 레시피: true }, { key: 'spring', from: '2027-03-01', src: 'src/assets/season/widget-spring', base: '#FFFDEC', 레시피: true }]

const 그릇들 = readdirSync(join(뿌리, 'public/ev')).sort((a, b) => (a === 'xmas' ? 1 : b === 'xmas' ? -1 : a < b ? 1 : -1))   // 크리스마스 그릇은 맨 나중에 고른다
const 사진 = (id, from) => { const 순 = from < '2027-01-01' ? [...그릇들].reverse() : 그릇들; const k = 순.find((x) => existsSync(join(뿌리, 'public/ev', x, id + '.webp'))); return k ? `ev/${k}/${id}.webp` : 아이콘(id) }
// 그릇 사진이 없는 옛 편 = 앱이 보여주는 음식 아이콘을 그대로 담는다
const 쓴아이콘 = new Map()
function 아이콘(id) { const k = allBasicRecipes.find((r) => r.id === id)?.icon, f = k && join(뿌리, 'src/assets/stickers/photo', k + '.png'); if (!f || !existsSync(f)) return ''; 쓴아이콘.set(k, f); return `widget/${k}.webp` }

export function 주들(오늘 = todayKST()) {
  const 줄 = [...WEEKLY].sort((a, b) => (a.from < b.from ? -1 : 1)), 지금 = 줄.filter((w) => w.from <= 오늘).at(-1)
  const 자리 = Math.max(0, 줄.indexOf(지금) - 1)   // 지난주부터 — 위젯이 이번 주 아래에 이어 보여준다(창업자 2026-12-30 「지난주 것도 보여줘」)
  return 줄.slice(자리, 자리 + 6).map((w) => ({
    from: w.from, title: w.title,
    items: w.ids.map((id) => allBasicRecipes.find((r) => r.id === id)).filter(Boolean).slice(0, 4).map((r) => ({ id: r.id, t: r.title, img: 사진(r.id, w.from) })),
  })).filter((w) => w.items.length)
}

// 🗂 레시피 칸 네 덩이 = 홈과 같은 순서·같은 함수 (창업자 2026-12-30 「이번주 레시피는?」 · 「그거랑 한끼레시피도 있자나 랜덤 추천」 · 「지난주 것도 보여줘」)
//   이번 주 재료(월) → 이번 주 레시피(수·금) → 한끼 레시피(월) → 지난주 재료. 27판부터 읽는다 — 무엇을 어떤 순서로 보일지는 «여기서» 바꾼다(앱을 새로 안 올린다).
//   days = [{from, s:[[제목, [번호…]]…]}] · r = {번호: [이름, 그림]}
export function 날들(오늘 = todayKST()) {
  const 줄 = [...WEEKLY].sort((a, b) => (a.from < b.from ? -1 : 1)), r = {}, days = []
  const 때 = (d) => new Date(d + 'T12:00:00+09:00'), 요일 = 때(오늘).getUTCDay()
  const 월 = daysAheadKST(-((요일 + 6) % 7), 때(오늘))
  for (let n = 0; n < 70; n++) {   // 열 주 — 배포를 오래 쉬어도 위젯이 안 멈춘다
    if (![0, 2, 4].includes(n % 7)) continue
    const from = daysAheadKST(n, 때(월)), 열린 = allBasicRecipes.filter((x) => !x.from || x.from <= from)
    const 자리 = 줄.filter((w) => w.from <= from).length - 1, 재료 = (w) => (w ? w.ids.map((id) => 열린.find((x) => x.id === id)).filter(Boolean).slice(0, 4) : [])
    const 이번 = 재료(줄[자리]), 새 = thisWeekNow(열린, 때(from))?.items || [], 추천 = hankkiPickNow(열린, 때(from), [...새, ...이번])?.items || []
    const 칸 = [[`이번 주 재료, ${줄[자리]?.title}`, 이번], ['이번 주 레시피', 새], ['한끼 레시피', 추천], [`지난주 재료, ${줄[자리 - 1]?.title}`, 재료(줄[자리 - 1])]].filter(([, 것]) => 것.length)
    for (const [, 것] of 칸) for (const x of 것) r[x.id] ||= [x.title, 사진(x.id, x.from || '')]
    days.push({ from, s: 칸.map(([제목, 것]) => [제목, 것.map((x) => x.id)]) })
  }
  return { r, days }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  mkdirSync(join(DIST, 'widget'), { recursive: true })
  const themes = [...명절창.filter((m) => m.테마 && 그림[m.key]).map((m) => ({ ...그림[m.key], key: m.key, from: m.from })), ...위젯만].map((m) => {
    for (const k of m.레시피 ? ['', '1', '2'] : ['', '1']) copyFileSync(join(뿌리, m.src + k + '.webp'), join(DIST, 'widget', `paper-${m.key}${k}.webp`))
    return { from: m.from, img: `widget/paper-${m.key}.webp`, img1: `widget/paper-${m.key}1.webp`, ...(m.레시피 && { img2: `widget/paper-${m.key}2.webp` }), base: m.base }
  })
  const weeks = 주들(), 칸들 = 날들()
  for (const [k, f] of 쓴아이콘) await sharp(f).resize(360, 360, { fit: 'inside' }).webp({ quality: 82 }).toFile(join(DIST, 'widget', k + '.webp'))
  writeFileSync(join(DIST, 'widget/week.json'), JSON.stringify({ v: 1, weeks, themes, ...칸들 }))
  console.log(`📱 widget/week.json — ${weeks.length}주치(${weeks.map((w) => w.title).join(' · ')}) · 테마 ${themes.length}`)
  const 빈 = weeks.flatMap((w) => w.items.filter((x) => !x.img).map((x) => x.t))
  // ⛔ 보름 안에 보일 그림이 하나라도 없으면 «배포를 멈춘다» — 「앞으로는 배포할때 위젯도 넣어서배포해」(창업자 2027-01-01)
  const 보름 = daysAheadKST(14), 없는 = (d) => d.s.flatMap(([, 것]) => 것).filter((id) => { const g = 칸들.r[id][1]; return !g || !existsSync(join(DIST, g)) })
  const 급한 = new Set(칸들.days.filter((d) => d.from <= 보름).flatMap(없는)), 나중 = new Set(칸들.days.filter((d) => d.from > 보름).flatMap(없는))
  for (const id of 나중) if (!급한.has(id)) console.log(`   ⏳ 나중에 뜰 편인데 아직 그림이 없다: ${칸들.r[id][0]} (${칸들.days.find((d) => 없는(d).includes(id)).from})`)
  if (급한.size || 칸들.days.length < 25) { console.error('⛔ 위젯에 꼬르곰만 나온다 — 그림 없는 편:', [...급한].map((id) => 칸들.r[id][0]).join(', ')); process.exit(1) }
  if (빈.length) console.log('   ⚠️ 그림 없는 편(위젯엔 꼬르곰이 대신 나온다):', 빈.join(', '))
}
