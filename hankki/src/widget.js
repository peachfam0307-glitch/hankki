// 🧺📱 갤럭시 바탕화면 장보기 위젯과 주고받기 (창업자 2026-12-30 「레시피 골라서 목록을 위젯으로 바로 보내는걸로!! 거기서 수정도 가능하게끔」)
//   · 껍데기(앱) → 웹 = 켤 때 주소에 붙는다: `?wshell=1&wops=[위젯에서 한 일]`  (android/widget/붙이기.py)
//   · 웹 → 껍데기 = `intent://list?d=…` — 유저가 «누른 순간»에만 열린다(크롬 규칙 · developer.chrome.com/docs/android/intents)
//   ⛔ 위젯이 없는 옛 앱·브라우저에서는 보내지 않는다 — 앱이 없으면 플레이스토어가 열려 버린다. 그래서 껍데기가 «있다»고 알린 때만.
//   💰 목록은 폰 안에서만 오간다 — 서버 0.
const 꾸러미 = 'io.github.peachfam0307_glitch.twa'
const 칸 = 'hankki:wshell'

let 받은일 = []
try {
  const p = new URLSearchParams(location.search)
  if (p.get('wshell') === '1' && /android/i.test(navigator.userAgent)) sessionStorage.setItem(칸, '1')
  const 온것 = JSON.parse(p.get('wops') || '[]')
  if (Array.isArray(온것)) 받은일 = 온것.filter((x) => x && typeof x.k === 'string' && typeof x.t === 'string').slice(0, 60)
} catch { /* 깨진 주소면 없던 것으로 — 위젯 쪽엔 그대로 남아 다음에 다시 온다 */ }

export const 위젯있나 = () => { try { return sessionStorage.getItem(칸) === '1' } catch { return false } }
export const 위젯에서한일 = () => 받은일

/** 보낼 주소. 순수 함수라 재현판이 잰다. */
export const 위젯주소 = (목록 = [], 받음 = [], 붙이기 = false) => {
  const d = JSON.stringify({ v: 1, items: 목록.slice(0, 100).map((i) => ({ i: String(i.id), n: String(i.name).slice(0, 40), ...(i.done ? { d: true } : {}) })), ack: 받음.slice(-60) })
  return `intent://list?${붙이기 ? 'pin=1&' : ''}d=${encodeURIComponent(d)}#Intent;scheme=hankki-widget;package=${꾸러미};end`
}

/** ⛔ 누른 손가락 «그 자리»에서만 부른다(기다렸다 부르면 크롬이 막는다). 보냈으면 true */
export function 위젯에보내기(목록, 받음, 붙이기 = false) {
  if (!위젯있나()) return false
  try { location.href = 위젯주소(목록, 받음, 붙이기); return true } catch { return false }
}
