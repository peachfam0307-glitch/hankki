// 🔍 홈 검색이 «제목만» 볼 때 빈손이 몇 개인가 — 재기만 한다(앱 안 고침) · 2026-12-29
import { 레시피들 } from './recipe.mjs'
import { matchKo } from '../src/utils.js'
import { readFileSync } from 'node:fs'
const 오늘 = '2026-12-29'
const 전부 = (await 레시피들()).filter((r) => !(r.from || r.openFrom) || String(r.from || r.openFrom) <= 오늘)
const seed = readFileSync(new URL('../src/data/seed.js', import.meta.url), 'utf8')
const 목록 = (이름) => { const m = seed.match(new RegExp('export const ' + 이름 + '\\s*=\\s*\\[([\\s\\S]*?)\\n?\\]')); return m ? [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : [] }
const 글 = (r) => [r.title, ...(r.ingredients || []).map((i) => typeof i === 'string' ? i : i.name)].join(' ').toLowerCase()
const 제목 = (w) => 전부.filter((r) => matchKo(String(r.title).toLowerCase(), w.toLowerCase())).length
const 재료 = (w) => 전부.filter((r) => (r.ingredients || []).some((i) => String(typeof i === 'string' ? i : i.name).includes(w))).length
const 띄어 = (w) => { const k = w.replace(/\s/g, ''); return 전부.filter((r) => String(r.title).replace(/\s/g, '').includes(k)).length }
console.log('편수', 전부.length)
const 찍기 = (t, ws) => { console.log('\n== ' + t); for (const w of ws) console.log(제목(w) === 0 ? '⛔' : '  ', w, '| 제목', 제목(w), '| 재료', 재료(w), '| 붙여서', 띄어(w)) }
찍기('인기 검색어 단추', 목록('POPULAR_SEARCHES')); 찍기('태그 단추', 목록('TAG_LIST')); 찍기('재료 단추', 목록('INGREDIENT_CHIPS'))
찍기('사람들이 칠 법한 말(내가 고름)', ['김치찌개','된장찌개','계란','달걀','두부','돼지고기','소고기','닭가슴살','콩나물','애호박','시금치','미역국','떡국','잡채','김치 볶음밥','순두부 찌개','제육 볶음','간장 계란밥','파스타','카레','양파','대파','참치','스팸','감자','무','버섯','오징어','어묵','다이어트','아이 반찬','밑반찬','국','도시락'])
