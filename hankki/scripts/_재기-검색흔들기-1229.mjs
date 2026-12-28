// 🔨 검색 잣대를 세 각도로 흔든다 — ① 사람이 칠 법한 말 ② 망가진 값 ③ 레시피 2,000편·글자마다 속도 (2026-12-29)
import { 레시피들 } from './recipe.mjs'
import { 레시피찾기, 비슷한편 } from '../src/findRecipe.js'
const a = await 레시피들()
const 앞 = (x) => x.slice(0, 5).map((r) => r.title).join(' · ')
console.log('① 사람')
for (const w of ['무', '파', '배', '김', '콩', '닭', '게', 'LA갈비', 'la갈비', 'ㄱㅊ', 'ㄷㅈㅉㄱ', '김치찌게', '떡볶기', '계란찜', '달걀찜', '계란말이', '두부조림', '고기', '야채', '해산물', '매운거', '간단', '안주', '아침', '손님상', '간식', '국물', '저녁', '냉장고 파먹기', '삼겹', '돼지', '소불고기', '닭 가슴살', '닭볶음', '김치전', '오므라이스', '짜장', '짬뽕', '볶음 밥', '치킨', '스프', '수프', '소고기 무국', '소고기무국', '두부 김치', '참치 김치찌개', '감자 양파', '다이어트 샐러드', '애호박전', '콩국수', '떡국', '백종원', '전자레인지', '에어프라이어']) {
  const x = 레시피찾기(a, w); const 빈 = !x.제목.length && !x.재료.length
  console.log(빈 ? '⛔' : '  ', w, x.제목.length, x.재료.length, '|', 앞(x.제목), '||', 앞(x.재료), 빈 ? '→ 비슷: ' + 앞(비슷한편(a, w)) : '')
}
console.log('② 망가진 값')
const 나쁜 = [{}, { title: null, ingredients: null }, { title: '내 굴국', ingredients: '굴 300g' }, { title: 'A', ingredients: [null, undefined, 3, { name: '굴' }, ''] }, { title: 'B', tags: 'x', ingredients: ['(', '['] }, null]
for (const w of ['굴', '(', '[', '\\', '*', '.*', '😀', ' ', 'ㅏ', 'a'.repeat(5000), '굴'.repeat(300)]) { try { const x = 레시피찾기(나쁜, w); 비슷한편(나쁜, w); console.log('ok', JSON.stringify(w.slice(0, 6)), x.제목.length, x.재료.length) } catch (e) { console.log('💥', JSON.stringify(w.slice(0, 6)), e.message) } }
console.log('③ 속도'); const 큰 = Array.from({ length: 2000 }, (_, i) => a[i % a.length])
for (const w of ['양', '양파', '훠궈', 'ㄱㅊ']) { const t = performance.now(); 레시피찾기(큰, w); console.log(w, (performance.now() - t).toFixed(0) + 'ms / 2000편') }
{ const t = performance.now(); for (let i = 0; i < 24; i++) 레시피찾기(a, ['계란', '두부', '김치'][i % 3]); console.log('단추 24개 확인', (performance.now() - t).toFixed(0) + 'ms / ' + a.length + '편') }
