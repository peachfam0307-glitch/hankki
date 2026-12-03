// 🎨 캐릭터 그림 프롬프트 — 정본 장부(정본.json)에서 «그대로» 찍는다 (창업자 2026-12-04 「이것도 프롬프트에 박아둬 정확하게」)
// 쓰는 법: node hankki/scripts/캐릭터프롬프트.mjs 카롱 "<옷>" "<장면>"   → 힉스필드 params JSON (그대로 넣는다)
// ⛔ 손으로 고쳐 쓰지 않는다 · 참고 그림은 «창업자 원본»만(정본.json _교훈)
import { readFileSync } from 'node:fs'
const j = JSON.parse(readFileSync(new URL('./정본.json', import.meta.url)))
const [누구, 옷, 장면] = process.argv.slice(2)
const c = j.캐릭터?.[누구]
if (!c || !옷 || !장면) { console.error('쓰는 법: node hankki/scripts/캐릭터프롬프트.mjs <' + Object.keys(j.캐릭터 || {}).join('|') + '> "<옷>" "<장면>"'); process.exit(1) }
const prompt = `${j.공통머리말}\n${c.필수문장}\n옷만 바꾼다: ${옷}.\n한 장면 1칸, 흰 바탕, 글씨 없음: ${장면}`
console.log(JSON.stringify({ model: 'gpt_image_2_6', aspect_ratio: '1:1', count: 1, use_unlim: false, medias: [...c.필수참고, '31d11b6b-ce28-429c-87d2-1c888e8f9791'].map((value) => ({ value, role: 'image_references' })), prompt }, null, 1))
