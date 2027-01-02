// 🧺📱 갤럭시 바탕화면 메모지 위젯과 주고받기 (창업자 2026-12-30 「레시피 골라서 목록을 위젯으로 바로 보내는걸로!! 거기서 수정도 가능하게끔」)
//   · 껍데기(앱) → 웹 = ㉠켤 때 주소 `#wshell=1&n=<한 번 쓰는 번호>&go=<열 화면>&wops=[위젯에서 한 일]` ㉡앱이 켜져 있는 동안은 글문(postMessage)
//   · 웹 → 껍데기 = ㉠글문이 열려 있으면 바뀔 때마다 저절로 ㉡안 열렸으면 유저가 «누른 순간» `intent://list?d=…`
//     글문 = developer.chrome.com/docs/android/post-message-twa · 누른 순간에만 = developer.chrome.com/docs/android/intents (2026-12-30 열람)
//   ⛔ 위젯이 없는 옛 앱·브라우저에서는 보내지 않는다 — 앱이 없으면 플레이스토어가 열려 버린다. 껍데기가 «있다»고 알린 때만.
//   ⛔⛔ 꼭 «#» 뒤에 붙인다(2026-12-30 재현) — «?» 로 붙이면 ㉮인터넷이 없을 때 앱이 안 열리고(서비스워커가 다른 주소로 본다)
//      ㉯많이 적으면 주소가 길어 서버가 거절하고(414 · 8천 자쯤) ㉰적은 글이 서버로 나간다. # 뒤는 폰 밖으로 안 나간다.
//   💰 목록은 폰 안에서만 오간다 — 서버 0.
import { todayKST, daysAheadKST } from './today.js'
import { 창업자폰 } from './utils.js'
import { 위젯붙임셈 } from './stats.js'

const 꾸러미 = 'io.github.peachfam0307_glitch.twa'
const 칸 = 'hankki:wshell'
const 일고르기 = (x) => (Array.isArray(x) ? x : []).filter((o) => o && typeof o.k === 'string' && typeof o.t === 'string').slice(0, 200)

let 받은일 = [], 갈곳 = '', 일받기 = null, 옮기기 = null
// 주소 끝(#)에서 읽고 바로 지운다. 이미 읽은 번호면 지우기만 한다(뒤로가기로 처음 칸에 돌아와도 또 열리지 않게).
function 주소읽기() {
  if (typeof location === 'undefined' || !location.hash.startsWith('#wshell=1')) return false
  try {
    const p = new URLSearchParams(location.hash.slice(1)), 번호 = p.get('n') || ''
    history.replaceState(history.state || { hankki: 1 }, '', location.pathname + location.search)
    const 남 = /^https?:/.test(document.referrer) && !document.referrer.startsWith(location.origin)   // 다른 사이트의 링크로 들어온 것은 위젯이 아니다
    // 🔒 우리 앱(껍데기) 안에서만 받는다 — 안 그러면 아무나 링크 하나로 남의 장보기·가계부에 줄을 넣을 수 있다
    const 앱안 = document.referrer.startsWith('android-app://') || ['standalone', 'fullscreen'].some((m) => window.matchMedia(`(display-mode: ${m})`).matches)
    if (남 || !앱안 || !/android/i.test(navigator.userAgent) || (번호 && sessionStorage.getItem(칸 + ':n') === 번호)) return false
    sessionStorage.setItem(칸, '1'); sessionStorage.setItem(칸 + ':n', 번호); sessionStorage.setItem(칸 + ':w', p.get('w') || '')
    갈곳 = p.get('go') || ''
    받은일 = 일고르기(JSON.parse(p.get('wops') || '[]'))
    return true
  } catch { return false /* 깨진 주소면 없던 것으로 — 위젯 쪽엔 그대로 남아 다음에 다시 온다 */ }
}
주소읽기()
// 앱이 켜져 있는데 위젯을 또 누르면 «# 뒤만» 바뀌어 화면을 새로 안 부른다 → 그 자리에서 받는다.
//   ⛔ 이때도 popstate 가 온다 — 앱의 뒤로가기가 「뒤로 눌렀다」로 읽고 화면을 닫지 않게 여기서 먼저 가로챈다(이 파일이 App 보다 먼저 듣는다).
const 켜진채 = (e) => {
  if (!location.hash.startsWith('#wshell=1')) return
  if (e.type === 'popstate' && !e.state) e.stopImmediatePropagation()
  if (!주소읽기()) return
  if (받은일.length && 일받기) 일받기(받은일)
  if (갈곳 && 옮기기) 옮기기()
}
if (typeof window !== 'undefined') { window.addEventListener('popstate', 켜진채); window.addEventListener('hashchange', 켜진채) }
export const 위젯이옮기기 = (f) => { 옮기기 = f }

// 🍎 아이폰 = 주소도 글문도 아니고 앱 안 부품(ios-app/…/WidgetBridgePlugin.swift)으로 주고받는다. 부품이 «있는» 판에서만 켜진다.
export const 아이폰위젯 = () => { try { const c = window.Capacitor; return (c && c.isNativePlatform && c.isNativePlatform() && c.getPlatform() === 'ios' && c.Plugins && c.Plugins.HankkiWidget) || null } catch { return null } }
const 아이폰일 = (r) => { try { const 일 = 일고르기(JSON.parse((r && r.ops) || '[]')); if (일.length && 일받기) 일받기(일) } catch { /* 모르는 글은 버린다 */ } }
/** 앱이 켜질 때 한 번(App.jsx) — 위젯의 링크로 열린 것과, 위젯에서 체크한 것을 받는다 */
export function 아이폰위젯켜기() {
  const p = 아이폰위젯(); if (!p) return
  const 받기 = () => p.take().then((r) => { 위젯붙임셈(r?.n); 아이폰일(r) }).catch(() => {})
  받기()
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') 받기() })
  p.addListener('widgetOpen', (e) => { 갈곳 = String((e && e.go) || ''); if (갈곳 && 옮기기) 옮기기() })
}

export const 위젯있나 = () => { if (아이폰위젯()) return true; try { return sessionStorage.getItem(칸) === '1' } catch { return false } }
export const 위젯에서한일 = () => 받은일
/** 위젯에서 «그 화면»을 눌러 들어왔나 — 한 번만 준다. gather · shop · money · recipe:<번호> */
export const 위젯이연곳 = () => { const g = 갈곳; 갈곳 = ''; 고르기로 = g === 'gather'; return g }
let 고르기로 = false
/** 장보기 화면이 뜰 때 «요리 고르기»까지 펴야 하나 — 한 번만 */
export const 고르기펼까 = () => { const g = 고르기로 || 갈곳 === 'gather'; 고르기로 = false; return g }

const 날합 = (돈, 오늘) => {
  const 처음 = daysAheadKST(-62, new Date(오늘 + 'T12:00:00+09:00')), 합 = {}
  for (const e of 돈) if (String(e.d) >= 처음 && Number(e.won) > 0) 합[e.d] = (합[e.d] || 0) + Number(e.won)
  return 합
}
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
    // 날짜별 합계(두 달 남짓) — 위젯이 오늘 · 이번 주 · 이번 달을 여기서 더한다(26판부터). ms·ws = 앱에서 정한 달 시작일 · 주 시작 요일, bw·bm = 예산
    days: 날합(돈, 오늘), ms: Number(s.foodBudget?.start) || 1, ws: Number.isInteger(s.foodBudget?.wstart) ? s.foodBudget.wstart : 1, ...(s.foodBudget?.wl ? { wl: s.foodBudget.wl, wa: s.foodBudget.wa } : {}),   // 내가 정한 기간(40판부터)
     bw: s.foodBudget?.w || 0, bm: s.foodBudget?.m || 0, sa: s.foodBudget?.at || 0,
    ...(창업자폰() ? { me: 1 } : {}),   // 이 폰에서는 위젯의 쿠팡도 보통 주소로(utils.js 파트너스문과 같은 까닭)
    ack: (s.widgetAck || []).slice(-200),
  }
}
export const 위젯주소 = (s, 붙이기 = false, 다시 = false) =>
  `intent://list?${붙이기 ? 'pin=1&' : ''}${다시 ? 's=1&' : ''}d=${encodeURIComponent(JSON.stringify(위젯글(s)))}#Intent;scheme=hankki-widget;package=${꾸러미};end`

// ── 글문(앱이 켜져 있는 동안 저절로 주고받기)
let 문 = null, 마지막 = null
// ── 길이 끊겼나 (29판부터) — 폰은 뒤에서 쉬는 껍데기를 재운다. 그러면 글문에 넣은 글이 «말없이» 사라진다(창업자 2026-12-31 「부라타치즈없앻는데 그대로야」 → 껐다 켜면 됨).
//   글을 넣으면 껍데기가 「들었다(pong)」고 대답한다. 0.9초 안에 대답이 없으면 끊긴 것 → 다음에 화면을 누를 때 주소(intent)로 맞춘다.
//   ⛔ 「한 번이라도 대답한 껍데기에서만」 따지지 않는다 — 처음부터 말이 없는 길을 「보냈다」로 쳐서 영영 안 맞았다(2026-12-31). 대답 못 하는 28판까지는 시험판으로만 나갔다.
let 끊김 = false, 밀림 = false, 시계 = 0
// 살피기 = 누를 때 미리 물어본 것 — 끊긴 줄만 알아 두고 껍데기는 안 부른다. 대답이 느린 폰에서 누를 때마다 화면이 깜빡이던 것(2026-12-31 v15.41)
const 대답기다림 = (바꿈, 살피기) => { clearTimeout(시계); 시계 = setTimeout(() => { 끊김 = true; if (!살피기) 밀림 = true; if (바꿈) 곧넘기기() }, 900) }
// ── 문이 «아예» 없나 — 앱이 새 판으로 바뀌며 스스로 새로고침하면 문이 사라지고, 껍데기가 다시 못 여는 폰이 있다(크롬 150 · 창업자 2026-12-31 「갤은 위젯이랑 연동 안되는 것 같아」).
//   켜고 8초가 지나도 문이 없으면 끊긴 것과 같이 친다 → 누를 때 주소로 맞춘다. ⛔ 껍데기가 «알려 준» 갤럭시에서만(아이폰·브라우저에서 intent 를 부르면 안 된다)
const 켠때 = Date.now(); let 넘긴때 = 0, 곧 = 0
const 넘기기 = () => {
  if (!밀림 || !마지막 || document.visibilityState !== 'visible' || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) return
  밀림 = false; 넘긴때 = Date.now()
  try { location.href = 위젯주소(마지막, false, true); 보냈다(마지막) } catch { /* 다음 누름에 */ }
}
// 끊긴 채 앱에서 «바꾸면» 다음 누름을 기다리지 않는다 — 저장하고 바로 바탕화면으로 나가면 위젯이 옛것이었다(창업자 2026-12-31 「3번은 위젯->앱 앱->위젯 다 안돼」).
//   크롬은 누른 뒤 5초쯤까지 다른 앱을 부르게 해 준다(userActivation) → 그 안에 한 번. 여러 개를 이어 바꿔도 3초에 한 번만.
const 곧넘기기 = () => { clearTimeout(곧); 곧 = setTimeout(() => { if (navigator.userActivation?.isActive) 넘기기() }, Math.max(120, 3000 - (Date.now() - 넘긴때))) }
const 문없나 = () => { try { return !문 && Date.now() - 켠때 > 8000 && sessionStorage.getItem(칸) === '1' && sessionStorage.getItem(칸 + ':w') !== '0' } catch { return false } }
// 늦게라도 대답이 왔다 = 길은 살아 있다. 그 사이 바뀐 것이 있으면 이 길로 다시 보낸다
let 넣은글 = '', 들은때 = 0
const 늦은대답 = () => { 끊김 = false; 밀림 = false; if (문 && 마지막 && JSON.stringify(위젯글(마지막)) !== 넣은글) 저절로보내기(마지막) }
const 미룬일 = []   // 앱이 다 켜지기 전에 온 위젯의 일
if (typeof window !== 'undefined') {
  const 문열기 = (p) => {
    문 = p; 끊김 = false; 밀림 = false
    p.onmessage = (m) => { 들은때 = Date.now(); clearTimeout(시계); if (끊김 || 밀림) 늦은대답(); try { const o = JSON.parse(m.data); if (!o.ops) return; const 일 = 일고르기(o.ops); if (일받기) 일받기(일); else 미룬일.push(...일) } catch { /* 모르는 글은 버린다(껍데기의 첫 인사 포함) */ } }
    if (마지막) 저절로보내기(마지막)
  }
  // ⛔⛔ 크롬은 문을 건네는 첫 글을 «빈 글»로 보낸다(PostMessageHandler.java 227줄 `new MessagePayload("")` · 2026-12-31 열람).
  //    「hankki-widget」이라는 글이 와야 연다고 해 둬서 28판까지 한 번도 안 이어졌다(창업자 폰 「앱에서 지운건 위젯에서는 그대로」). 글이 아니라 «문이 있나»를 본다.
  window.addEventListener('message', (e) => {
    const p = e.ports && e.ports[0]
    if (!p || !위젯있나() || (e.source && e.source !== window)) return   // 다른 창이 보낸 것은 안 받는다
    문열기(p)
  })
  // 앱으로 돌아왔다 → 길이 살아 있나 물어본다
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible' || Date.now() - 넘긴때 < 3000) return /* 방금 주소로 맞추느라 나갔다 온 것 */; if (문없나()) { 밀림 = true; return } if (!문) return; try { 문.postMessage('{"ping":1}'); 대답기다림() } catch { /* 닫힌 문 */ } })
  // 끊겨 있으면 화면을 한 번 누를 때 맞춘다(크롬은 누른 순간에만 다른 앱을 부르게 해 준다). 글을 적는 중이거나 그 누름으로 화면을 떠났으면 다음 누름에
  //   600 = 방금 누름으로 «바뀐 것»(0.4초 뒤에 온다)이 먼저 실려 가게
  // 길이 살아 있나를 누를 때 «미리» 물어 둔다 — 저장한 뒤에야 끊긴 줄 알면 바탕화면으로 나가는 사람보다 늦다
  document.addEventListener('click', () => { if (밀림) setTimeout(넘기기, 600); else if (문 && !끊김 && Date.now() - 들은때 > 5000) { 들은때 = Date.now(); try { 문.postMessage('{"ping":1}'); 대답기다림(false, true) } catch { /* 닫힌 문 */ } } }, true)
  setTimeout(() => { if (문없나() && 마지막) 밀림 = true }, 8200)
  if (window.__hkPort && 위젯있나()) 문열기(window.__hkPort)   // 이 파일보다 먼저 온 문(index.html 이 받아 둔 것)
}
export const 위젯일듣기 = (f) => { 일받기 = f; if (미룬일.length) f(미룬일.splice(0)) }
/** 켜질 때의 모습(위젯에서 한 일을 받기 전) */
export const 위젯처음 = (s) => { 마지막 = 마지막 || s; if (문) 저절로보내기(s) }
// ── 메모가 앱과 «같은가» — 같으면 「보내기」 단추를 감춘다(창업자 2026-12-30 「이걸 눌러야 메모에 넣어지나 고민했었어」)
const 지문 = (s) => { const { items, costs, ms, ws, wl, wa, bw, bm } = 위젯글(s); let h = 0; for (const c of JSON.stringify([items, costs, ms, ws, bw, bm, ...(wl ? [wl, wa] : [])])) h = (h * 31 + c.codePointAt(0)) | 0; return String(h) }
const 보낸지문 = () => { try { return localStorage.getItem('hankki:wsent') } catch { return null } }
const 보냈다 = (s) => { try { localStorage.setItem('hankki:wsent', 지문(s)) } catch { /* 못 적으면 단추가 보일 뿐이다 */ } window.dispatchEvent(new Event('hankki:wsent')) }
/** 메모를 손으로 맞춰야 하나 — '붙이기'(바탕화면에 아직 없다) · '보내기'(앱과 다르다) · ''(할 것 없다) */
export function 위젯할일(s) {
  if (!위젯있나() || 아이폰위젯()) return ''   // 아이폰은 부품이 늘 저절로 맞춘다
  const 빔 = !(s.shoppingList || []).length
  if (위젯수() === '0') return 빔 ? '' : '붙이기'
  const 옛 = 보낸지문()
  return 옛 === 지문(s) || (!옛 && 빔) ? '' : '보내기'
}
/** 바탕화면에 붙인 메모 수 — 25판까지는 안 알려 줘서 '' */
export const 위젯수 = () => { try { return sessionStorage.getItem(칸 + ':w') || '' } catch { return '' } }

/** 바뀔 때마다 부른다 — 글문이 열려 있을 때만 나간다(없으면 조용히) */
export function 저절로보내기(s) {
  // 위젯에서 «한 일»을 받아 바뀐 것이면 메모에는 이미 그렇게 적혀 있다 — 다르다고 하지 않는다
  if (마지막 && s.widgetAck !== 마지막.widgetAck && 보낸지문() === 지문(마지막)) 보냈다(s)
  마지막 = s
  const 폰 = 아이폰위젯(); if (폰) { 폰.sync({ json: JSON.stringify(위젯글(s)) }).then(아이폰일).catch(() => {}); return true }
  if (!문) { if (문없나()) { 밀림 = true; 보냈다(s); 곧넘기기() } return false }
  // 끊긴 것 같아도 한 번 넣어 본다 — 살아났으면 대답이 와서(늦은대답) 앱을 안 부르고 끝난다
  if (끊김) { 밀림 = true; try { 문.postMessage(넣은글 = JSON.stringify(위젯글(s))) } catch { /* 닫힌 문 */ } 보냈다(s); 곧넘기기(); return false }
  try { 문.postMessage(넣은글 = JSON.stringify(위젯글(s))); 대답기다림(true); 보냈다(s); return true } catch { 문 = null; return false }
}
/** 담기 단추처럼 «누른 그 자리»에서 부른다(기다렸다 부르면 크롬이 막는다). 화면이 넘어가는 길로 보냈으면 true */
export function 위젯에보내기(s, 붙이기 = false) {
  if (!위젯있나()) return false
  if (아이폰위젯()) { 저절로보내기(s); return false }
  if (저절로보내기(s) && !붙이기) return false   // 글문으로 갔다 — 화면을 건드리지 않아도 된다
  밀림 = false; 넘긴때 = Date.now()
  try { location.href = 위젯주소(s, 붙이기, 끊김 || 문없나()); if (붙이기) sessionStorage.removeItem(칸 + ':w'); 보냈다(s); return true } catch { return false }
}
