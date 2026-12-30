// 🧺📱 갤럭시 바탕화면 메모지 위젯과 주고받기 (창업자 2026-12-30 「레시피 골라서 목록을 위젯으로 바로 보내는걸로!! 거기서 수정도 가능하게끔」)
//   · 껍데기(앱) → 웹 = ㉠켤 때 주소 `?wshell=1&wops=[위젯에서 한 일]&go=<열 화면>` ㉡앱이 켜져 있는 동안은 글문(postMessage)
//   · 웹 → 껍데기 = ㉠글문이 열려 있으면 바뀔 때마다 저절로 ㉡안 열렸으면 유저가 «누른 순간» `intent://list?d=…`
//     글문 = developer.chrome.com/docs/android/post-message-twa · 누른 순간에만 = developer.chrome.com/docs/android/intents (2026-12-30 열람)
//   ⛔ 위젯이 없는 옛 앱·브라우저에서는 보내지 않는다 — 앱이 없으면 플레이스토어가 열려 버린다. 껍데기가 «있다»고 알린 때만.
//   💰 목록은 폰 안에서만 오간다 — 서버 0.
import { todayKST } from './today.js'

const 꾸러미 = 'io.github.peachfam0307_glitch.twa'
const 칸 = 'hankki:wshell'
const 일고르기 = (x) => (Array.isArray(x) ? x : []).filter((o) => o && typeof o.k === 'string' && typeof o.t === 'string').slice(0, 60)

let 받은일 = [], 갈곳 = ''
try {
  const p = new URLSearchParams(location.search)
  if (p.get('wshell') === '1' && /android/i.test(navigator.userAgent)) sessionStorage.setItem(칸, '1')
  if (p.get('wshell') === '1') 갈곳 = p.get('go') || ''
  받은일 = 일고르기(JSON.parse(p.get('wops') || '[]'))
} catch { /* 깨진 주소면 없던 것으로 — 위젯 쪽엔 그대로 남아 다음에 다시 온다 */ }

export const 위젯있나 = () => { try { return sessionStorage.getItem(칸) === '1' } catch { return false } }
export const 위젯에서한일 = () => 받은일
/** 위젯에서 «그 화면»을 눌러 들어왔나 — 한 번만 준다. gather · shop · money · recipe:<번호> */
export const 위젯이연곳 = () => { const g = 갈곳; 갈곳 = ''; 고르기로 = g === 'gather'; return g }
let 고르기로 = false
/** 장보기 화면이 뜰 때 «요리 고르기»까지 펴야 하나 — 한 번만 */
export const 고르기펼까 = () => { const g = 고르기로 || 갈곳 === 'gather'; 고르기로 = false; return g }

/** 위젯에 보낼 꾸러미. 순수 함수라 재현판이 잰다. */
export function 위젯글(s = {}, 오늘 = todayKST()) {
  const 달 = 오늘.slice(0, 7), 돈 = s.foodCost || []
  return {
    v: 1,
    items: (s.shoppingList || []).slice(0, 100).map((i) => ({ i: String(i.id), n: String(i.name).slice(0, 40), ...(i.done ? { d: true } : {}) })),
    costs: [...돈].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0)).slice(0, 40)
      .map((e) => ({ i: String(e.id), d: e.d, n: String(e.memo || (e.k === 'shop' ? '장보기' : '외식·배달')).slice(0, 40), w: e.won, ...(e.k === 'shop' ? { c: 'shop' } : {}) })),
    m: 달,
    w: 돈.filter((e) => String(e.d).startsWith(달)).reduce((a, e) => a + (Number(e.won) || 0), 0),
    ack: (s.widgetAck || []).slice(-60),
  }
}
export const 위젯주소 = (s, 붙이기 = false) =>
  `intent://list?${붙이기 ? 'pin=1&' : ''}d=${encodeURIComponent(JSON.stringify(위젯글(s)))}#Intent;scheme=hankki-widget;package=${꾸러미};end`

// ── 글문(앱이 켜져 있는 동안 저절로 주고받기)
let 문 = null, 마지막 = null, 일받기 = null
if (typeof window !== 'undefined') {
  window.addEventListener('message', (e) => {
    const p = e.ports && e.ports[0]
    if (!p || !위젯있나() || e.data !== 'hankki-widget') return
    문 = p
    p.onmessage = (m) => { try { const o = JSON.parse(m.data); if (o.ops && 일받기) 일받기(일고르기(o.ops)) } catch { /* 모르는 글은 버린다 */ } }
    if (마지막) 저절로보내기(마지막)
  })
}
export const 위젯일듣기 = (f) => { 일받기 = f }
/** 바뀔 때마다 부른다 — 글문이 열려 있을 때만 나간다(없으면 조용히) */
export function 저절로보내기(s) {
  마지막 = s
  if (!문) return false
  try { 문.postMessage(JSON.stringify(위젯글(s))); return true } catch { 문 = null; return false }
}
/** 담기 단추처럼 «누른 그 자리»에서 부른다(기다렸다 부르면 크롬이 막는다). 화면이 넘어가는 길로 보냈으면 true */
export function 위젯에보내기(s, 붙이기 = false) {
  if (!위젯있나()) return false
  if (저절로보내기(s) && !붙이기) return false   // 글문으로 갔다 — 화면을 건드리지 않아도 된다
  try { location.href = 위젯주소(s, 붙이기); return true } catch { return false }
}
