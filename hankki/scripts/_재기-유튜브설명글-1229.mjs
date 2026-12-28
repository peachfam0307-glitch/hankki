// 🎥 유튜브 설명글을 «지금 파서»에 넣으면 재료·순서가 채워지나 — 재기만 · 2026-12-29
import { readFileSync } from 'node:fs'
import { parseRecipeText } from '../src/parseRecipe.js'
for (const f of process.argv.slice(2)) {
  const t = readFileSync(f, 'utf8'); let v
  try { v = JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1)) } catch (e) { console.log(f, 'JSON 아님', e.message); continue }
  let 둘 = 0, 재 = 0, 순 = 0, 무 = 0; const 예 = []
  for (const x of v) { const r = parseRecipeText(x.설명란 || '', {}); const a = (r.ingredients || []).length >= 2, b = (r.steps || []).length >= 2
    if (a && b) 둘++; else if (a) 재++; else if (b) 순++; else 무++
    예.push(`${a ? '재' : '-'}${b ? '순' : '-'} ${(r.ingredients || []).length}/${(r.steps || []).length} 글${(x.설명란 || '').length} ${x.제목.slice(0, 34)}`) }
  console.log(`\n${f.split('/').pop()} 영상 ${v.length} = 둘 다 ${둘} · 재료만 ${재} · 순서만 ${순} · 못 채움 ${무}`); console.log(예.slice(0, 26).join('\n'))
}
