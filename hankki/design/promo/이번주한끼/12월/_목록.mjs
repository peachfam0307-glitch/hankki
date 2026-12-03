import { 주목록 } from './공통.mjs'
for (const 월 of process.argv.slice(2)) { const r = await 주목록(월); console.log(월, '레시피', r.레시피수, '장', r.장수); for (const g of r.묶음) console.log('  ', g.갈래, '|', g.편.map((p) => p.이름 + (p.크리스마스 ? '🎄' : p.새해 ? '🐑' : '')).join(', ')) }
