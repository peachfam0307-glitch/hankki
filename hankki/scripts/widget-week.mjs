#!/usr/bin/env node
// 📱 바탕화면 «이번 주 레시피» 위젯이 받아 갈 파일 굽기 — `dist/widget/week.json` ＋ 이달의 테마 그림  (2026-12-30 · `npm run build` 뒤에 저절로)
//   ⭐ 앞으로 다섯 주치를 같이 담는다 → 인터넷이 없어도 월요일이 되면 위젯이 저절로 바뀐다.
//   ⭐ 이달의 테마 그림도 여기서 준다 → 매달 «앱을 새로 올리지 않고» 메모지가 바뀐다. 새 달 = 아래 테마들에 한 줄.
//   ⛔ 날짜를 여기서 또 정하지 않는다 — weekly.js(주)·seasonDecor.js(명절창) 가 정한 것을 읽는다.
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { WEEKLY } from '../src/data/weekly.js'
import { allBasicRecipes } from '../src/data/basics.js'
import { 명절창 } from '../src/data/seasonDecor.js'
import { todayKST } from '../src/today.js'

const 뿌리 = join(dirname(fileURLToPath(import.meta.url)), '..'), DIST = join(뿌리, 'dist')
const 그림 = { newyear: { src: 'src/assets/season/newyear-village.webp', base: '#F6F6F0' } }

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

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  mkdirSync(join(DIST, 'widget'), { recursive: true })
  const themes = 명절창.filter((m) => m.테마 && 그림[m.key]).map((m) => {
    copyFileSync(join(뿌리, 그림[m.key].src), join(DIST, 'widget', `theme-${m.key}.webp`))
    return { from: m.from, img: `widget/theme-${m.key}.webp`, base: 그림[m.key].base }
  })
  const weeks = 주들()
  for (const [k, f] of 쓴아이콘) await sharp(f).resize(360, 360, { fit: 'inside' }).webp({ quality: 82 }).toFile(join(DIST, 'widget', k + '.webp'))
  writeFileSync(join(DIST, 'widget/week.json'), JSON.stringify({ v: 1, weeks, themes }))
  console.log(`📱 widget/week.json — ${weeks.length}주치(${weeks.map((w) => w.title).join(' · ')}) · 테마 ${themes.length}`)
  const 빈 = weeks.flatMap((w) => w.items.filter((x) => !x.img).map((x) => x.t))
  if (빈.length) console.log('   ⚠️ 그림 없는 편(위젯엔 꼬르곰이 대신 나온다):', 빈.join(', '))
}
