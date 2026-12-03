// 🔒 캐릭터 정본 보기 — 그림 뽑기 «전»에 이걸 돌려 참고 그림 id 를 그대로 쓴다 (창업자 2026-12-04 절대원칙)
import { readFileSync } from 'node:fs'
const j = JSON.parse(readFileSync(new URL('./정본.json', import.meta.url)))
console.log('✅ 허용 참고 그림 (image_references 에 하나 이상 넣는다)'); for (const [k, v] of Object.entries(j.허용)) console.log('  ', k, '·', v)
console.log('⛔ 폐기 (절대 쓰지 않는다)'); for (const [k, v] of Object.entries(j.폐기)) console.log('  ', k, '·', v)
console.log('⛔ 폐기 파일 이름:', j.폐기파일.join(' · '))
