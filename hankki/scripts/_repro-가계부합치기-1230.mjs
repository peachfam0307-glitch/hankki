// 🧪 가계부가 백업·클라우드에 담기고, 폰 두 대를 합쳐도 안 잃고 안 되살아나나 (2026-12-30 · 여태 빠져 있던 것)
import { readFileSync } from 'node:fs'
import { 합치기 } from '../src/syncMerge.js'
let 틀림 = 0; const 본다 = (이름, 참) => { console.log(참 ? '  ✓' : '  ✗', 이름); if (!참) 틀림++ }
const 줄 = (id, won, d = '2026-12-01', 더 = {}) => ({ id, won, d, k: 'out', ...더 })
const 합 = (내것, 받은것) => 합치기({ 내것: { recipes: [], ...내것 }, 받은것: { recipes: [], ...받은것 } })
본다('두 폰에서 따로 적은 줄이 다 남는다', 합({ foodCost: [줄('a', 1)] }, { foodCost: [줄('b', 2)] }).foodCost.length === 2)
본다('같은 줄은 한 번만', 합({ foodCost: [줄('a', 1)] }, { foodCost: [줄('a', 1)] }).foodCost.length === 1)
본다('나중에 고친 값이 이긴다', 합({ foodCost: [줄('a', 1, undefined, { 고친때: 5 })] }, { foodCost: [줄('a', 9, undefined, { 고친때: 8 })] }).foodCost[0].won === 9)
본다('지운 줄이 되살아나지 않는다', 합({ foodCost: [], foodCostGone: ['a'] }, { foodCost: [줄('a', 1)] }).foodCost.length === 0)
본다('다른 폰에서 지운 줄이 내 폰에서도 빠진다', 합({ foodCost: [줄('a', 1)] }, { foodCost: [], foodCostGone: ['a'] }).foodCost.length === 0)
본다('새 폰 = 클라우드 예산이 온다', 합({ foodBudget: { w: 0, m: 0 } }, { foodBudget: { w: 0, m: 500000 } }).foodBudget.m === 500000)
본다('옛 클라우드(가계부 칸 없음)를 받아도 내 것이 남는다', 합({ foodCost: [줄('a', 1)], foodBudget: { w: 1, m: 0 } }, {}).foodCost.length === 1)
본다('최근 날짜가 위', 합({ foodCost: [줄('a', 1, '2026-12-01')] }, { foodCost: [줄('b', 2, '2026-12-09')] }).foodCost[0].id === 'b')
const 백업 = readFileSync(new URL('../src/backupData.js', import.meta.url), 'utf8'), 구름 = readFileSync(new URL('../src/cloud.js', import.meta.url), 'utf8')
for (const k of ['foodCost', 'foodCostGone', 'foodBudget', 'costShops']) 본다(`${k} = 백업·올리기·받기 셋 다`, 백업.includes(`${k}: store.${k}`) && 구름.includes(`'${k}'`) && 구름.includes(`${k}: 메타.${k}`))
console.log(틀림 ? `⛔ ${틀림}칸` : '✅ 전부 통과'); process.exit(틀림 ? 1 : 0)
