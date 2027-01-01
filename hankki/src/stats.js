// 📊 앱 이용 통계 — «몇 명이 쓰나»를 우리가 볼 수 있게 하는 유일한 자
//
// 📮 창업자 2026-09-08 = *"콘솔만 업뎃기다리기는 좀.. 막막해 우리도 알수있는 방법이 필요한 듯"*
//    → *"다른앱들도 다 하는거면 우리도 하면돼"* → *"하자 그럼 바로"*
//
// ⛔⛔ **왜 필요했나 — 우리는 유저를 «못 보고» 있었다.**
//    🔢 실측 2026-09-08 = `grep -rn "gtag|analytics|logEvent" src/` → **0건.**
//       Firebase 설정에 `measurementId` 조차 없었다. **앱은 우리에게 아무것도 안 보냈다.**
//    → 비로그인으로 쓰는 사람은 «완전히» 안 보였고, Play 콘솔은 9/1 이후 데이터를 안 줬다.
//
// ⭐⭐ **이 파일이 지키는 규칙 넷**
//   ① 🔇 **통계가 죽어도 앱은 그대로 돈다.** 여기서 나는 모든 오류는 삼킨다.
//      (절대원칙 34 — 실패의 «모양»이 「앱이 멎는다」가 되면 안 된다)
//   ② 🐢 **첫 화면을 늦추지 않는다.** `requestIdleCallback` 으로 **첫 페인트 뒤에** 받는다.
//      🔢 firebase app＋analytics ≈ gzip 40~50KB — 지금 precache 4,740KB 의 1% 남짓이지만
//         «네트워크 왕복»이 첫 화면을 늦춘다. 그래서 무게가 아니라 «시점»을 옮겼다(절대원칙 32).
//   ③ 🔕 **유저가 끌 수 있다.** 방침(`public/privacy.html`)에 「설정 → 이용 통계 보내기」로
//      끌 수 있다고 «적었다». ⛔그러니 그 스위치가 «진짜로» 있어야 한다 — 없으면 방침이 거짓말이다.
//      ⭐ 끄면 **그 자리에서** 멎는다(앱 재시작 필요 없음) — `ga-disable-<id>` 를 켠다.
//   ④ 🙈 **레시피·일기·사진의 «내용»은 절대 안 보낸다.** 화면 이름과 숫자만 보낸다.
//      ⛔ 이벤트에 유저가 쓴 글자를 담지 말 것. 담는 순간 개인정보가 되고 방침이 어긋난다.
//
// ⚠️ 우리 앱은 **웹(TWA)** 이라 광고 ID 를 안 쓴다 — 브라우저 저장소의 임의 번호를 쓴다.
//    근거 = https://support.google.com/analytics/answer/9356035 (`advertising_id` 는 웹 미지원)

// 🔑 Firebase 콘솔 → 프로젝트 설정 → 일반 → 내 앱(웹) → SDK 설정 에서 받는 값.
//   ⛔ **비어 있으면 이 파일은 «아무 일도 안 한다»** — 조용히 통과한다(에러 안 냄).
//      그래야 아직 안 켠 상태로 배포돼도 앱이 멀쩡하다.
export const MEASUREMENT_ID = 'G-L20V2VE1CS'

// 📅 「오늘(KST)」은 «한 곳»에서만 만든다 — 절대원칙 27.
//   ⛔ 여기서 new Date() 로 날짜를 지어내지 말 것. 0~9시에 «어제»가 되는 사고가 그래서 났다.
import { todayKST } from './today.js'
import { 화면적기 } from './errorReport.js'

const 열쇠 = 'hankki:stats:off'

/** 🔕 유저가 껐나 — ⛔읽기가 터지면 «안 보낸다»(유저에게 유리한 쪽으로 실패한다).
 *   🔢 2026-09-02 에 창업자 폰에서 저장이 실제로 터졌다(절대원칙 32가 나온 사고). */
export function 통계꺼짐() {
  try { return localStorage.getItem(열쇠) === '1' } catch { return true }
}

/** 🔀 스위치 — 켜고 끈다. ⛔끄면 «그 자리에서» 멎어야 한다(다음에 켤 때 말고). */
export function 통계끄기설정(끌까) {
  try { 끌까 ? localStorage.setItem(열쇠, '1') : localStorage.removeItem(열쇠) } catch { /* 못 써도 넘어간다 */ }
  // ⭐ gtag 의 공식 «즉시 끄기» 스위치 — 이 창이 켜져 있으면 더 이상 안 보낸다.
  //   근거 = https://developers.google.com/analytics/devguides/collection/ga4/disable-analytics
  try { if (MEASUREMENT_ID) window[`ga-disable-${MEASUREMENT_ID}`] = !!끌까 } catch { /* noop */ }
}

// ⛔⛔ [2026-09-08 실측] 처음엔 `firebase/analytics` 를 썼는데 **배포가 죽었다**(run 2285).
//    🔢 로그 = `13/13 통과 · 자바스크립트 오류 = PAGEERROR Failed to fetch`
//    그 SDK 는 gtag 를 «자기가» 내려받고, 실패하면 오류를 **밖으로 던진다** → 내 try/catch 가 못 잡는다.
//    ⛔ 이건 시험판 탓이 아니다 — **인터넷이 나쁜 유저 폰에서 똑같이 난다.**
//    ⭐ 그래서 gtag 를 «내가» 넣는다 — 실패를 `onerror` 로 잡을 수 있고(조용히 넘어간다),
//       firebase/app(30KB)도 안 받는다. 콘솔에는 똑같이 쌓인다(같은 GA4 속성이다).
/** 🙋‍♀️ 이 기기가 «우리 것»인가 — 운영자 열쇠가 있으면 그렇다.
 *  ⛔ 못 읽으면 `false`(＝보통 유저) 로 본다. 유저를 «우리»로 잘못 빼면 숫자가 줄어드는데,
 *     그건 「모르는 사이에 유저가 사라지는」 실패라 더 나쁘다. 우리 것을 못 빼는 쪽이 낫다. */
//
// ⛔⛔ **[2026-09-10] 이 함수는 「유저 눈 스위치」를 «일부러» 안 본다.**
//   📮 창업자 = *"유저 눈 스위치 켜면 통계도 안 잡히게 되는거야?"* — 좋은 물음이고, 답은 «아니다»다.
//   ⭐⭐ 판정이 «둘»인 게 맞다 — 그리고 그 둘을 억지로 묶으면 안 된다:
//      · **화면에 뭘 보여줄까** → 유저 눈을 따른다 (창업자 폰이 유저처럼 보인다) · `tidy.js`·`nudges.js`
//      · **통계·서버에 뭐라 말할까** → ⛔유저 눈을 «안» 따른다. 늘 「우리 것」이다 · 여기·`ocr.js`
//   👉 까닭 = **화면은 속여도 되지만 데이터는 속이면 안 된다.**
//      묶었으면 창업자가 유저 눈으로 이리저리 눌러 볼 때마다 그게 «유저 행동»으로 GA4에 쌓였을 것이다.
//      🔢 지금 활성 사용자가 19명이다 — 하루만 그래도 숫자가 통째로 망가진다.
//      📌 우리가 2026-09-09 에 「내부 트래픽 필터」를 켠 까닭이 정확히 그것이다.
//   🔒 지키는 판 = `scripts/_repro-유저눈-0910.mjs` (「유저 눈 ON 이어도 internal 이 나간다」)
//   ⛔ 이름을 «우리기기인가» 로 둔다 — `nudges.js` 의 `운영자기기()`(유저 눈을 «따르는» 쪽)와 헷갈리지 않게.
//   ⛔ `tidy.js` 를 import 하지 «않는다» — 통계가 죽어도 앱은 돌아야 해서 이 파일은 홀로 선다(import 0줄).
function 우리기기인가() {
  try { return !!localStorage.getItem('hankki:founder') } catch { return false }
}

// ═══════════════════════════════════════════════════════════════════
// 🙋‍♀️🙋‍♀️ **우리 기기는 통계를 «아예 안 보낸다»** (창업자 확정 2026-09-16 · 설계 관문 통과 21:2x)
//
// 📮 창업자 = *"아이폰 유저가 늘었을때 내폰이랑 섞이면 진짜 어려워지거든?? 네가 설계를 잘 해야해.."*
//           *"내가 레시피, 레꾸자랑 장보기등등 (아이폰으로) 열어보는 것들이 애널리틱스에 표시가 되거나 아예 안잡혀야해"*
//
// ⛔ 그 전(09-09~)엔 「internal 딱지를 달아 보내고 GA4 필터가 거른다」였다. 두 군데에 기댄다 —
//    ①콘솔 필터가 「사용중」으로 계속 켜져 있어야 하고 ②반영이 24~36시간 걸린다. 조용히 새는 길이 둘이다.
// ⭐ 그래서 «안 보냄»을 기본으로 바꿨다. 기기 안에서 판정하고 끝 — 서버·필터·지연에 기대지 않는다.
//    아이폰 앱은 주소창이 없어 `?founder=` 길이 없다 → 설정 맨 아래 버전 글자 7번 탭 → 열쇠 칸(`ProfileScreen`).
//    ⭐ 정체는 «열쇠 하나»다 — AI 무제한·유저눈·통계가 전부 `hankki:founder` 에 걸린다. 새 정체를 만들지 않는다.
//
// 🔬 「점검용 보내기」 = 우리가 계측이 «도는지» 봐야 할 때만 켠다. internal 딱지를 달고 보내고 **30분 뒤 저절로 꺼진다**
//    (필터가 사용중이라 GA4 보고서·실시간엔 안 뜬다 → 우리 쪽 검증은 아래 「보낸 기록」 5건으로 한다).
// 📓 「보낸 기록」 = 우리 기기에서만 쌓는다(유저 폰엔 아무것도 안 남긴다).
//
// ⚠️ 첫 설치 → 열쇠 넣기 «사이»에 나간 몇 건은 유저로 남는다(GA4는 지난 것을 안 지운다).
//    → 시험 폰은 앱을 지우지 말고 «업데이트만» · 열쇠 넣은 날 = 그 기기의 표본 시작일(문서에 박는다).
// 🔒 지키는 판 = `scripts/_repro-내부기기-0916.mjs`
const 점검열쇠 = 'hankki:stats:probe'   // 값 = 「언제까지」(ms) — 지나면 꺼진 것
const 기록열쇠 = 'hankki:stats:log'
export const 점검시간 = 30 * 60 * 1000

/** 🙋‍♀️ 이 기기가 내부(우리) 기기인가 — 설정 화면이 「내부 기기」 글자를 그릴 때 본다. */
export function 내부기기인가() { return 우리기기인가() }

/** 🔑 설정 7번 탭에서 열쇠를 넣는다 — `App.jsx` 의 `?founder=` 와 «같은 자리»(hankki:founder)에 같은 값.
 *  빈 값이면 «해제»다(AI 무제한 통로도 같이 닫힌다 — 열쇠는 하나다). 저장 성공 여부를 돌려준다. */
export function 내부기기설정(열쇠값) {
  const v = String(열쇠값 || '').trim()
  try { if (v) localStorage.setItem('hankki:founder', v); else localStorage.removeItem('hankki:founder') } catch { return false }
  return true
}

/** 🔬 점검용 보내기 — 켜져 있으면(아직 시간이 안 지났으면) 우리 기기라도 internal 딱지를 달고 보낸다. 기본 = 꺼짐.
 *  「언제까지」를 돌려준다(꺼져 있으면 0). 시간이 지났으면 표식을 지운다. */
export function 점검보내기까지(지금 = Date.now()) {
  try {
    const 까지 = Number(localStorage.getItem(점검열쇠) || 0)
    if (!까지) return 0
    if (까지 <= 지금) { localStorage.removeItem(점검열쇠); return 0 }
    return 까지
  } catch { return 0 }
}
export function 점검보내기인가() { return 점검보내기까지() > 0 }
/** 켜면 지금부터 30분 · 끄면 바로. */
export function 점검보내기설정(켤까, 지금 = Date.now()) {
  try { if (켤까) localStorage.setItem(점검열쇠, String(지금 + 점검시간)); else localStorage.removeItem(점검열쇠) } catch { /* noop */ }
}

/** 🚦 지금 보내도 되나 — ①유저가 껐으면 ✗ ②우리 기기인데 점검이 아니면 ✗. 나머지 ✓.
 *  ⛔ 세 보내는 함수(직접보내기·보내기·행동보내기)와 통계시작이 «전부» 이 하나를 본다 — 잣대를 늘리지 않는다. */
export function 보낼까() {
  if (통계꺼짐()) return false
  if (우리기기인가() && !점검보내기인가()) return false
  return true
}

/** 📓 마지막으로 보낸 5건 — 점검 화면이 보여준다. 유저 폰엔 안 쌓인다(우리 기기에서만 적는다). */
export function 보낸기록() {
  try { const a = JSON.parse(localStorage.getItem(기록열쇠) || '[]'); return Array.isArray(a) ? a : [] } catch { return [] }
}
function 기록남기기(이름, 방식) {
  if (!우리기기인가()) return
  try {
    const a = 보낸기록()
    a.unshift({ t: Date.now(), 이름, 방식, 내부: true })
    localStorage.setItem(기록열쇠, JSON.stringify(a.slice(0, 5)))
  } catch { /* noop */ }
}

// 📍 앱으로 켰나(홈 화면에 깐 것 = Play 앱·설치형 웹) vs 브라우저 — 경로를 갈라 보낸다(2026-09-16).
//   📮 창업자 = 기능 추가·삭제를 «기기별로» 설계해야 하는데 갤럭시 앱과 웹이 둘 다 `/hankki/` 라 못 갈랐다.
//   ⭐ 콘솔 설정 없이 지금 쓰는 「페이지 경로」 한 칸으로 셋이 갈린다 — iOS 앱 `/hankki/ios` · 앱 `/hankki/app` · 웹 `/hankki/`.
//   ⛔ 판정 잣대는 브라우저가 주는 것만 쓴다(display-mode standalone · iOS 홈화면 · android-app:// 참조) — UA 문자열 분석은 안 한다.
export function 앱으로켰나() {
  try {
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true
    if (navigator.standalone === true) return true
    if (String(document.referrer || '').startsWith('android-app://')) return true
  } catch { /* noop */ }
  return false
}
/** 📍 보낼 주소의 경로 — 앱이면 `…/app`, 아니면 지금 경로 그대로. 순수 함수라 재현판이 잰다. */
export function 보낼경로({ 경로 = '/', 앱 = false } = {}) {
  if (!앱) return 경로
  return 경로.endsWith('/') ? `${경로}app` : `${경로}/app`
}
function 지금주소(이름, 꼬리 = '') {
  return `${location.origin}${보낼경로({ 경로: location.pathname, 앱: 앱으로켰나() })}${꼬리 ? `?m=${encodeURIComponent(꼬리)}` : ''}#${이름}`
}

let 붙였나 = false

// ═══════════════════════════════════════════════════════════════════
// 🍎🍎 **아이폰 껍데기 안에서는 gtag 를 «안 쓰고» GA4 수집 주소로 직접 보낸다** (2026-09-14)
//
// 🔢 왜 = 2026-09-14 14:02 실측(창업자 GA4 실시간 캡처 3장) — 딸 폰 22판으로 2분 돌아다녔는데
//    앱 화면이 **하나도 안 잡혔다**(잡힌 1명은 get.html 징검다리 사람). 코드는 조건 없이 통계시작() 을
//    부르니(main.jsx) 「안 켠 것」이 아니라 껍데기 안에서 막힌다.
//    후보 = ⓐ WKWebView 가 googletagmanager.com 스크립트를 못 받음 ⓑ `capacitor://localhost` 주소·쿠키를
//    GA4/WKWebView 가 버림. ⛔ 어느 쪽인지 «못 갈랐다»(샌드박스에서 google-analytics.com 이 막혀 실험 불가).
// ⭐ 그래서 «셋 다 안 기대는» 길 — 스크립트 없이, 쿠키 없이, https 주소로 우리가 직접 쏜다.
//    원문 = github.com/idarek/minimal-analytics-4 (g/collect v=2 · cid/_fv/sid/sct/_ss/_s/seg/_et/dl/dt/en · sendBeacon).
//    gtag.js 가 쓰는 바로 그 주소·그 칸이라 콘솔엔 «똑같이» 쌓인다(실시간·페이지 및 화면).
// 📌 페이지 경로를 `/hankki/ios` 로 보낸다 → 창업자가 「페이지 및 화면」에서 **페이지 경로**(표준 측정기준)로
//    아이폰 앱만 가른다. 맞춤 측정기준 등록 없이. (웹·안드로이드는 `/hankki/`)
// ⛔ 웹·안드로이드는 «한 줄도» 안 바뀐다 — 스위치는 Capacitor.isNativePlatform 하나(nativeAuth.js:19 와 같은 판정 ·
//    이 파일은 import 0 규칙이라 같은 식을 여기 적는다).
// ⛔ 검증 = 제출 «전» TestFlight 딸 폰 → 창업자 GA4 실시간에 `home` 이 뜨는 캡처. 그 캡처 없이는 제출하지 않는다.
export const IOS_PAGE = 'https://peachfam0307-glitch.github.io/hankki/ios'
const 직접칸 = { cid: 'hankki:stats:cid', sid: 'hankki:stats:sid', sct: 'hankki:stats:sct', last: 'hankki:stats:last', hits: 'hankki:stats:hits', prev: 'hankki:stats:prev' }
const 세션시간 = 30 * 60 * 1000   // GA4 기본값과 같다 — 웹 숫자와 같은 자로 견주려고

function 앱안() {
  try { const C = window.Capacitor; return !!(C && C.isNativePlatform && C.isNativePlatform()) } catch { return false }
}

/** 🧮 수집 주소를 «만들기만» 한다(안 보낸다) — 재현판이 이걸로 잰다.
 *  저장소를 못 읽으면 null(＝안 보낸다 · 매번 새 사람으로 세는 것보다 안 세는 게 낫다). */
export function 수집주소만들기(인자) { const r = 수집주소들(인자); return r ? r.본 : null }

// ⏱⏱ [2026-10-19 · 창업자 「상세 시간 고쳐줘」] 머문 시간은 «떠나는 화면»에 붙인다.
//   ⛔ 그 전엔 새 화면 기록(page_view)에 「지난 기록부터 지금까지」를 _et 로 실었다 → **앞 화면에서 보낸 시간이 «다음» 화면 줄로** 갔다.
//      🔢 실측 = 10/19 아이폰 하루치 — 상세를 열면 view:… 가 먼저·detail 이 바로 뒤에 찍혀 view: 52초 · detail 0초(레시피 목록에서 보낸 시간이 view: 로).
//   ✅ 이제 = ① 떠나는 화면 이름으로 user_engagement(_et = 머문 시간) ② 새 화면 page_view(_et = 1ms · 활성 사용자로 세게)
//      gtag.js 가 웹에서 하는 것과 같은 모양이다(화면을 떠날 때 user_engagement 에 그 화면의 시간을 싣는다).
//   ⛔ 웹·안드로이드는 안 바뀐다 — 이 길은 아이폰 껍데기(직접 모드)만 탄다.
export function 수집주소들({ 이름, 저장소, 지금 = Date.now(), tid = MEASUREMENT_ID, 내부 = false, 화면크기 = '', 언어 = '', 꼬리 = '' }) {
  let cid, sid, sct, last, hits, 앞화면
  try {
    cid = 저장소.getItem(직접칸.cid); sid = 저장소.getItem(직접칸.sid); sct = Number(저장소.getItem(직접칸.sct) || 0)
    last = Number(저장소.getItem(직접칸.last) || 0); hits = Number(저장소.getItem(직접칸.hits) || 0)
    앞화면 = 저장소.getItem(직접칸.prev) || ''
  } catch { return null }
  const 처음 = !cid
  if (처음) { cid = `${Math.floor(Math.random() * 1e9)}.${Math.floor(지금 / 1000)}`; sct = 0 }
  const 지난 = 지금 - last
  // ⛔ 음수·NaN(시계 거꾸로) 도 «새 세션»으로만 — 절대 던지지 않는다
  const 새세션 = !sid || !Number.isFinite(지난) || 지난 < 0 || 지난 > 세션시간
  if (새세션) { sid = String(Math.floor(지금 / 1000)); sct = sct + 1; hits = 0 }
  // ⏱ 같은 세션 안 · 앞 화면이 있고 · 앞 화면에 실제로 머문 시간이 있으면 → 그 화면 이름으로 머문 시간을 먼저 보낸다
  const 머문다 = !새세션 && !!앞화면 && 지난 > 0
  const 줄 = (en, 제목, 주소, et, 첫) => {
    hits += 1
    const p = new URLSearchParams()
    p.set('v', '2'); p.set('tid', tid); p.set('cid', cid)
    if (처음 && 첫) p.set('_fv', '1')
    p.set('sid', sid); p.set('sct', String(sct)); p.set('_s', String(hits))
    if (새세션 && 첫) p.set('_ss', '1')
    p.set('seg', '1')
    p.set('_et', String(et))
    p.set('en', en); p.set('dt', 제목); p.set('dl', 주소)
    if (화면크기) p.set('sr', 화면크기)
    if (언어) p.set('ul', 언어)
    if (내부) p.set('ep.traffic_type', 'internal')   // 콘솔 「내부 트래픽」 필터가 보는 그 이름
    return `https://www.google-analytics.com/g/collect?${p.toString()}`
  }
  const 머문 = 머문다 ? 줄('user_engagement', 앞화면, `${IOS_PAGE}#${앞화면}`, Math.min(지난, 세션시간), true) : null
  // ⭐ 참여 시간 — 없으면 활성 사용자로 안 센다. 새 세션 첫 신호 = 1초 · 그 밖엔 1ms(머문 시간은 위 줄이 이미 앞 화면에 실었다)
  const 본 = 줄('page_view', 이름, `${IOS_PAGE}${꼬리 ? `?m=${encodeURIComponent(꼬리)}` : ''}#${이름}`, 새세션 ? 1000 : 1, !머문)
  try {
    저장소.setItem(직접칸.cid, cid); 저장소.setItem(직접칸.sid, sid); 저장소.setItem(직접칸.sct, String(sct))
    저장소.setItem(직접칸.last, String(지금)); 저장소.setItem(직접칸.hits, String(hits)); 저장소.setItem(직접칸.prev, 이름)
  } catch { return null }
  return { 머문, 본 }
}

let 직접모드 = false
function 직접보내기(이름, 꼬리 = '') {
  try {
    if (!보낼까()) return
    const r = 수집주소들({
      이름, 저장소: localStorage, 내부: 우리기기인가(),
      화면크기: (screen && screen.width) ? `${screen.width}x${screen.height}` : '',
      언어: (navigator.language || '').toLowerCase(), 꼬리,
    })
    if (!r) return
    // ⏱ 앞 화면 머문 시간(있으면) → 새 화면 순서로. 차례가 바뀌면 GA 가 시간을 엉뚱한 화면에 붙인다.
    for (const url of [r.머문, r.본].filter(Boolean)) {
      let 갔나 = false
      try { if (navigator.sendBeacon) 갔나 = navigator.sendBeacon(url) } catch { 갔나 = false }
      if (!갔나) fetch(url, { method: 'POST', mode: 'no-cors', keepalive: true }).catch(() => {})
    }
    기록남기기(이름, '직접')
  } catch { /* ⛔ 통계가 죽어도 앱은 그대로 돈다 */ }
}

/** 🚀 앱이 뜬 «뒤에» 부른다. 두 번 불러도 한 번만 붙는다. */
export function 통계시작() {
  if (붙였나 || !MEASUREMENT_ID) return
  붙였나 = true
  // 🔕 꺼져 있으면 «받지도» 않는다 — 끈 사람에게 40KB 를 내려받게 하지 않는다.
  if (통계꺼짐()) { 통계끄기설정(true); return }
  // 🙋‍♀️ 우리 기기(점검 아님)도 «받지도 보내지도» 않는다 — 켜려면 설정에서 점검(30분)을 켜고 앱을 다시 연다.
  if (!보낼까()) return
  // 🍎 아이폰 껍데기 = 직접 모드. gtag 를 안 받는다. 담아둔 줄(첫 화면·소개·로그인 화면…)은 여기서 보내고 「다시 왔나」도 여기서.
  if (앱안()) {
    직접모드 = true
    // ⏳ [2026-09-21] 한 칸 → 줄. 담아둔 것을 «전부» 직접 보낸다(전엔 마지막 하나만 나갔다).
    if (대기줄.length) { const 것들 = 대기줄; 대기줄 = []; for (const 것 of 것들) 직접보내기(것) }
    다시왔나()
    return
  }

  const 나중에 = window.requestIdleCallback || ((f) => setTimeout(f, 2000))
  나중에(() => {
    try {
      window.dataLayer = window.dataLayer || []
      // eslint-disable-next-line prefer-rest-params
      function gtag() { window.dataLayer.push(arguments) }
      window.gtag = gtag
      gtag('js', new Date())
      // 🙈 `send_page_view` 는 그대로 둔다 — 화면 이름만 간다(유저가 쓴 글자는 안 담긴다).
      // ⛔ `send_page_view: false` — gtag 가 «스스로» 한 번 보내면 그건 주소가 전부 같은 「/」 라
      //    화면이 통째로 한 덩어리로 뭉친다. 화면 기록은 우리가 «이름을 실어» 보낸다(아래 `보내기`).
      gtag('config', MEASUREMENT_ID, {
        anonymize_ip: true,
        send_page_view: false,
        // 🙋‍♀️🙋‍♀️ **우리 기기는 「내부」로 표시해 보낸다** (창업자 확정 2026-09-09)
        //   📮 창업자 = *"내가여러번들어가면 여러명처럼 보이는건가?"* → *"좋아"*(＝나를 빼고 보자)
        //
        //   ⛔⛔ **구글이 안내하는 IP 방식은 우리한테 «안 먹는다»** —
        //      창업자 폰은 모바일 데이터(KT)라 IP 가 계속 바뀌고, 집 와이파이도 대개 유동 IP 다.
        //      며칠 뒤엔 딴 IP 가 되어 조용히 안 걸러진다. **조용히 실패하는 장치는 없는 장치다.**
        //
        //   ⭐ **그래서 「그 기기가 누구인가」로 가른다 — 새로 만들지 않았다.**
        //      운영자 열쇠 `hankki:founder` 가 «이미» 있다(`ocr.js:75` · `nudges.js:226`).
        //      창업자 폰은 `?founder=<열쇠>` 로 한 번 열어 둔 상태라 AI 무제한이 그걸로 돈다.
        //      IP 와 무관하게 확실하고, 기기를 옮겨도 열쇠만 넣으면 따라온다.
        //
        //   📌 `traffic_type: 'internal'` 은 GA4 가 정한 «그 이름»이다 — ⛔바꾸지 말 것.
        //      콘솔의 「내부 트래픽 제외」 필터가 이 값을 보고 거른다(필터를 켜야 실제로 빠진다).
        //   ⚠️ 이미 쌓인 것은 안 지워진다 — 필터는 «앞으로» 것만 거른다(창업자에게 알렸다).
        ...(우리기기인가() ? { traffic_type: 'internal' } : {}),
      })
      const s = document.createElement('script')
      s.async = true
      s.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`
      // ⭐⭐ 이 한 줄이 배포를 살린다 — 못 받아와도 «조용히» 끝난다(오류를 밖으로 안 던진다).
      s.onerror = () => {}
      document.head.appendChild(s)
      // ⭐ 첫 화면은 «gtag 가 붙기 전»에 그려진다 — 그때 못 보낸 것을 여기서 보낸다.
      //   ⛔ 이 줄이 없으면 앱을 열자마자 보는 화면(대개 home)이 통째로 안 잡힌다.
      // ⏳ [2026-09-21] 한 칸 → 줄. 앱을 켜자마자 담긴 것(첫 화면·소개·로그인 화면·그 사이 행동)을 «전부» 내보낸다.
      줄비우기()
      // 🔁 [2026-09-12] 「다시 왔나」는 «여기서» 부른다 — gtag 가 붙은 뒤라야 한다.
      //   ⛔⛔ main.jsx 에서 통계시작() 바로 뒤에 부르면 «안 된다** — 이 블록 전체가
      //      requestIdleCallback 으로 미뤄져 있어서, 그때는 window.gtag 가 아직 없다.
      //      (2026-09-21 까지는) 행동보내기() 가 gtag 없으면 «버렸다» → 영영 안 나갔다.
      //      📌 만들면서 실제로 그렇게 짰다가 되돌렸다.
      //      ⏳ [2026-09-21] 이제는 줄에 담기니 여기서 불러도 잡힌다 — 다만 «gtag 가 붙은 뒤»라는 자리는 그대로 지킨다.
      다시왔나()
    } catch { /* ⛔ 통계가 죽어도 앱은 그대로 돈다 */ }
  })
}

// ═══════════════════════════════════════════════════════════════════
// 🖼🖼 **화면 기록** — 「뭘 많이 썼나」를 재는 자리 (2026-09-08)
//
// 📮 창업자 = *"내일부터는 우리앱에서 뭘 많이 썼는지도 다 볼수있어?"*
//            *"이걸 지금부터 재야 향후 기능추가나 업뎃할때 이용하지"*
//
// ⛔⛔ **왜 「저절로」는 안 되나** — 우리 앱은 화면을 바꿔도 **주소가 안 바뀐다**.
//    GA4 는 주소로 화면을 가르는데 우리는 전부 같은 주소라 「한끼를 열었다」로만 뭉친다.
//    그래서 화면 이름을 «우리가» 하나씩 보낸다.
//
// 🔒🔒 **나가는 건 아래 목록에 «있는 이름 하나»뿐이다.**
//    ⛔ 레시피 제목·일기 글·사진·검색어는 절대 안 나간다.
//    ⛔ 목록에 없는 이름이 오면 **안 보낸다**(`기타` 로도 안 바꾼다 — 없는 걸 지어내지 않는다).
//    이 자물쇠가 있어야 나중에 화면이 늘어도 «모르는 사이에» 새 값이 새 나가지 않는다.
const 보내도되는화면 = new Set([
  // 아래 일곱 = 탭 (src/App.jsx 의 TABS)
  'home', 'search', 'myrecipes', 'log', 'shop', 'brag', 'profile',
  // 아래 여덟 = 위로 쌓이는 화면 (src/App.jsx 의 case 목록)
  'import', 'detail', 'editor', 'inbox', 'favorites', 'cooked', 'cook', 'diary',
])

let 지난화면 = null

/**
 * 🖼 지금 보는 화면을 한 번 적는다.
 * ⛔ 같은 화면이 이어지면 «안» 보낸다 — 화면 안에서 내용만 바뀌는 것(일기 넘겨보기)까지 세면 숫자가 부푼다.
 * ⛔ 통계를 끈 사람에게는 아무 일도 안 일어난다.
 */
export function 화면봄(이름) {
  화면적기(이름)   // ⚠️ 오류 꾸러미의 「보던 화면」 — 통계 자물쇠와 무관하게 «폰 메모리에만» 적는다(보내는 건 errorReport 가 정한다)
  if (!MEASUREMENT_ID) return
  if (!보내도되는화면.has(이름)) return   // 🔒 자물쇠
  if (이름 === 지난화면) return
  지난화면 = 이름
  보내기(이름)
}

// ═══════════════════════════════════════════════════════════════════
// 🎨🎨 **꾸미기를 재는 자리** (2026-09-10)
//
// 📮 창업자 = *"꾸미기를 해본사람있어?"* → 확인해 보니 **잴 눈이 아예 없었다.**
//    꾸미기는 «화면»이 아니라 상세·일기 «안»에서 열리는 서랍이라 화면 기록에 안 잡혔다.
//    그래서 `detail 36` 안에 꾸민 사람이 섞여 있어도 **가려낼 수가 없었다.**
//
// ⭐⭐ **둘을 «따로» 센다** (창업자 = *"둘다"*)
//    · `decor`       = 서랍을 **열었다**   → 「관심은 있었나」
//    · `decor_saved` = 실제로 **붙여 저장했다** → 「진짜 꾸몄나」 ＝ 우리가 알고 싶은 것
//    ⭐ 둘을 나눠야 **「열었는데 안 붙인 비율」**이 나온다 — 서랍이 어려운 건지 스티커가 안 끌리는 건지 갈린다.
//
// 🔒 **나가는 건 이 두 이름뿐이다.** ⛔무엇을 붙였는지·어느 레시피인지는 **안 보낸다**(개인정보 규칙 그대로).
// 📌 `page_view` 로 보내는 까닭은 화면 기록과 같다 — 표준 보고서(「페이지 및 화면」)에 «그냥» 뜬다.
//    ⛔ 맞춤 이벤트로 가면 콘솔에서 맞춤 측정기준을 따로 등록해야 보인다(창업자가 또 콘솔을 만져야 한다).
// ⚠️ 그 대신 **조회수에 같이 섞인다** — 「페이지 및 화면」의 조회수는 화면＋꾸미기 합이다. 알고 볼 것.
// ⛔⛔ [2026-09-12 고침] 이 둘만 «보내기()» 를 썼다 — 아래 행동보내기 주석의 규칙을 스스로 어겼다.
//    (2026-09-21 까지) 보내기() 는 gtag 가 아직 없으면 «못보낸화면» 한 칸에 담아뒀는데, 꾸미기가 그 칸을 덮으면
//    앱을 켜자마자의 «첫 화면 기록(대개 home)»이 통째로 사라진다. 칸이 하나뿐이다.
//    ✅ 행동은 행동답게 — 못 보내면 버린다.
export function 꾸미기열림() { 지난화면 = null; 행동보내기('decor') }
export function 꾸미기저장() { 지난화면 = null; 행동보내기('decor_saved') }

// ═══════════════════════════════════════════════════════════════════
// 🪜🪜 [2026-09-10] 가져오기 퍼널의 «빠진 두 걸음»
//
// 🔢 왜 = 2026-09-10 GA4 캡처 = **import 조회 19 → editor 조회 6**.
//    그 사이가 통째로 안 보였다 — 「갈래를 눌렀나」도 「저장했나」도 우리가 «안 보내고» 있었다.
//    ⛔ 그래서 「SNS 캡처 갈래가 문제다」를 **내 짐작으로** 말할 수밖에 없었다. 그걸 끝낸다.
//
// ⭐ 갈래를 «넷으로 나눠» 보낸다 — 한 이름으로 뭉치면 editor 도착이 어느 갈래 때문인지 안 갈린다
//    (「직접 입력」은 곧장 editor 로 가고, 「SNS 캡처」는 앱 밖으로 나갔다 온다. 섞이면 못 읽는다).
//
// 🔒 나가는 건 **이 이름들뿐이다** — 무엇을 담았는지·어느 레시피인지는 ⛔안 보낸다(개인정보 규칙 그대로).
// 📌 `page_view` 로 보내는 까닭은 화면·꾸미기와 같다 — 표준 보고서에 «그냥» 뜬다(창업자가 콘솔을 또 안 만져도 된다).
// ⚠️ 그 대신 「페이지 및 화면」 조회수에 섞인다 → **이름에 `import_`·`recipe_` 접두어**를 붙여 눈으로 갈리게 했다.
export function 갈래고름(갈래) {
  // ⛔ 모르는 값이 오면 «안» 보낸다 — 이름이 새면 표가 지저분해지고 퍼널 조건도 어긋난다.
  if (!['share', 'gallery', 'photo', 'write'].includes(갈래)) return
  지난화면 = null
  행동보내기(`import_${갈래}`)
}
// ⭐ 저장은 «새로 만든 것»만 센다 — 이미 있는 편을 고쳐 저장한 것까지 세면
//    퍼널의 마지막 칸이 부풀어 «새는 자리»를 가린다.
export function 레시피저장() { 지난화면 = null; 행동보내기('recipe_saved') }

// ── 📖📖 「가져오기가 어디서 끊기나」 (2026-09-12)
//
// ⛔⛔ 2026-09-12 실측에서 **깜깜한 구간**이 드러났다 —
//    갈래를 «고른» 사람 10명 → 실제로 «저장한» 사람 1명. 그 사이 아홉이 어디서 나갔는지 몰랐다.
//    📮 창업자 = *"이거말고 또 재야하는거 있으면 지금만들어"*
//
// ⭐ 세 걸음을 더 놓아 사이를 채운다:
//    갈래고름 → **읽었다/못읽었다** → **편집 화면에 닿았다** → 저장했다
//
// ⛔ 나가는 건 «이름뿐»이다 — 무엇을 읽었는지, 어느 레시피인지 한 자도 안 보낸다.
/** 📖 글자를 읽어냈다 (한 장이라도 글자가 나왔다) */
export function 읽어냄() { 지난화면 = null; 행동보내기('import_read_ok') }
/** 🈳 못 읽었다 — 빈손이거나 실패. ⛔「왜」는 안 보낸다(까닭에 유저 글자가 섞일 수 있다). */
export function 못읽음() { 지난화면 = null; 행동보내기('import_read_fail') }
// ⛔ 「import_editor」 는 «일부러 안 만들었다** — 읽기가 끝나면 곧바로 편집 화면이라
//    import_read_ok 와 «같은 순간»이 된다. 같은 것을 두 이름으로 세면 숫자가 부풀고 헷갈린다.

// ── 🍳📔 「돌아올 이유를 만든 사람」 (2026-09-12)
//   ⭐ 오늘 같이 심은 return_d1 과 «짝»이다 — 「무엇을 한 사람이 다시 오나」를 보려고.
/** 🍳 요리모드를 «끝냈다». ⛔「시작」은 화면 기록(cook)이 이미 잡는다 — 여기는 끝낸 것만 센다. */
export function 요리끝냄() { 지난화면 = null; 행동보내기('cook_done') }
/** 📔 새 일기가 생겼다. ⚠️종이만 골라도 생긴다(DiaryScreen 의 save 가 그렇다) — 「글을 썼다」가 아니다. */
export function 일기생김() { 지난화면 = null; 행동보내기('diary_new') }

// ═══════════════════════════════════════════════════════════════════
// 🕳🕳 [2026-09-14] «열쇠는 주면서 숫자는 안 세던» 세 자리를 메운다
//
// 📮 창업자 2026-09-10 = *"다 심어야해. 우리가 알아야하니까 «레꾸자랑부터».. 다 카운트되게"*
// ⛔⛔ 그 지시를 다섯 문서에 «적어만» 두고 나흘이 지나도록 코드에 한 줄도 안 넣었다.
//    2026-09-14 에 창업자가 물어서야 드러났다. 📮 = *"저거 다 안재고 있었어????????"*
//
// ⭐ 구멍의 «뿌리» = `ocr.js:240` 의 EARN — 앱이 이미 「값지다」고 정해 열쇠를 주는 다섯 행동이다.
//    열쇠는 주는데 계측이 없으면 그 자리는 영영 안 보인다. 그래서 EARN 다섯을 기준으로 맞췄다:
//      자랑 ⛔없음 → 아래 심음 · 레꾸 ✅decor_saved · 일기 ✅diary_new
//      요리 ⛔없음 → 아래 심음 · 냉장고 ⛔없음 → 아래 심음
//    🔒 이 규칙을 `scripts/계측-구멍검사.mjs` 가 CI 에서 지킨다 — 문서는 잊혀도 CI 는 안 잊는다.
//
// ⛔⛔ 붙일 때 규칙 = **`열쇠받기()` «바깥»에 붙인다.**
//    열쇠는 「평생 처음 한 번」만 주는데 **통계는 «매번» 세야 한다.**
//    (2026-09-10 문서가 이미 경고한 함정이다 — 안에 넣으면 두 번째부터 영영 안 세진다.)

/** 🎴 레꾸자랑을 «진짜로» 보냈다. ⛔취소·저장 폴백은 안 센다 — `res.shared === true` 일 때만. */
//   📊 [2026-09-24] 창업자 = *"내가꾸민거 몇건 랜덤 몇건각각 알게되면 더 좋지"* → 갈래를 이름으로 가른다.
//      brag_shared = 내가 꾸민 표지 · brag_shared_random = 랜덤 뽑기 카드 · 둘을 더하면 «밖으로 나간 건수».
//      ⛔ [2026-12-28] 레시피가 카드 아래에 붙어 한 장으로 간다 — 공유 한 번 = 한 건.
export function 자랑보냄(종류 = '표지') { 지난화면 = null; 행동보내기(종류 === '랜덤' ? 'brag_shared_random' : 'brag_shared') }

/** 🍳 요리모드를 «시작»했다. ⚠️화면 기록(`cook`)과 짝이지만 뜻이 다르다 — 이건 첫 걸음을 뗀 순간이다. */
export function 요리시작() { 지난화면 = null; 행동보내기('cook_started') }

/** 🧊 냉장고에 재료를 «넣었다». ⛔무엇을 넣었는지는 한 자도 안 보낸다. */
export function 냉장고담음() { 지난화면 = null; 행동보내기('pantry_added') }

// ── ⏱⏱ [2026-09-14] 「진짜로 요리했나」 — 5분 넘게 켜 뒀나
//
// 📮 창업자 = *"레시피상세 51초면 요리를 안했다는건데"* · *"초단위면 앱을 안쓰고 휙휙보고 나간다는거 아닐까"*
// ⛔ 지금 `cook_done` 은 「**만들었어요를 «누른»** 사람」이라 실제보다 적을 수밖에 없다.
//    5분 켜둠은 **안 눌러도 잡힌다.**
//
// ⛔⛔ 문이 «두 곳»이다 — 요리모드 ＋ 레시피 상세.
//    📮 창업자 = *"요리모드도 그렇지만 «레시피상세에서» 5분넘게 켜두는 것도 보고 만드는 거야"*
//    📌 `cook_done` 때 정확히 같은 구멍을 밟았다(v13.22 에서 메웠다). 세 번째로 밟지 않는다.
//
// ⛔⛔⛔ 이 이름을 「요리한 사람」으로 읽으면 안 된다 — **「5분 넘게 켜 둔 사람」**이다.
//    레시피를 꼼꼼히 읽기만 한 사람도 섞인다. 그래서 `cook_done` 과 «다른 이름»으로 둔다.
//
// 🔎 잰 근거 = GA4 참여 시간은 «화면이 앞에 있을 때»만 쌓인다(상호작용은 필요 없다).
//    https://www.analyticsmania.com/post/user_engagement-event-in-google-analytics-4/ (열람 2026-09-14)
//    ⭐ 그래서 우리 타이머도 «앞에 있을 때»만 재야 잣대가 같아진다 → `오래켜둠시작()` 이 그렇게 짜였다.
/** ⏱ 그 화면을 5분 넘게 «앞에 두고» 있었다. `자리` = 'detail' | 'cook' */
export function 오래켜둠(자리) {
  if (!['detail', 'cook'].includes(자리)) return   // ⛔ 모르는 값은 안 보낸다
  지난화면 = null
  행동보내기(`cook_long_${자리}`)
}


/** 🔍 검색했는데 «결과가 0» 이었다. ⛔⛔ 검색어는 절대 안 보낸다 — 「0건이었다」는 사실뿐이다. */
export function 검색빈손() { 지난화면 = null; 행동보내기('search_empty') }

// ── 🎨🎨 [2026-09-14] 「꾸민 게 «쌓여» 있나」 — 창업자 = *"레꾸가 우리앱 아이덴티티니까"*
//
// ⛔ `decor_saved` 는 「오늘 저장을 «누른» 횟수」다. 앱을 지우면 같이 사라지고,
//    한 편을 두 번 고치면 2번 세진다 → **「꾸민 레시피가 몇 개 쌓였나」를 못 본다.**
// ⭐ 그래서 앱을 열 때 «가지고 있는 개수»를 «구간»으로 한 번 보낸다.
// 🔒 ⛔레시피 이름도, 무엇을 붙였는지도 한 자도 안 보낸다. 개수를 구간으로만.
// ⛔ 0개면 아예 안 보낸다 — 대부분이 0이라 표가 그걸로 덮인다.
/** 🎨 꾸민 표지를 «가진» 레시피가 몇 개인가 (구간) */
export function 꾸민게쌓였나(개수) {
  const n = Number(개수) || 0
  if (n <= 0) return
  지난화면 = null
  행동보내기(n === 1 ? 'decor_have_1' : n <= 4 ? 'decor_have_2_4' : 'decor_have_5plus')
}

// ── 🔑🔑 「로그인 몇 명 · 무엇으로」 (2026-09-14)
//   📮 창업자 = *"출시되면 로그인부터 유저들 로그인 몇명했는지 볼수있는 판이있어야해"*
//   🔢 지금까지 GA4 엔 로그인 이벤트가 «없었다» — 누적 계정 수는 Firebase 콘솔에서만 보였다.
//   ⭐ 이름 넷으로 고정 = login_google · login_apple · signup_google · signup_apple
//      «signup» = 계정이 «막» 생긴 로그인(creationTime ≈ lastSignInTime · 60초 안). 계정 삭제 뒤 재가입도 signup 이 맞다.
//   ⛔ 부르는 자리는 cloud.js 로그인() «성공 반환 직전» 한 곳뿐 — 지켜보기(onAuthStateChanged) 콜백에서 부르면
//      앱을 켤 때마다 로그인으로 세어 부푼다. ⛔ 이메일·이름·번호는 한 자도 안 보낸다(이름 넷뿐).
// ═══════════════════════════════════════════════════════════════════
// 🚪🚪 **관문 — 「새 사람이 지나는 길」과 「기능을 살릴지 없앨지」를 재는 자리** (2026-09-21)
//
// 📮 창업자 = *"구멍없이 경로를 다 잴수있냐는 거야."* · *"레꾸 하는 사람들 레시피 상세만 보는 사람 요리모드 켜는거 등등"*
//    *"주부의 장바구니도 몇명이 눌러봤는지 사러가기 눌러본 사람은 몇명인지"* · *"진짜 디테일하게 알아야 우리가 기능을 살릴지 없앨지 판단할거자나"*
//
// ⛔⛔ **왜 지금까지 못 쟀나** — 소개·로그인·알림·리뷰·팩은 «덮개 층»이라 `stack` 을 안 타서
//    `App.jsx` 의 화면 기록(`화면봄`)이 영영 못 잡았다. 게다가 앱 켜자마자 나는 행동은 gtag 가 붙기 전이라 «버려졌다»(위 대기줄 주석).
//    🔢 2026-09-21 08:0x 실측 = 받기 8 → 스토어 6 → 깔고 켬 2 → 로그인 **0** — 그 2명이 «로그인 화면을 봤는지»조차 몰랐다.
//
// 🔒 **이름은 고정 17개 · 값을 이름에 섞지 않는다** (GA4 이벤트 이름 상한 500 · 40자 · `docs/계측-경로설계-2026-09-21.md` §5)
// ⛔ 폰 갈래(`_ios`)를 이름에 붙이지 않는다 — 이미 페이지 경로(`/hankki/ios` · `/hankki/app`)로 갈린다.
// 📌 전부 `행동보내기` 한 통로 → 갤럭시(gtag)·아이폰(직접 전송) 둘 다 자동으로 붙는다.
const 관문 = (이름) => () => { 지난화면 = null; 행동보내기(이름) }
/** 소개(온보딩) */
export const 소개봄 = 관문('onboard_seen')
export const 소개건너뜀 = 관문('onboard_skip')
export const 소개끝냄 = 관문('onboard_done')
// 📖📖 **소개 «몇 번째 장»까지 갔나** (창업자 2026-09-23 = "온보딩 계측 심어줘")
//   ⛔⛔ 그 전엔 seen·skip·done 셋뿐이라 **「어디서 나가는지」가 0** 이었다.
//      🔢 2026-09-22 실측 = 소개를 본 23명 중 끝낸 사람 9명 · 건너뛴 사람 4명 → **10명이 어디로 갔는지 몰랐다.**
//   🔒 **이름은 «고정 10개»다** — 장이 10장이기 때문이다(Onboarding.jsx 의 SLIDES). §5 가 막는 건
//      product_view_12345 처럼 «끝없이 느는» 값이지, 정해진 개수는 decor_have_1/2_4/5plus 와 같은 꼴이다.
//   ⛔ 장수를 늘리면 여기도 «같이» 늘려야 한다 — 안 늘리면 새 장이 조용히 안 세어진다.
//      🛡 그래서 scripts/_repro-소개장계측-0923.mjs 가 「SLIDES 수 == 이 표 수」를 본다(어긋나면 스모크가 죽는다).
//   ⭐ 「처음 도달한 장」만 한 번 보낸다 — 뒤로 갔다 오면 두 번 세져서 깔때기가 거짓이 된다(부르는 쪽이 막는다).
export const 소개장수 = 10
const 소개장표 = Array.from({ length: 소개장수 }, (_, k) => 관문(`onboard_step_${k + 1}`))
/** n = 1..10 (⛔0 부터가 아니다 — 창업자가 읽는 숫자와 같아야 한다) */
export const 소개장도달 = (n) => { const f = 소개장표[n - 1]; if (f) f() }
/** 로그인 첫 화면(CloudGate) — gate_seen 대비 login·signup 이 «보고 안 한 사람»이고, gate_fail 이 «못 한 사람»이다 */
export const 로그인화면봄 = 관문('gate_seen')
export const 로그인탈출 = 관문('gate_escape')

// 🔐🔐 **«왜» 못 들어갔나 — 넷으로 가른다** (2026-09-22 · 창업자 「본인 계정 비번 까먹어서 못들어온거 아냐?」)
//
// ⛔⛔ 그 전엔 `gate_fail` 하나뿐이라 **「그냥 닫은 사람」과 「진짜 막힌 사람」을 못 갈랐다.**
//    🔢 2026-09-22 실측 = gate_fail **14번**(사람 4명) — 그런데 그게 문제인지 아닌지를 말할 수가 없었다.
//    📮 창업자 물음이 맞았다 — 폰에 구글 계정이 «안 들어가 있으면» 비번을 쳐야 하고, 거기서 막히면 못 온다.
//       그 경우도 우리 쪽엔 「창이 닫혔다」로만 와서 마음 바꾼 사람과 똑같이 보였다.
//
// 🔒 **정해진 넷뿐이다** — 이름 수가 안 터진다(§5 가 막는 건 `product_view_12345` 처럼 «끝없이 느는» 값이다).
//    `import_share/gallery/photo/write` · `decor_have_1/2_4/5plus` 와 «같은 꼴»이다.
// ⭐ `gate_fail` 은 «그대로 둔다» — 지난 날과 견줄 총계가 끊기면 안 된다(이름은 한 번 정하면 못 바꾼다 · §5).
//    그래서 한 번 실패하면 «총계 하나 ＋ 갈래 하나» 가 나간다. 이름 4개만 는다(44 → 48 · 상한 500).
// 🙈 우리가 여전히 «모르는» 것 = 구글·애플은 「비번이 틀렸다」를 우리에게 안 알려준다.
//    그건 저쪽 창 안에서 끝나고, 우리 손엔 닫힌 것만 남는다. 그래서 «other» 는 「그 밖」이지 「비번 탓」이 아니다.
const 로그인실패갈래 = { closed: 1, blocked: 1, net: 1, other: 1 }   // 🔒 이 넷 말고는 안 보낸다
/** 🔐 로그인이 안 됐다 — 오류를 주면 갈래까지 같이 보낸다 · 이름엔 코드만 · 오류 글 앞뒤 80자는 gate_fail «주소 꼬리»로만(2026-10-13 · 개인정보 지움) */
export function 로그인실패(e, 공급자 = '') {
  지난화면 = null
  // 🔎 [창업자 2026-10-13 「그거 넣어줘」] 이름(gate_fail)은 그대로 두고 «주소 꼬리»(?m=)에 오류 글 앞부분을 싣는다.
  //    10/13 한 사람이 구글 nocode 5 · 애플 appleerr 4 로 막혔는데 «왜»를 못 갈랐다 — 갈래만으론 끝이 없다.
  //    ⭐ 이름 수는 안 는다(§5) · 콘솔 = 「페이지 위치」 차원에서 보인다 · ⛔메일·긴 숫자는 지운다(개인정보)
  행동보내기('gate_fail', 실패글(e))
  // 🔎 [2026-10-07] «어느 단추»로 막혔나 — 10/7 아이폰 3명이 Firebase 계정도 안 생긴 채 막혔다(창업자 콘솔 실측) → 구글 창인지 애플 창인지부터 가른다. 이름 2개.
  if (공급자 === 'google.com') 행동보내기('gate_fail_google')
  else if (공급자 === 'apple.com') 행동보내기('gate_fail_apple')
  const 갈 = 로그인실패갈래고르기(e)
  if (갈 && 로그인실패갈래[갈]) 행동보내기(`gate_fail_${갈}`)
  // 🔎 [창업자 2026-09-28 「응 다음판에 넣어줘」] other 는 «속»까지 가른다 — 9/27 한 사람이 other 7번으로 막혔는데 왜인지 몰랐다
  if (갈 === 'other') { const 속 = 기타속고르기(e); if (기타속[속]) 행동보내기(`gate_other_${속}`) }
}
/** 🧹 오류 → 보낼 글 80자. ⛔메일 주소·6자리 넘는 숫자·토큰 같은 긴 덩어리는 지운다. 순수 함수 */
export function 실패글(e) {
  try {
    const c = String((e && e.code) || '')
    const m = String((e && e.message) || (typeof e === 'string' ? e : '') || '')
    let s = (c ? `${c} ` : '') + m
    s = s.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '@')   // 메일
      .replace(/[A-Za-z0-9_-]{24,}/g, '~')                // 토큰·긴 열쇠
      .replace(/\d{6,}/g, '#')                            // 긴 숫자
      .replace(/\s+/g, ' ').trim()
    // ⭐ 애플은 오류 번호가 «끝»에 붙는다(…AuthorizationError error 1004.) → 길면 앞 34 ＋ 뒤 44
    if (s.length > 80) s = `${s.slice(0, 34)}…${s.slice(-44)}`
    return s || 'empty'
  } catch { return 'x' }
}
// 🔒 other 속 갈래 — «정해진 이름»만 보낸다(오류 문장·코드를 이름에 섞지 않는다 · §5). 이름 10개 더.
//    ⭐ 앱 안 로그인(nativeAuth)은 팝업이 아니라서 «창 닫음»이 popup-closed 로 안 오고 여기로 새어 든다 → cancel 로 잡는다.
const 기타속 = { nocode: 1, cancel: 1, noplugin: 1, notoken: 1, credential: 1, too_many: 1, disabled: 1, domain: 1, internal: 1, etc: 1, nokey: 1, noauth: 1, webapple: 1, apple1000: 1, appleerr: 1, googleerr: 1 }
/** 🧮 other 오류 → 속 갈래. ⛔순수 함수(재현판이 잰다) */
export function 기타속고르기(e) {
  const c = String((e && e.code) || '')
  const m = String((e && e.message) || '')
  if (/cancel|취소|12501|1001/i.test(c + ' ' + m)) return 'cancel'        // 앱 안 창을 닫음(구글 12501 · 애플 1001)
  if (m.includes('이 앱 판에선 로그인이 안 돼요')) return 'noplugin'           // nativeAuth — 부품 없음
  if (m.includes('로그인 정보를 못 받았어요')) return 'notoken'               // nativeAuth — 토큰 없음
  // 🔎 [2026-10-07] 우리가 «직접» 낸 오류(코드 없음)를 셋으로 더 가른다 — 10/7 아이폰 새 유저 3명이 nocode 로만 막혔는데 왜인지 못 갈랐다(창업자 재현 = 새로 깔아도 구글·애플 다 됨)
  if (m.includes('로그인 번호를 못 받았어요')) return 'nokey'                 // 로그인은 됐는데 우리 열쇠(구글번호·apple_)를 못 만듦 — cloud.js 로그인()
  if (m.includes('로그인부터 해주세요')) return 'noauth'                      // 로그인 직후 요약()에서 currentUser 가 아직 없음 — cloud.js 요약()
  if (m.includes('Google 로그인만 돼요')) return 'webapple'                  // 앱 밖(웹)인데 애플을 누름 — cloud.js 로그인()
  // 🍎 [2026-10-07] 로그인 «창» 단계(부품) 오류 — Firebase 까지 못 간 실패. 10/7 3명이 여기였다(계정 0 · 창업자 콘솔).
  //    애플 AuthorizationError 1000 = 「알 수 없는 실패」(폰 Apple ID·키체인 상태 등) · 1001(취소)은 위 cancel 이 먼저 잡는다.
  if (/AuthorizationError error 1000\b|error 1000\.\)/.test(m)) return 'apple1000'
  if (/AuthorizationError|AuthenticationServices/.test(m)) return 'appleerr'
  if (/GIDSignIn|com\.google|keychain/i.test(m)) return 'googleerr'
  if (!c) return 'nocode'
  if (c.includes('invalid-credential') || c.includes('account-exists')) return 'credential'
  if (c.includes('too-many-requests')) return 'too_many'
  if (c.includes('user-disabled')) return 'disabled'
  if (c.includes('unauthorized-domain') || c.includes('operation-not-allowed')) return 'domain'
  if (c.includes('internal-error')) return 'internal'
  return 'etc'
}
/** 🧮 오류 → 갈래 한 글자. ⛔순수 함수라 재현판이 잰다(네트워크·화면을 모른다).
 *  📌 잣대는 `CloudGate.고운말` 과 «같은 글자»를 본다 — 두 곳이 어긋나면 안내와 숫자가 따로 논다. */
export function 로그인실패갈래고르기(e) {
  const c = String((e && e.code) || '')
  if (!c) return 'other'
  if (c.includes('popup-blocked')) return 'blocked'                       // 브라우저가 창을 막았다
  if (c.includes('popup-closed') || c.includes('cancelled-popup')) return 'closed'   // 스스로 닫았다(마음 바꿈)
  if (c.includes('network') || c === 'hankki/timeout') return 'net'       // 인터넷·늦음
  return 'other'                                                          // 그 밖 — 저쪽(구글·애플)에서 막힌 것이 여기 온다
}
/** 알림 허락 시트 */
export const 알림시트봄 = 관문('push_seen')
export const 알림허락 = 관문('push_ok')
export const 알림거절 = 관문('push_no')
export const 알림으로들어옴 = 관문('push_open')
/** 리뷰 청하기 시트 */
export const 리뷰시트봄 = 관문('review_seen')
export const 리뷰하러감 = 관문('review_go')
/** 기능 — 「살릴지 없앨지」 */
export const 냉장고열림 = 관문('pantry_open')
export const 장바구니펼침 = 관문('pick_open_shop')     // 장보기 탭의 「주부의 장바구니」 — ⛔상세의 pick_open 과 다른 자리
export const 자랑고름 = 관문('brag_pick')             // 카드를 골랐다(시트가 떴다) — 보냈나(brag_shared)와 갈라야 «돌아선 사람»이 보인다
export const 자랑사진저장 = 관문('brag_saved_fallback') // 공유가 안 되는 폰 → 사진 저장 — 폰 탓과 무관심을 가른다
export const 자랑보내기누름 = 관문('brag_send_tap')   // [2026-09-24] 「보내기」를 눌렀다 — 고르고(brag_pick) 안 누른 사람과 누르고 멈춘 사람을 가른다
export const 자랑창닫음 = 관문('brag_share_cancel')   // [2026-09-24] 폰 공유창까지 떴는데 닫았다 — 폰 탓(저장 폴백)과 가른다
/** 열쇠 — key_block 이 곧 «결제 수요»다 */
export const 열쇠받음 = 관문('key_earn')
export const 열쇠막힘 = 관문('key_block')

export const 선물시트봄 = 관문('gift_seen')   // 레꾸를 «처음» 열면 덮는 「받은 선물」 시트 — 눌러 잰 판(§9.5)에서 관문 0개로 잡혔다(2026-09-21)
export const 선물보러감 = 관문('gift_go')     // 시트에서 선물 칸으로 갔다 — 「닫기」와 갈라야 선물이 사람을 «끄는지» 보인다
export const 인스타로감 = 관문('insta_go')
export const 모으기열림 = 관문('gather_open')   // 🧺 [2026-12-30] 재료 모으기 — 열었나 · 담았나 · 복사했나
export const 모으기담음 = 관문('gather_add')
export const 모으기복사 = 관문('gather_copy')
export const 인스타DM = 관문('insta_dm')     // 설정 「한끼에 DM 보내기」를 눌렀다 — 홈 칸(insta_go)과 갈라 센다   // 홈 「인스타그램」 칸을 눌러 밖으로 나갔다 (창업자 2026-09-21 · 홈 연 사람 대비 몇 %인지로 이 칸을 살릴지 정한다)

export function 로그인됨(공급자, 새계정) {
  const 이름 = 공급자 === 'apple.com' ? 'apple' : 공급자 === 'google.com' ? 'google' : ''
  if (!이름) return   // 모르는 공급자는 안 보낸다(이름을 지어내지 않는다)
  지난화면 = null
  행동보내기(`${새계정 ? 'signup' : 'login'}_${이름}`)
}
/** 🧮 「막 생긴 계정」인가 — Firebase user.metadata 의 두 시각이 60초 안이면 그렇다. 못 읽으면 false(로그인으로 센다). */
export function 새계정인가(metadata) {
  try {
    const 생김 = Date.parse(metadata && metadata.creationTime), 들어옴 = Date.parse(metadata && metadata.lastSignInTime)
    if (!Number.isFinite(생김) || !Number.isFinite(들어옴)) return false
    return Math.abs(들어옴 - 생김) < 60 * 1000
  } catch { return false }
}


// ═══════════════════════════════════════════════════════════════════
// 🛒🛒 [2026-09-10] 수익 축 — 「사러 나갔다」 · 「담았다」
//
// 🔢 왜 = 쿠팡 파트너스는 **클릭 77 · 구매 1 · 수익 832원**을 우리한테 알려준다(2026-09-10 창업자 캡처).
//    ⛔ 그런데 거기엔 **분모도 자리도 없다** — 몇 명이 그 화면을 봤는지, 어느 단추를 눌렀는지 모른다.
//       게다가 **쿠팡만** 센다(컬리·SSG·네이버·오아시스는 아무도 안 센다).
//    👉 그래서 우리가 «누른 자리»를 센다. 그러면 「100명이 봤는데 3명이 눌렀다」로 읽힌다.
//
// ⭐ 자리를 «셋으로» 가른다 — 한 이름으로 뭉치면 «어느 자리를 키울지» 못 고른다.
//    ⛔ `openExternal`(utils.js) 한 곳에 심으면 「원문 보기」까지 섞인다 → 사러가기 자리에서만 부른다.
//    ⛔ 한살림 줄은 사러가기를 «안 그린다»(noBuy) — 그려지는 안쪽에서만 부르므로 헛세지 않는다.
//    📌 같은 줄을 두 번 누르면 두 번 세진다. 그게 맞다 — 사람이 두 번 나간 것이다(쿠팡도 그렇게 센다).
// 🏠 [2026-11-08] 홈에서 «어느 자리»를 눌렀나 — 창업자 「홈 누름기록을 넣어줘」
//    전엔 화면이 바뀔 때만 보내서 「홈 103명 → 어디로 갔나」를 못 갈랐다(docs/재방문-기능-실측-2026-11-08.md).
//    🔒 나가는 건 자리 이름뿐 — ⛔어느 레시피인지는 안 보낸다. 목록 밖 이름은 버린다.
const 홈자리 = ['today', 'today_more', 'week', 'next', 'cooked', 'recent', 'search', 'news']
export function 홈누름(자리) {
  if (!홈자리.includes(자리)) return
  지난화면 = null
  행동보내기(`h_${자리}`)
}
// 📜 [2026-11-08] 레시피 상세에서 「만드는 법」 칸까지 내려왔나 — 「봤다(detail)」와 「읽었다」를 가른다
//    한 번 열 때 한 번만(부르는 쪽이 지킨다) · 레시피 이름은 안 보낸다
export function 만드는법봄() { 지난화면 = null; 행동보내기('detail_steps') }

export function 사러나감(자리) {
  if (!['pick_detail', 'pick_shop', 'cart', 'mall'].includes(자리)) return   // 🛍 mall = 쇼핑몰 바로가기(2026-12-04 · 그 전엔 안 셌다)
  지난화면 = null
  행동보내기(`buy_${자리}`)
}
// 🧺 [2026-09-15] 「이 레시피에 쓴 제품 보기」를 «펼쳤다» — 창업자 확정 A안(알약 ＋ 원)
//   📮 창업자 = *"누르면 지금처럼 사러가기랑 이재료 다담기가 보이면 어때?"*
//   🔢 왜 세나 = 지금 이 상자가 화면 위에서 **750px 아래**에 있고 `detail` 체류는 **10초**다.
//      그래서 `buy_pick_detail` 이 오늘 **0건**이었다 — 그런데 「안 눌러서」인지 「못 봐서」인지 갈리지 않았다.
//      ⭐ 펼침을 세면 갈린다: **펼쳤는데 안 샀다**(제품이 안 맞다) vs **펼치지도 않았다**(안 보인다).
//   ⛔ 접을 때는 «안» 센다 — 세는 것은 「열어봤나」이지 「몇 번 눌렀나」가 아니다.
export function 픽펼침() { 지난화면 = null; 행동보내기('pick_open') }

// ⭐ 「담았다」도 같이 센다 — 장보기 체류가 **5초**(다른 화면은 25~51초)인 까닭이 갈린다:
//    들어와서 «담지도» 않는 것인지, 담고 바로 나가는 것인지.
export function 장보기담음() { 지난화면 = null; 행동보내기('shop_added') }

// ⭐ [창업자 2026-09-27] 「인기 있는 레시피가 뭔지 궁금해서」 — «우리가 넣어 준 기본 레시피»만 센다.
//   🔒 나가는 것 = `pin_heart:basic-…` · `pin_chef:basic-…` · `fav_on:basic-…` · `view:basic-…`(상세를 열었다) (기본 레시피 번호 하나뿐)
//   ⛔ 유저가 직접 쓴 레시피는 번호가 `basic-` 로 시작하지 않아 «아예» 안 나간다 — 제목·재료·글은 어느 쪽도 안 나간다.
//   ⭐ 켤 때만 센다(빼는 건 안 센다) — 「몇 명이 최애로 꽂았나」를 보려는 것이다.
const 기본번호 = /^basic-[a-z0-9-]{2,80}$/
export function 기본레시피표시(id, 종 = 'fav_on') {
  try {
    if (!기본번호.test(String(id || ''))) return
    const 앞 = 종 === 'heart' ? 'pin_heart' : 종 === 'chef' ? 'pin_chef' : 종 === 'view' ? 'view' : 'fav_on'
    지난화면 = null
    행동보내기(`${앞}:${id}`)
  } catch { /* 통계가 죽어도 앱은 그대로 돈다 */ }
}
// ═══════════════════════════════════════════════════════════════════
// 💰💰 [2026-09-19] 식비 넷 — 식비는 «화면»이 아니라 장보기 «안»의 칸이라 화면봄() 에 안 잡힌다.
//    v13.77 로 공개된 날 심는다(아이폰 29판에 같이 실린다).
//    · foodcost_open           식비 칸을 «열었다» (FoodCostView 가 붙을 때)
//    · foodcost_added_shop     장보기 「식비에 넣기」 로 적혔다 / foodcost_added_direct 적기시트 「적었어요」
//    · foodcost_budget_set     예산을 세우거나 고쳤다 (⛔지운 것은 안 센다)
//    · foodcost_shop_open_<id> 「가서 보고 올까요?」 가게 단추 — 기본 목록이면 cs_* 아이디, 유저가 더한 곳은 custom
// 🔒 규칙 ④ — 가게 «이름»은 절대 안 보낸다(store.jsx addCostShop 의 name 은 유저가 친 글자다). 금액·메모·날짜도 안 보낸다.
//    ⛔ 보내기() 가 아니라 행동보내기() — 위 「행동은 못 보내면 버린다」 그대로(2026-09-12 사고).
const 기본가게아이디 = /^cs_[a-z]+$/
// 📱 [2027-01-01 · 창업자 「위젯을 사용할때도 얼마나 유저들이 위젯썼는지 우리가 모니터링 가능해?」 → 「꼼꼼하게 다 볼수있는지」] 바탕화면 위젯
//   ⭐ 세는 법(창업자 2027-01-01 「횟수는 카운트하자」 · 「하루에 얼마나 쓰는지」 · 「어떤걸 제일 많이 사용하는지」) = GA4 「사용자」 = 몇 명 · 「조회수」 = 몇 번
//    · 누를 때마다 = wg_open_<곳> 위젯을 눌러 앱에 왔다 · wg_do_<일> 위젯 안에서 한 일(체크·적기·쓴 돈·인덱스 넘기기·사러가기 가게·꾸미기)
//    · 하루 한 번   = wg_used 위젯을 쓴 날(위의 아무거나 · 앱을 안 연 날도 · 조회수 = 사람 × 날) · wg_have/wg_none 붙여 둔 폰인가 · wg_new/wg_off 새로 붙였다/뗐다
//   🔒 적은 글자·금액·레시피 번호는 안 보낸다(recipe:<번호> → recipe). 껍데기도 이름만 적어 둔다(t:'use').
//   ⛔ «보기만» 한 사람 · 위젯을 붙이고 앱을 다시 안 켠 사람은 안 잡힌다.
const 위젯말 = /^[a-z][a-z0-9_]{2,24}$/
export function 위젯셈(말) { const m = String(말).split(':')[0]; if (위젯말.test(m)) { 지난화면 = null; 행동보내기('wg_' + m) } }
/** 그 날 한 번만 */
export function 위젯날셈(말, 날 = todayKST()) {
  try {
    const 열쇠 = 말 + 날, 했다 = JSON.parse(localStorage.getItem('hankki:wg') || '[]')
    if (했다.includes(열쇠)) return
    localStorage.setItem('hankki:wg', JSON.stringify([...했다, 열쇠].slice(-90)))
    위젯셈(말)
  } catch { /* ⛔ 통계가 죽어도 앱은 그대로 돈다 */ }
}
/** 위젯에서 한 일 묶음 — 같은 일이 두 번 와도(k) 한 번만 센다. 새 껍데기는 «쓴 날»을 따로 적어 보내므로(use·day) 오늘 쓴 것으로 치지 않는다 */
const 센일 = new Set()
export function 위젯한일셈(ops, 받은 = []) {
  const 새 = ops.some((o) => o.t === 'use')
  for (const o of ops) {
    if (센일.has(o.k) || 받은.includes(o.k)) continue
    센일.add(o.k)
    if (o.t === 'use' && o.i === 'day') { 위젯날셈('used', o.k.slice(-10)); continue }
    위젯셈('do_' + (o.t === 'use' ? o.i : o.t)); if (!새) 위젯날셈('used')
  }
}
/** 붙여 둔 수 — 모르는 껍데기('' · undefined)면 아무것도 안 한다 */
export function 위젯붙임셈(수) {
  try {
    if (수 === '' || 수 == null) return
    const 지금 = +수 > 0 ? 'have' : 'none', 앞 = localStorage.getItem('hankki:wgon')
    위젯날셈(지금)
    if (앞 && 앞 !== 지금) 위젯셈(지금 === 'have' ? 'new' : 'off')
    localStorage.setItem('hankki:wgon', 지금)
  } catch { /* noop */ }
}
export function 식비열림() { 지난화면 = null; 행동보내기('foodcost_open') }
export function 식비적음(방식) { 지난화면 = null; 행동보내기(`foodcost_added_${방식 === 'shop' ? 'shop' : 'direct'}`) }
export function 식비예산정함() { 지난화면 = null; 행동보내기('foodcost_budget_set') }
export function 식비가게열림(id) { 지난화면 = null; 행동보내기(`foodcost_shop_open_${기본가게아이디.test(String(id || '')) ? id : 'custom'}`) }


// ⏳ [2026-09-21 뒤집었다] 행동도 «담아둔다» — 전엔 버렸다.
//    옛 까닭 = `보내기()` 가 gtag 가 아직 안 붙었으면 «한 칸»(못보낸화면)에 담아뒀다가 나중에 보냈다.
//    행동이 그 칸을 덮으면 **화면 기록이 통째로 사라진다**(칸이 하나뿐이다).
//    ⭐ 화면은 다음 이동에서 또 보내지지만, 잃은 화면 기록은 못 되찾는다. 그래서 행동이 양보한다.
function 행동보내기(이름, 꼬리 = '') {
  try {
    if (!보낼까()) return
    if (직접모드) { 직접보내기(이름, 꼬리); return }   // 🍎 아이폰 껍데기 — gtag 없이 직접
    // ⏳ [2026-09-21] 전엔 여기서 «버렸다»(칸이 하나라 화면 자리를 뺏으면 안 됐다).
    //    이제 «줄»이라 담아둬도 화면이 안 날아간다 → 소개·로그인 화면처럼 «앱 켜자마자» 나는 행동도 잡힌다.
    if (typeof window.gtag !== 'function') { 담아둔다(이름); return }
    window.gtag('event', 'page_view', {
      page_title: 이름,
      page_location: 지금주소(이름, 꼬리),
    })
    기록남기기(이름, 'gtag')
  } catch { /* ⛔ 통계가 죽어도 앱은 그대로 돈다 */ }
}

// ⛔⛔ **[2026-09-08 실측으로 잡았다] `screen_view` 로 보내면 «안 잡힌다».**
//    🔢 근거 = `screen_view` 는 GA4 의 **예약된 이름**이고 **앱(네이티브) 스트림의 것**이다.
//       우리는 웹(TWA)이라 **웹 스트림**이고, 웹의 짝은 `page_view` 다.
//       (support.google.com 은 이 환경에서 못 열어 공식 원문을 직접 못 봤다 — 여러 경로로 같은 말을 확인했다)
//    ⛔ 그대로 뒀으면 **콘솔에 화면 숫자가 0 으로 나왔을 것이다.** 그런데 앱은 멀쩡하니 아무도 몰랐을 것이다.
//
// ⭐⭐ **그래서 `page_view` 로 보내고, 화면 이름을 «페이지 제목»에 싣는다.**
//    이러면 창업자가 **[보고서] → [참여도] → [페이지 및 화면]** 에서 «그냥» 볼 수 있다.
//    ⛔ 맞춤 이벤트(`hankki_screen` 같은 것)로 갔으면 **맞춤 측정기준을 따로 등록해야** 보여서
//       내일 아침에 아무것도 못 봤을 것이다. 표준 이벤트라야 표준 보고서에 뜬다.
//    📌 주소에 `#화면이름` 을 붙이는 건 «구분용»이다 — 실제로 그 주소로 옮기지 않는다.
function 보내기(이름) {
  try {
    if (!보낼까()) return
    if (직접모드) { 대기줄.length = 0; 직접보내기(이름); return }   // 🍎 아이폰 껍데기 — gtag 없이 직접
    if (typeof window.gtag !== 'function') { 담아둔다(이름); return }  // 아직 안 붙었다 — 붙으면 그때 보낸다
    window.gtag('event', 'page_view', {
      page_title: 이름,
      page_location: 지금주소(이름),
    })
    기록남기기(이름, 'gtag')
  } catch { /* ⛔ 통계가 죽어도 앱은 그대로 돈다 */ }
}

// ⏳⏳ **[2026-09-21] 「한 칸」이 아니라 «줄»이다 — 이게 뿌리였다.**
//
// 📮 창업자 2026-09-21 = *"확실하게 뿌리부터 고친거 맞아?"* · *"짐작 절대 금지."*
//
// ⛔⛔ **전에는 칸이 «하나»였다**(`못보낸화면 = 이름`). 그래서 —
//    ⓐ 앱을 켜자마자 일어나는 일이 **둘 이상이면 앞엣것이 덮여 사라졌다**
//    ⓑ 행동(`행동보내기`)은 그 칸을 뺏으면 «첫 화면 기록»이 날아가서 **아예 버리게** 짜여 있었다
//       (`stats.js` 위쪽 주석 · 2026-09-12 에 꾸미기가 그 칸을 덮어 사고가 났다)
//    📌 그래서 **소개·로그인 화면처럼 「앱 켜자마자」 일어나는 것은 영영 못 쟀다.**
//       2026-09-21 재현판(`_repro-관문실제-0921.mjs` ④)에서 **0건**인 것을 직접 확인했다.
//
// ✅ **줄로 바꾸면 덮일 일이 없다** — 화면도 행동도 순서대로 담겼다가 gtag 가 붙으면 다 나간다.
// ⛔ **상한을 둔다(20)** — 통계가 앱을 붙잡으면 안 된다. 넘치면 «오래된 것부터» 버린다.
//    🔢 왜 20 인가 = 앱을 켜고 gtag 가 붙기까지(최대 3초) 일어나는 일을 세어 보면
//       첫 화면 1 ＋ 소개 최대 3 ＋ 로그인 최대 4 ＋ 첫 탭 이동 2 ＝ **10 안쪽**이다. 그 두 배를 둔다.
// ⛔ **「버렸다」를 조용히 넘기지 않는다** — 넘쳐서 버린 수를 세어 두면 나중에 상한이 모자란 걸 안다.
const 대기상한 = 200   // 2027-01-01 20 → 40 : 위젯에서 며칠 한 일이 켜자마자 한꺼번에 온다
let 대기줄 = []
let 넘쳐버린수 = 0
function 담아둔다(이름) {
  대기줄.push(이름)
  while (대기줄.length > 대기상한) { 대기줄.shift(); 넘쳐버린수 += 1 }
}
/** ⏳ gtag 가 붙은 «뒤»에 부른다 — 담아둔 것을 순서대로 내보낸다. (export = 재현판이 «그 순간»을 흉내 내려고) */
export function 줄비우기() {
  if (!대기줄.length) return
  const 것들 = 대기줄
  대기줄 = []
  for (const 이름 of 것들) {
    try {
      window.gtag('event', 'page_view', { page_title: 이름, page_location: 지금주소(이름) })
      기록남기기(이름, 'gtag')
    } catch { /* 한 줄이 죽어도 나머지는 보낸다 */ }
  }
}
/** 🔬 재현판이 들여다보는 창 — ⛔앱 코드는 이걸 안 쓴다. */
export function 대기상태() { return { 줄: 대기줄.slice(), 넘쳐버린수 } }

// ═══════════════════════════════════════════════════════════════════
// 🔀🔀 **끄는 자리는 «방침 페이지» 안이다** (2026-09-08)
//
// 📮 창업자 = *"우리도 깊이 묻어놓자"* · *"설정에서 딱 안보이게"* · *"개인정보처리방침안에 넣거나"*
//
// ⛔ 없앨 수는 없다 — Google Analytics 약관 7조(거부 수단을 우회하지 말 것) ＋
//    Play 「사용자 데이터」 정책(필수가 아닌 데이터는 켜고 끌 수 있어야 한다).
//    ⭐ 그래서 «없애기»가 아니라 «깊이 묻기»로 갔다. 카카오톡도 4단계 깊이에 있다.
//
// ⛔⛔ **문제 하나 — 방침은 «다른 탭»에서 열린다**(설정 → 개인정보처리방침 → 새 탭).
//    거기서 껐는데 앱 탭은 여전히 gtag 를 켜둔 채 돌고 있으면 **끈 뒤에도 계속 보낸다.**
//    ⭐ 그건 방침이 「언제든 중단하실 수 있습니다」라고 «거짓말»을 하는 것이다.
// ✅ 같은 주소(같은 출처)라 브라우저가 `storage` 신호를 보내 준다 — 그걸 듣고 그 자리에서 멎는다.
//    📌 `storage` 는 «다른 탭»이 바꿀 때만 온다(같은 탭에서 바꾸면 안 온다) — 여기선 그게 맞다.
try {
  window.addEventListener('storage', (e) => {
    if (e && e.key !== null && e.key !== 열쇠) return   // 다른 열쇠는 무시 (key===null = 통째로 비운 것)
    try { 통계끄기설정(통계꺼짐()) } catch { /* noop */ }
  })
} catch { /* ⛔ 통계가 죽어도 앱은 그대로 돈다 */ }
// ── 🔁🔁 「다시 왔나」 ────────────────────────────────────────
//
// 📮 창업자 2026-09-12 = *"ㅇㅇ b로 심어줘"*
//
// ⛔⛔ **왜 «우리가» 재야 하나 — 다른 길이 둘 다 막혔다**
//   ⒜ **Firebase 「로그인 날짜」** = ⛔못 쓴다. 📮 창업자 = *"로그아웃했다가 로그인해야 날짜가 뜨는거야.
//      **앱을 켤때마다 로그인 새로하는 사람은 없잖아**"* → `lastSignInTime` 은 사실상 «가입일»이다.
//   ⒝ **GA4 유지율 보고서** = 화면이 어디인지도 모르고, «며칠을 재방문으로 볼지»를 우리가 못 정한다.
//   ⭐ 그래서 우리가 «우리 말로» 잰다.
//
// 🔢 2026-09-12 실측으로는 여기까지밖에 몰랐다 — GA4 활성 41 · session_start 47 · first_visit 34
//    ＝ 재방문 세션 13. ⛔그 13이 **«누가 언제»** 다시 온 건지는 안 알려준다.
//
// ⭐ 보내는 이름 «넷으로 고정» — ⛔날짜를 이름에 넣지 않는다(유저가 늘면 이름 종류가 무한히 는다)
//    · first_open    = 이 기기에서 처음 열었다
//    · return_d1     = 바로 다음 날 또 왔다      ⭐제일 중요한 값
//    · return_d2_7   = 2~7일 만에 왔다
//    · return_d8plus = 8일 넘어 왔다
//
// ⚠️ **기기 기준이다** — 폰을 바꾸거나 앱을 지웠다 깔면 `first_open` 으로 다시 잡힌다.
//    사람 기준으로 가려면 서버에 쓰기가 생겨 «유저 수 × 하루»만큼 비용이 든다(절대원칙 32). 지금은 안 한다.
// ⚠️ **옛 판을 쓰던 사람은 저장값이 없어 한 번은 `first_open` 으로 잡힌다.** 사실이 아니지만
//    «딱 한 번»이고 그 뒤로는 맞아진다. 첫 며칠 `first_open` 이 부풀어 보이는 건 그 때문이다.
const 마지막날칸 = 'hankki:lastOpen'

/** 🔁 앱을 열 때 한 번 부른다 — 같은 날 여러 번 켜도 «하루에 한 번»만 보낸다. */
// 🔗 [2026-09-24] 레꾸자랑 카드를 «받은» 사람이 링크를 눌러 들어왔다 — 공유 주소에 `?from=brag` 를 달았다(shareCover `자랑주소`).
//   ⭐ 「몇 건 보냈나」(brag_shared*)의 짝 = 「그걸 보고 몇 명이 왔나」. 창 하나에 한 번만 센다(새로고침으로 부풀지 않게).
function 자랑타고왔나() {
  try {
    if (new URLSearchParams(location.search).get('from') !== 'brag') return
    try { if (sessionStorage.getItem('hankki:자랑타고옴')) return; sessionStorage.setItem('hankki:자랑타고옴', '1') } catch { /* noop */ }
    행동보내기('brag_arrive')
  } catch { /* ⛔ 통계가 죽어도 앱은 그대로 돈다 */ }
}

export function 다시왔나() {
  try {
    if (통계꺼짐()) return
    자랑타고왔나()   // ⛔ 아래 「오늘 이미 보냈으면 그만」보다 «먼저» — 오늘 이미 켠 사람이 링크로 와도 센다
    const 오늘 = todayKST()
    let 지난 = null
    try { 지난 = localStorage.getItem(마지막날칸) } catch { /* noop */ }
    // ⛔ 오늘 이미 보냈으면 그만 — 하루에 여러 번 켜는 사람을 여러 명처럼 세지 않는다.
    if (지난 === 오늘) return
    // 💾 «먼저» 적는다 — 보내다 터져도 오늘 것은 적혀야 내일 계산이 맞는다.
    try { localStorage.setItem(마지막날칸, 오늘) } catch { /* noop */ }

    // ⛔ 날짜 모양이 아니면(없거나 깨졌으면) 처음 연 것으로 본다.
    if (!/^\d{4}-\d{2}-\d{2}$/.test(지난 || '')) { 행동보내기('first_open'); return }

    const 간격 = Math.round((Date.parse(`${오늘}T00:00:00Z`) - Date.parse(`${지난}T00:00:00Z`)) / 86400000)
    // ⛔ 음수면 «모른다» — 폰 시계를 바꿨거나 시차를 거슬렀다. 지어내지 않고 그냥 안 보낸다.
    if (!Number.isFinite(간격) || 간격 <= 0) return
    if (간격 === 1) 행동보내기('return_d1')
    else if (간격 <= 7) 행동보내기('return_d2_7')
    else 행동보내기('return_d8plus')
  } catch { /* ⛔ 통계가 죽어도 앱은 그대로 돈다 (이 파일 규칙 ①) */ }
}
