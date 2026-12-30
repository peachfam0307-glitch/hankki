// ☁️ 클라우드 저장 — 파이어베이스(Firestore 서울 ＋ 구글 로그인)
//
// 📮 창업자 확정 = **「프로덕션 통과 직후 1번」**(2026-08-16) · 짝 = **🅰 파이어베이스**(2026-08-20)
// ✅✅ 바닥은 **실물로 닫혔다** (2026-08-21 17:23 · 창업자 폰 · `docs/클라우드저장-실물판정-준비-2026-08-21.md` 6️⃣)
//    팝업 로그인 ✅ · 내 칸 써짐 ✅ · 남의 칸 막힘 ✅ · 구글번호 ≠ Firebase UID ✅
//
// ⭐⭐ **이 파일이 지키는 규칙 넷**
//   ① 🔑 **열쇠는 «구글 고유번호»다.** ⛔Firebase UID 를 쓰지 않는다 —
//      Firebase 를 떠나면 그 번호는 죽고, 구글 번호는 남는다(갈아타기 보험 ①).
//      ⚠️⚠️ 이름이 겹치는 함정 — 보안 규칙 안의 `request.auth.token.sub` 은 **Firebase UID** 다.
//         진짜 구글 번호는 `user.providerData` 의 `google.com` 칸에 있다.
//   ② 📦 **올리는 모양 = 백업 JSON 과 «같다».** 문서 하나하나가 백업 배열의 원소다(보험 ②).
//      → 내려받아 합치면 백업 파일이 그대로 나온다. 다른 집(D1 등)으로 옮길 때 그대로 올리면 끝.
//   ③ 🖼 **내가 찍은 사진은 안 올린다**(창업자 확정 「글자부터」). 폰 안과 백업 파일엔 그대로 남는다.
//      ⭐ 단 **자랑카드 표지는 올린다**(창업자 확정 2026-08-31 ⓑ) — 그건 «찍은 사진»이 아니라
//         앱이 그려서 만든 **완성된 표지 한 장**이라, 안 가면 다른 기기에서 «고장»으로 보인다.
//         📮 창업자 = *"레꾸자랑에서 뽑은카드로 레꾸한거는 사라졌어."* → 갈래 셋 중 **"b로 가자"**
//         🔢 실측 = 카드 한 장 **368KB**(`_repro-카드표지-0818`) → 문서 한 개 상한(900KB) 안이다.
//   ④ 🔒 **잠긴 일기는 «비번으로 잠가서» 올린다**(창업자 확정 2026-08-21).
//      → `백업용잠그기` 를 그대로 쓴다. 서버에 평문으로 눕지 않는다.
//
// ⛔ ~~**자동으로 안 한다.** 유저가 단추를 눌러야 올라가고 내려온다.~~
//    ~~왜 = 충돌을 «자동 병합»하면 유저 데이터가 조용히 덮인다. 고르게 한다(규칙 18 ⓙ).~~
//
// 🔄🔄 **[2026-09-04 · 뒤집혔다] 이제 «자동으로» 오간다 — 다만 «덮지 않고 합친다».**
//   📮 창업자 = *"폰에서 꾸민 것들, 추가한 것들 패드에 반영이 안되고 있어(자동으로)"*
//             ＋ *"이건 네가 우리앱을 책임지는거야. 이거 잘못되면 답이 없어"*
//   ⭐⭐ 위 옛 줄의 걱정(«자동 병합하면 조용히 덮인다»)은 **맞는 말이었다.**
//      그래서 **병합 자체를 「안 덮는 것」으로 바꿨다** — 합치기는 늘 «더하기»만 하고,
//      지우는 일은 «무덤»이 시킬 때만 한다. 그러면 자동으로 해도 잃을 게 없다(절대원칙 34).
//   🛟 그래도 맨몸으로 안 간다 — 얹기 «전»에 **되돌릴 벌**을 뜨고(못 뜨면 아예 안 얹는다),
//      무엇이 오갔는지 **기록**하고, 읽기·쓰기를 **계기판**에 센다.
//   📐 전문(다섯 번 흔든 기록 · 구멍 스무 개) = `docs/폰패드-자동동기화-설계-2026-09-04.md`
//   🧪 지키는 판 = `_repro-자동받기붙이기-0904`(10칸) ＋ 합치기·되돌리기·기록·무덤·바뀐것만 판 다섯

// 🔑 아래 값은 **공개돼도 되는 값**이다 — 공식 원문:
//   *"API keys restricted to Firebase services do not need to be treated as secrets,
//     and it's safe to include them in your code or configuration files."*
//   *"API keys … are not used to control access to backend resources;
//     that can only be done with Firebase Security Rules and App Check."*
//   → 문지기는 이 열쇠가 아니라 **보안 규칙**이다(`firebase/firestore.rules`).
//   ⛔ 단 Firebase 관련 API 에만 쓴다.

// 🎴 자랑카드 표지 판정 — 화면(`Thumb.jsx`)과 «같은 잣대»를 쓴다.
//   ⭐ 이건 맨 위에서 받아도 된다(1KB · 파이어베이스와 달리 무겁지 않다).
import { 카드표지인가 } from './cardCover.js'
import { 로그인됨, 새계정인가 } from './stats.js'
// 🍎 앱 안 로그인 부품 다리 (큰 틀 4 · 2026-09-08) — 열쇠 만들기도 여기 한 곳
import { 열쇠, 앱안인가, 앱으로로그인, 앱로그아웃, 앱계정지우기 } from './nativeAuth.js'

// 📊 [2026-09-08] 통계(`stats.js`)도 «같은» 설정을 쓴다 — ⛔주소를 두 번 적지 않는다(손으로 적으면 낡는다).
export const FIREBASE_설정 = {
  apiKey: 'AIzaSyBngI2jsjsiEpvnyjV1mRm16XV3XnGjdAc',
  authDomain: 'hankki-6a768.firebaseapp.com',
  projectId: 'hankki-6a768',
  storageBucket: 'hankki-6a768.firebasestorage.app',
  messagingSenderId: '741474124689',
  appId: '1:741474124689:web:c01a03f5a669e249f91030',
}
const 설정 = FIREBASE_설정

// ⛔⛔ **맨 위에서 import 하지 않는다.** 파이어베이스는 압축해도 **167KB** 다(실측 2026-08-21).
//   로그인 안 한 사람에게 그걸 먼저 받게 하면 첫 화면이 느려진다.
//   ⭐ `import()` 로 **로그인을 누른 그 순간에** 받는다 → 안 쓰는 사람은 **0KB**.
//   ⚠️ 단 «팝업»은 누른 «그 순간»에 열려야 브라우저가 안 막는다 →
//      그래서 `미리붙기()` 로 화면이 뜰 때 몰래 받아 둔다(단추를 누르기 «전»에).
let 붙은것 = null
let 붙는중 = null

async function 붙기() {
  if (붙은것) return 붙은것
  if (붙는중) return 붙는중
  붙는중 = (async () => {
    const [앱, 인증, 창고] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore'),
    ])
    const application = 앱.initializeApp(설정)
    // 🍎 앱 안(Capacitor)에선 `initializeAuth(indexedDBLocalPersistence)` — 부품 원문(docs/firebase-js-sdk.md):
    //    *"This makes sure that the user is still signed in the next time the app is started."* 웹은 지금 그대로 getAuth.
    const auth = 앱안인가()
      ? 인증.initializeAuth(application, { persistence: 인증.indexedDBLocalPersistence })
      : 인증.getAuth(application)
    붙은것 = { A: 인증, F: 창고, auth, db: 창고.getFirestore(application) }
    return 붙은것
  })()
  try {
    return await 붙는중
  } finally {
    붙는중 = null
  }
}

// 화면이 뜰 때 조용히 불러 둔다. 실패해도 조용히 넘어간다 — 단추를 누를 때 다시 시도한다.
export function 미리붙기() {
  붙기().catch(() => {})
}

// ─────────────────────────────────────────────────────────────────────────
// 👤 사람
// ─────────────────────────────────────────────────────────────────────────

// ⭐⭐ **여기가 보험 ①의 자리다.** 구글이 준 고유번호를 집는다.
//   ⛔ `user.uid`(＝Firebase UID)를 쓰면 안 된다 — 그건 Firebase 를 떠나면 죽는 번호다.
//   ⚠️ 실측(2026-08-21 창업자 폰) = 구글번호 21자 · Firebase UID 는 «다른» 값이었다.
function 구글번호(user) {
  const g = (user?.providerData || []).find((p) => p && p.providerId === 'google.com')
  return g?.uid || null
}

// 🍎 [2026-09-08 큰 틀 4 · 열쇠 갈래 ⓑ] 열쇠는 `nativeAuth.열쇠()` 한 곳이 만든다 —
//    구글 = 지금 그대로 «구글번호» · 애플 = «apple_애플번호». 규칙(firestore.rules)도 같은 식이다.
function 사람으로(user) {
  const k = 열쇠(user)
  if (!k) return null
  return { 번호: k.번호, 공급자: k.공급자, 이름: user.displayName || '', 사진: user.photoURL || '' }
}

// 🏷 «로그인해 둔 적이 있나»를 폰에 작게 적어 둔다.
//   ⭐⭐ 왜 = 홈 화면이 이걸 물어야 하는데, 진짜로 물으려면 파이어베이스(167KB)를 받아야 한다.
//      그러면 «로그인 안 한 사람도» 첫 화면에서 167KB 를 받는다 — 늦게 부르기가 통째로 무의미해진다.
//   ⛔ 이건 «진짜 로그인 상태»가 아니라 «표식»이다 — 로그인 판정에 쓰지 말 것. 홈 한 줄을 띄울지에만 쓴다.
const 표식칸 = 'hankki:cloud:on'
export const 로그인해뒀나 = () => { try { return localStorage.getItem(표식칸) === '1' } catch { return false } }
const 표식쓰기 = (v) => { try { v ? localStorage.setItem(표식칸, '1') : localStorage.removeItem(표식칸) } catch { /* noop */ } }

// 🔑🔑 **구글 번호도 폰에 적어 둔다** — 열쇠 통이 「누구 것인가」를 이걸로 가른다(2026-09-01).
//   📮 창업자 확정 = 비로그인 10 · 로그인 30 → 서버가 «누구»인지 알아야 상한을 가른다.
//   ⭐ 왜 여기 두나 = `사람지켜보기` 는 파이어베이스가 «뜬 뒤»에야 답을 준다.
//      OCR 을 부르는 순간엔 아직 안 떠 있을 수 있어서, **지난번 값을 폰에서 바로 읽어야** 한다.
//   ⛔ 이건 «구글 고유번호»다 — Firebase UID 가 아니다(보험 ① · 위 `구글번호()` 주석 참조).
//   ⛔ 개인정보가 아니다 — 우리가 이미 Play 데이터 보안에 「사용자 ID」로 신고해 둔 그 값이다.
const 번호칸 = 'hankki:cloud:sub'
const 번호쓰기 = (n) => { try { n ? localStorage.setItem(번호칸, n) : localStorage.removeItem(번호칸) } catch { /* noop */ } }
export const 내구글번호 = () => { try { return localStorage.getItem(번호칸) || '' } catch { return '' } }

// 🔐 [2026-09-30] 서버에 «나 로그인했다»를 증명할 Firebase ID 토큰 — 워커 `토큰확인` 이 RS256 으로 검증한다.
//   ⛔ 로그인 안 했으면 파이어베이스를 아예 안 부른다(무거운 짐을 괜히 싣지 않게).
//   ⛔ 3초 안에 못 받으면 빈 값 — 워커는 토큰이 없으면 옛 방식으로 받는다(`AUTH_STRICT` 전까지).
//   ⭐ 만료(1시간)되면 SDK 가 스스로 새로 받는다.
export async function 내토큰() {
  if (!로그인해뒀나()) return ''
  try {
    const 받기 = (async () => {
      const { auth } = await 붙기()
      if (auth.authStateReady) await auth.authStateReady()
      return auth.currentUser ? await auth.currentUser.getIdToken() : ''
    })()
    return await Promise.race([받기, new Promise((r) => setTimeout(() => r(''), 3000))]) || ''
  } catch { return '' }
}

// 로그인 — ⭐팝업. TWA 안에서 «된다»는 걸 2026-08-21 창업자 폰으로 확인했다.
//   ⛔ `signInWithRedirect` 는 우리 환경(GitHub Pages)에서 깨진다 — 서드파티 쿠키를 쓴다.
//   🍎 [2026-09-08 큰 틀 4] 앱 안(Capacitor)에선 팝업이 «확실히» 죽는다(WKWebView · 구글 원문) →
//      부품(FirebaseAuthentication)으로 로그인하고 그 열쇠로 웹 층에 signInWithCredential. 공급자 = 'google.com' | 'apple.com'.
//      ⛔ 웹·안드로이드에서 'apple.com' 은 안 받는다 — 애플 단추 자체가 앱 안에서만 보인다.
export async function 로그인(공급자 = 'google.com') {
  const { A, auth } = await 붙기()
  let user
  if (앱안인가()) {
    user = await 앱으로로그인({ A, auth, 공급자 })
  } else {
    if (공급자 !== 'google.com') throw new Error('여기서는 Google 로그인만 돼요')
    const r = await A.signInWithPopup(auth, new A.GoogleAuthProvider())
    user = r.user
  }
  const 사람 = 사람으로(user)
  // ⛔ 열쇠(구글번호 / apple_번호)가 없으면 «계속하지 않는다» — Firebase UID 로 대신 넣으면 보험 ①이 조용히 깨진다.
  if (!사람) throw new Error('로그인 번호를 못 받았어요')
  표식쓰기(true)
  번호쓰기(사람.번호)
  // 🔑 [2026-09-14] 「로그인 몇 명·무엇으로」 — 성공한 «여기» 한 곳에서만 센다(지켜보기 콜백 ⛔ · 계정삭제 전 재인증도 ⛔). 통계가 죽어도 로그인은 그대로.
  try { 로그인됨(공급자, 새계정인가(user && user.metadata)) } catch { /* 통계가 죽어도 로그인은 된다 */ }
  // 👪 [2026-09-10 로그인 필수 ②] 이 기기 기록의 «주인»이 따로 있고 지금 사람과 다르면 «주인을 안 바꾼다» —
  //    부르는 쪽(CloudGate)이 「넣을까 · 비울까」를 묻고 `기기주인정하기` 로 정한다. 같거나 없으면 바로 정한다.
  const 주인 = 기기주인()
  if (!주인 || 주인 === 사람.번호) 기기주인정하기(사람.번호)
  return { ...사람, 이전주인: 주인 && 주인 !== 사람.번호 ? 주인 : '' }
}

// 👪👪 **이 기기 기록의 주인** — 마지막으로 이 기기에서 «로그인해 쓴» 열쇠(번호). (2026-09-10 · 로그인-필수로 §8 ② · §10)
//   ⛔ 로그아웃·계정 삭제에도 «안 지운다» — 지우면 「A 가 나가고 B 가 들어온」 것을 알 길이 없다.
//      가족 아이패드에서 A 의 폰 기록이 B 계정으로 조용히 올라가던 구멍이 이것 하나로 막힌다.
//   ⭐ 바뀌는 때 = 둘뿐 — 주인이 없거나 같을 때 로그인 · 유저가 「넣기 / 비우기」를 «고른 뒤».
const 주인칸 = 'hankki:cloud:owner'
export const 기기주인 = () => { try { return localStorage.getItem(주인칸) || '' } catch { return '' } }
export function 기기주인정하기 (번호) { try { 번호 ? localStorage.setItem(주인칸, 번호) : localStorage.removeItem(주인칸) } catch { /* noop */ } }

export async function 로그아웃() {
  const { A, auth } = await 붙기()
  await A.signOut(auth)
  if (앱안인가()) await 앱로그아웃()   // 🍎 앱 층도 같이 — 안 하면 다음 켤 때 부품만 「로그인돼 있다」고 우긴다
  표식쓰기(false)
  번호쓰기('')
  지문지우기()   // 🕒 다음 사람은 처음부터(지문 · 받은 때 둘 다)
}

// ⏳⏳ **[2026-09-04 · 오늘 하루를 먹은 자리] 「로그인했나」를 «기다린 뒤에» 묻는다.**
//   📮 창업자 = *"앱을 껐다가 켜면 그때보이고 **뭔가 불안정해**"* ＋ 폰·패드 기록이 «한 줄도» 없었다
//   ⛔⛔ `auth.currentUser` 는 앱을 켠 «직후엔 거의 항상 null» 이다 —
//      파이어베이스가 「이 사람 로그인돼 있다」를 **나중에**(onAuthStateChanged 로) 알려주기 때문이다.
//      그런데 자동 맞추기는 홈이 그려지고 3초 뒤에 돌면서 그 값을 **그냥 읽었다.**
//      → 「로그인 안 함」으로 조용히 물러나고, 그건 기록에도 안 남는 이유라 **화면이 늘 비어 있었다.**
//   ⭐⭐ 이게 «불안정»의 정체다 — 어떨 땐 복원이 먼저 끝나 되고, 어떨 땐 못 되고(＝경주).
//   ✅ 그래서 «묻기 전에 기다린다». 첫 답이 오면 그때 판단한다.
//   ⚠️ 8초까지만 기다린다 — 인터넷이 죽어 영영 안 오면 앱이 멈추면 안 된다(그땐 그냥 없는 것으로).
async function 사람기다리기 (auth, A) {
  if (auth.currentUser) return 사람으로(auth.currentUser)
  return await new Promise((풀기) => {
    let 끝났나 = false
    const 마치기 = (u) => { if (끝났나) return; 끝났나 = true; try { 그만() } catch { /* noop */ } clearTimeout(시계); 풀기(u ? 사람으로(u) : null) }
    const 시계 = setTimeout(() => 마치기(auth.currentUser), 8000)
    let 그만 = () => {}
    try { 그만 = A.onAuthStateChanged(auth, (u) => 마치기(u)) } catch { 마치기(null) }
  })
}

// 로그인 상태를 지켜본다. 되돌려주는 함수를 부르면 그만 본다.
//   🍎 [2026-09-10 로그인 필수 ⑤] 알림의 «둘째 값» = `{ 확정 }`.
//      · 확정 true  = 파이어베이스가 «직접» 말한 값(onAuthStateChanged — 복원이 끝난 «뒤»의 첫 답부터) → null 이면 진짜 로그아웃 상태
//      · 확정 false = 붙기 자체가 실패(인터넷 없음 · 부품 못 받음) → «모른다». ⛔ 이걸로 문을 띄우지 않는다(느린 망 유저를 쫓아내지 않게)
//      아이폰 앱에서 «확정 null» 이면 표식도 끈다 — 표식은 «진짜 상태»를 따라가야 한다(다른 기기에서 계정을 지운 뒤 이 폰).
export function 사람지켜보기(알림) {
  let 그만 = null
  let 죽었나 = false
  붙기().then(({ A, auth }) => {
    if (죽었나) return
    그만 = A.onAuthStateChanged(auth, (u) => {
      const 사람 = u ? 사람으로(u) : null
      // 🔑 열쇠 통이 쓸 번호를 «여기서도» 맞춰 둔다 — 앱을 다시 열었을 때가 이 자리다
      번호쓰기(사람 ? 사람.번호 : '')
      if (!사람 && 앱안인가()) 표식쓰기(false)
      알림(사람, { 확정: true })
    })
  }).catch(() => 알림(null, { 확정: false }))
  return () => { 죽었나 = true; if (그만) 그만() }
}

// ─────────────────────────────────────────────────────────────────────────
// 📦 모양 바꾸기 — 백업 JSON ↔ 문서들
// ─────────────────────────────────────────────────────────────────────────

// 백업 JSON 에서 «레시피·일기를 뺀 나머지» = 문서 하나(`users/{구글번호}`)에 들어간다.
const 메타칸 = ['folders', 'profile', 'shops', 'wishlist', 'shoppingList', 'pantry',
  'foodCost', 'foodCostGone', 'foodBudget', 'costShops',   // 💰 [2026-12-30] 가계부 — 여태 빠져 있었다
  'seedV', 'memoCleanV', 'removedSeedIds']

// 🖼 **사진 빼기** — 값이 `data:` 로 시작하는 «모든» 글자를 턴다.
//   ⭐ 칸 이름(`image`·`photo`)으로 찾지 않는 이유 = 일기 속지엔 사진 칸이 여럿이고 이름이 늘어난다.
//      «무엇이 무거운가»로 고르면 이름이 바뀌어도 안 샌다.
//   ✅ `/recipe-photos/…` 같은 «주소»는 남긴다 — 그건 글자 몇 십 자다.
//   ⚠️ 사진이 빠져도 화면은 안 깨진다 — `Thumb.jsx:38` 이 `recipe.image` 가 없으면 아이콘으로 그린다(실측).
function 사진털기(값) {
  if (typeof 값 === 'string') return 값.startsWith('data:') ? undefined : 값
  if (Array.isArray(값)) return 값.map(사진털기)
  if (값 && typeof 값 === 'object') {
    const 나온것 = {}
    for (const [k, v] of Object.entries(값)) {
      const t = 사진털기(v)
      if (t !== undefined) 나온것[k] = t
    }
    return 나온것
  }
  return 값
}

// ⭐⭐ **문서 안에는 «글자 한 덩어리»로 넣는다** (`{ j: '…JSON…' }`).
//   왜 = Firestore 는 **배열 안의 배열**을 못 담고, `undefined` 를 거부하고, 칸 이름에 규칙이 있다.
//      우리 레시피엔 꾸민 것(스티커·글씨)이 깊게 들어 있어 그 셋에 언제 걸릴지 모른다.
//   ✅ 글자 한 덩어리로 넣으면 **그 셋을 통째로 비껴간다.** 그리고 우리는 문서 «안»을 검색하지 않는다.
//   📌 보험 ②도 안 깨진다 — 그 글자가 바로 백업 JSON 의 원소다.
// 💰 가계부가 몇 년 쌓여도 «올리기 전체»가 막히지 않게 (2026-12-30 창업자 「용량이 부족하다던가.. 다른 식의..」)
//   🔢 하루 5번씩 5년 = 2MB — 문서 하나 상한 1MiB 를 넘으면 같은 묶음의 «레시피까지» 못 올라간다.
//   ⭐ 넘칠 때만, «오래된 장보기 줄의 품목 이름»부터 클라우드에서 덜어낸다(날짜·금액·메모는 남는다). 그래도 넘치면 제일 오래된 줄.
//   ⛔ 폰에 있는 것은 하나도 안 줄어든다 — 합칠 때 같은 줄이면 폰 것이 이긴다(syncMerge 가계부합치기).
export function 메타줄이기(메타, 한도 = 800 * 1024) {
  const 크기 = (g) => new TextEncoder().encode(g).length
  let 글 = 문서로(메타)
  if (크기(글) <= 한도 || !Array.isArray(메타.foodCost)) return 글
  const 줄 = [...메타.foodCost].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0))   // 최근 것이 앞
  for (let 남길 = 줄.length; 크기(글) > 한도 && 남길 > 0;) {
    남길 = Math.floor(남길 * 0.8)
    글 = 문서로({ ...메타, foodCost: 줄.map((e, i) => { if (i < 남길 || !e.items) return e; const { items, ...나머지 } = e; return 나머지 }) })
  }
  for (let 남길 = 줄.length; 크기(글) > 한도 && 남길 > 0;) {
    남길 = Math.floor(남길 * 0.9)
    글 = 문서로({ ...메타, foodCost: 줄.slice(0, 남길).map(({ items, ...나머지 }) => 나머지) })
  }
  return 글
}

const 한덩어리 = 900 * 1024 // 문서 한 개 상한이 1MiB · 여유를 둔다

// 🎴 **자랑카드 표지는 «되살려» 담는다** (창업자 확정 2026-08-31 ⓑ)
//   ⭐ 위 `사진털기` 는 «무엇이 무거운가»로 고른다 — 그래서 카드까지 같이 턴다.
//      여기서 **한 칸만** 도로 넣는다. ⛔`사진털기` 자체를 느슨하게 만들지 않는다 —
//      그러면 일기 속지 사진까지 새고, 「글자부터」 확정이 조용히 깨진다.
//   📌 카드인지 아닌지는 `cardCover.js` **한 곳**이 정한다(화면과 «같은 잣대»).
function 문서로(원소) {
  const 턴것 = 사진털기(원소)
  if (턴것 && typeof 턴것 === 'object' && !Array.isArray(턴것) && 카드표지인가(원소)) 턴것.image = 원소.image
  return JSON.stringify(턴것)
}

// 문서 아이디로 쓸 수 있게 다듬는다.
//   ⛔ Firestore 문서 이름엔 `/` 를 못 쓰고 `.`·`..` 도 안 된다.
//   ⭐ 진짜 아이디는 «문서 안»에 그대로 들어 있으니, 이름이 다듬어져도 잃는 게 없다.
function 이름으로(id) {
  const s = String(id == null ? '' : id)
  if (!s || s === '.' || s === '..' || s.includes('/')) return 'x' + encodeURIComponent(s).replace(/%/g, '_')
  return s.slice(0, 1000)
}

// ─────────────────────────────────────────────────────────────────────────
// ⬆️ 올리기
// ─────────────────────────────────────────────────────────────────────────

// 🔢 **바뀐 것만 올린다** — 무료 쓰기가 하루 2만이라 매번 전부 쓰면 아깝다.
//   폰에 「지난번에 뭘 올렸나」 지문을 남겨 두고 그것과 다른 것만 쓴다.
//   ⚠️ 지문이 없으면(새 폰·앱 지웠다 깔았을 때) **전부 올린다** — 그게 맞는 동작이다.
const 지문칸 = 'hankki:cloud:sent'
const 지문읽기 = () => { try { return JSON.parse(localStorage.getItem(지문칸)) || {} } catch { return {} } }
const 지문쓰기 = (m) => { try { localStorage.setItem(지문칸, JSON.stringify(m)) } catch { /* 못 써도 다음에 전부 올릴 뿐이다 */ } }
// 🕒 「마지막으로 받은 때」 = **클라우드가 준 값(ms)** — 폰 시계가 아니다. 없으면 «통째로» 받는다.
const 받은때칸 = 'hankki:cloud:pulledAt'
const 마지막받은때읽기 = () => { try { const v = Number(localStorage.getItem(받은때칸)); return v > 0 ? v : null } catch { return null } }
const 마지막받은때쓰기 = (ms) => { try { localStorage.setItem(받은때칸, String(ms)) } catch { /* 못 쓰면 다음에 통째로 받을 뿐 */ } }
export function 지문지우기() {
  try { localStorage.removeItem(지문칸) } catch { /* noop */ }
  // ⛔ 지문을 지우면 «받은 때»도 같이 — 다른 사람으로 로그인하거나 비운 뒤엔 처음부터 통째로.
  try { localStorage.removeItem(받은때칸) } catch { /* noop */ }
}
// 파이어스토어 Timestamp → ms. 옛 판이 올린 문서엔 없다 → null.
function 서버때로(st) {
  try {
    if (!st) return null
    if (typeof st.toMillis === 'function') return st.toMillis()
    if (typeof st === 'number') return st
    const n = new Date(st).getTime()
    return Number.isFinite(n) ? n : null
  } catch { return null }
}

function 지문(글) {
  let h = 5381
  for (let i = 0; i < 글.length; i++) h = ((h << 5) + h + 글.charCodeAt(i)) | 0
  return (h >>> 0).toString(36) + ':' + 글.length
}

// 500개가 한 묶음의 상한이라 여유를 두고 400으로 끊는다.
const 묶음 = 400
// ⛔⛔ **개수만으로 끊으면 안 된다** — 자랑카드 표지가 실리면서 문서 하나가 «수백 KB»가 됐다.
//   Firestore 는 **쓰기 요청 하나가 10MiB** 를 넘으면 통째로 거절한다 →
//   400 × 400KB = 160MB 라 **카드가 여러 장인 사람은 올리기가 몽땅 실패한다.**
//   ⭐ 그래서 «개수»와 «크기» 둘 다로 끊는다. 여유 있게 3MB.
//   📌 이건 ⓑ(카드 올리기)에 «딸려오는» 것이다 — 글자만 올릴 땐 한 번도 안 걸리던 자리다.
const 묶음바이트 = 3 * 1024 * 1024

async function 묶어쓰기(F, db, 할일들, 진행) {
  let 한것 = 0
  for (let i = 0; i < 할일들.length;) {
    const 조각 = []
    let 바이트 = 0
    // ⭐ 첫 한 개는 «크기와 상관없이» 넣는다 — 안 그러면 큰 문서 하나에서 영영 못 나간다.
    while (i < 할일들.length && 조각.length < 묶음) {
      const 크기 = 할일들[i].크기 || 0
      if (조각.length && 바이트 + 크기 > 묶음바이트) break
      바이트 += 크기
      조각.push(할일들[i])
      i++
    }
    const b = F.writeBatch(db)
    for (const t of 조각) {
      if (t.지울까) b.delete(t.자리)
      else b.set(t.자리, t.값)
    }
    await b.commit()
    한것 += 조각.length
    if (진행) 진행(한것, 할일들.length)
  }
  return 한것
}

/**
 * 백업 JSON 모양을 그대로 올린다.
 * ⛔ 「이 폰 판으로 클라우드를 덮는다」는 뜻이다 — 부르기 «전»에 유저가 골랐어야 한다.
 * 되돌려주는 값 = { 올린것, 지운것, 건너뛴것: [{ 어디, 왜 }], 전부인가 }
 */
export async function 올리기(백업, { 진행, 통째로, 기기, 안바뀌면건너뛰기 } = {}) {
  const { F, auth, db } = await 붙기()
  const 사람 = 사람으로(auth.currentUser)
  if (!사람) throw new Error('로그인부터 해주세요')

  const 나 = F.doc(db, 'users', 사람.번호)
  const 옛지문 = 지문읽기()
  // ⛔⛔ **[2026-08-21 재현판이 잡은 버그]** 지문이 없으면 «지운 것을 못 지운다» →
  //    새 폰에서 백업으로 되살린 뒤 올리면, 예전에 지웠던 레시피가 클라우드에 남아 **되살아난다.**
  //    ✅ 그래서 지문이 없을 때(새 폰·앱 지웠다 깜)는 **클라우드를 한 번 훑어** 남는 것을 지운다.
  //    ⚠️ 훑으면 읽기를 쓴다 — 그래서 «지문이 있을 땐 안 훑는다»(평소엔 읽기 0).
  const 훑을까 = !!통째로 || Object.keys(옛지문).length === 0
  let 읽기수 = 0     // 🔢 이 올리기가 «읽은» 건수 — 부르는 쪽(저절로받기)이 계기판에 더한다
  const 새지문 = {}
  const 할일 = []
  const 건너뛴것 = []

  const 담기 = (갈래, id, 원소) => {
    const 글 = 문서로(원소)
    // ⛔ 1MiB 를 넘으면 «그 하나만» 건너뛰고 나머지는 올린다 — 통째로 실패시키지 않는다.
    if (글.length > 한덩어리) {
      건너뛴것.push({ 어디: 갈래, id, 왜: '너무 커요(' + Math.round(글.length / 1024) + 'KB)' })
      return
    }
    const 열쇠 = 갈래 + ':' + id
    새지문[열쇠] = 지문(글)
    if (옛지문[열쇠] === 새지문[열쇠]) return // 안 바뀐 것은 안 쓴다
    // 🕒 [2026-09-07] `st` = **클라우드 시계**(serverTimestamp). 「바뀐 것만 받기」가 이 칸으로 거른다.
    //   ⛔ 「고친때」를 쓰지 않는다 — 앱 어디에서도 고친때를 안 찍는다(`store.jsx` 는 `savedAt` 만) →
    //      그걸 썼으면 늘 0 이라 «바뀐 것만»이 영원히 0건이었다(계획 §9 · 실측).
    //   ⛔ 폰 시계도 안 쓴다 — 기기마다 달라 두 기기를 못 견준다. 서버가 찍어야 같은 자로 잰다.
    할일.push({ 자리: F.doc(db, 'users', 사람.번호, 갈래, 이름으로(id)), 값: { j: 글, st: F.serverTimestamp() }, 크기: 글.length })
  }

  const 레시피들 = Array.isArray(백업.recipes) ? 백업.recipes : []
  const 일기들 = Array.isArray(백업.diary) ? 백업.diary : []
  for (const r of 레시피들) if (r && r.id != null) 담기('recipes', r.id, r)
  for (const d of 일기들) if (d && d.id != null) 담기('diary', d.id, d)

  // 🗑 폰에서 지운 것은 클라우드에서도 지운다 — 안 그러면 지운 레시피가 새 폰에서 «되살아난다».
  const 지금열쇠 = new Set(Object.keys(새지문))
  const 지울자리 = new Map() // 길 → 자리 (두 번 지우지 않게)

  // ⒜ 평소 = 지문만 보고 지운다 (읽기 0)
  for (const 열쇠 of Object.keys(옛지문)) {
    if (지금열쇠.has(열쇠) || 열쇠 === 'meta') continue
    const [갈래, ...나머지] = 열쇠.split(':')
    if (갈래 !== 'recipes' && 갈래 !== 'diary') continue
    const 자리 = F.doc(db, 'users', 사람.번호, 갈래, 이름으로(나머지.join(':')))
    지울자리.set(갈래 + '/' + 이름으로(나머지.join(':')), 자리)
  }

  // ⒝ 지문이 없거나 「통째로」면 = 클라우드를 훑어 «폰에 없는 것»을 지운다
  //   ⭐ 이게 없으면 새 폰에서 지운 레시피가 되살아난다(재현판 ⑯이 잡은 자리).
  if (훑을까) {
    for (const 갈래 of ['recipes', 'diary']) {
      const 있는것 = 새지문
      const 남길 = new Set(Object.keys(있는것)
        .filter((k) => k.startsWith(갈래 + ':'))
        .map((k) => 이름으로(k.slice(갈래.length + 1))))
      const 묶 = await F.getDocs(F.collection(db, 'users', 사람.번호, 갈래))
      // 🔢 [2026-09-04] «읽은 만큼» 센다 — 계기판이 틀리면 감보다 나쁘다.
      //    ⛔ 이 훑기는 지문이 없을 때만 돈다(새 폰·앱 지웠다 깜·받은 직후 되올리기).
      읽기수 += (묶.size ?? (묶.docs || []).length)
      묶.forEach((문서) => {
        if (남길.has(문서.id)) return
        지울자리.set(갈래 + '/' + 문서.id, 문서.ref)
      })
    }
  }
  for (const 자리 of 지울자리.values()) 할일.push({ 지울까: true, 자리 })

  // 📄 meta = 문서 하나. ⭐ 레시피·일기 «개수»도 같이 넣는다 —
  //    그래야 「클라우드에 뭐가 있나」를 물을 때 **읽기 한 번**으로 끝난다(하위 문서를 안 읽는다).
  const 메타 = {}
  for (const k of 메타칸) if (백업[k] !== undefined) 메타[k] = 백업[k]
  const 메타글 = 메타줄이기(메타)
  const 언제 = new Date().toISOString()
  // 🏷 «마지막으로 올린 기기»를 같이 적는다 — 폰·패드를 같이 쓸 때 덮어쓰기를 막는 열쇠다(안전장치 ①).
  // ⛔⛔ **[2026-09-04 · 창업자 패드 실물이 잡았다] 도장을 «여기»에서 찍는다 — 부르는 쪽이 아니라.**
  //   📮 창업자 패드 화면 = *"가져온적있음 · 마지막으로 올린기기 «없음» · 09:02"*
  //      → 09:02 에 뭔가 올라갔는데 **도장이 비어 있었다.**
  //   🔎 왜 = 도장을 «부르는 쪽»이 넘겨야 했는데(`if (기기)`), 넘기는 건 `저절로올리기` 하나뿐이었다.
  //      **수동 「이 폰 것으로 덮기」와 로그인 첫 올리기는 안 넘겼다** → 도장 없이 올라갔다.
  //      그리고 받는 쪽은 `!d.기기` 를 「내가 마지막」으로 쳐서 **아무도 못 받는다.**
  //      ＝ 창업자가 겪은 「폰에서 꾸민 게 패드에 안 온다」의 진짜 자리다.
  //   ⭐⭐ 그래서 **숫자를 고치지 않고 «자리»를 옮겼다**(절대원칙 34) —
  //      올리는 길이 셋(수동·자동·첫 로그인)인데 도장이 «길마다» 있으면 언젠가 반드시 어긋난다.
  //      **올리기 안에 두면 길이 몇 개로 늘어도 안 샌다.**
  // 🕒 meta 의 `st` 는 «이 묶음의 마지막 할일»이라 편들의 st 보다 늦거나 같다 →
  //    받는 쪽이 「meta.st 이후」로 다음에 받아도 빠지는 편이 없다(계획 §9 사고 각도).
  const 메타값 = { j: 메타글, at: 언제, v: 2, n레시피: 레시피들.length, n일기: 일기들.length, 기기: 기기 || 내기기(), st: F.serverTimestamp() }
  새지문.meta = 지문(메타글)

  // ⛔ 「저절로 올리기」에서 아무것도 안 바뀌었으면 **한 건도 안 쓴다.**
  //   ⭐ 이게 없으면 앱을 켤 때마다 meta 를 써서 «안 바꾼 날에도» 쓰기를 먹는다.
  //      창업자가 물은 「ⓒ가 ⓐ보다 비싼가」의 답을 여기서 0으로 만든다.
  if (안바뀌면건너뛰기 && !할일.length && 옛지문.meta === 새지문.meta) {
    지문쓰기(새지문)
    return { 건너뜀: true, 올린것: 0, 지운것: 0, 건너뛴것, 언제: '', 전부인가: true, 읽기: 읽기수 }
  }
  할일.push({ 자리: 나, 값: 메타값, 크기: 메타글.length })

  const 했다 = await 묶어쓰기(F, db, 할일, 진행)
  지문쓰기(새지문)
  return {
    올린것: 할일.filter((t) => !t.지울까).length,
    지운것: 할일.filter((t) => t.지울까).length,
    건너뛴것,
    읽기: 읽기수,
    언제,
    전부인가: 했다 === 할일.length,
  }
}

// ─────────────────────────────────────────────────────────────────────────
// ⬇️ 내려받기 · 물어보기
// ─────────────────────────────────────────────────────────────────────────

/**
 * 클라우드에 «뭐가 있나»만 본다. ⭐ 읽기 «한 번»만 쓴다(meta 문서 하나).
 * 되돌려주는 값 = { 있나, 언제, 레시피, 일기 }
 */
export async function 요약() {
  const { F, auth, db } = await 붙기()
  const 사람 = 사람으로(auth.currentUser)
  if (!사람) throw new Error('로그인부터 해주세요')
  const 문서 = await F.getDoc(F.doc(db, 'users', 사람.번호))
  if (!문서.exists()) return { 있나: false }
  const d = 문서.data() || {}
  return { 있나: true, 언제: d.at || '', 레시피: d.n레시피 || 0, 일기: d.n일기 || 0 }
}

/**
 * 클라우드에 있는 것을 **백업 JSON 모양 그대로** 내려받는다.
 * ⭐ 그래서 부르는 쪽은 `불러오기끝(data)` 에 그대로 넘기면 된다 —
 *    잠긴 일기 비번 묻기까지 **이미 있는 흐름**이 처리한다(보험 ②).
 * ⛔ 되돌려주는 값을 «앱에 바로 밀어넣지 말 것» — 덮어쓰기라 유저가 골랐어야 한다.
 */
// 📉 [2026-09-07] **「바뀐 것만」** — `이후`(ms 숫자)를 주면 `st > 이후` 인 편만 읽는다.
//   ⭐ 안 주면 지금처럼 «통째로». 수동 「가져오기」는 늘 통째로다 —
//      옛 앱이 올린 `st` 없는 문서를 건질 «유일한 길»이라 그대로 둔다.
//   ⭐ `메타문서` 를 넘겨받으면 meta 를 «다시 안 읽는다»(저절로받기가 이미 읽었다 · 읽기 2→1).
//   되돌려주는 값에 `_서버때`(meta.st → ms · 없으면 null) 와 `_부분인가` 가 붙는다.
export async function 내려받기({ 이후 = null, 메타문서 = null } = {}) {
  const { F, auth, db } = await 붙기()
  const 사람 = 사람으로(auth.currentUser)
  if (!사람) throw new Error('로그인부터 해주세요')

  const 부분인가 = 이후 != null
  const 모음 = (갈래) => {
    const c = F.collection(db, 'users', 사람.번호, 갈래)
    // ⛔ `st` 가 «없는» 문서는 이 조건에 안 걸린다(파이어스토어 = 칸 없는 문서는 범위 질의에서 빠진다).
    //    그래서 처음(받은 때 없음)엔 통째로 읽어야 한다 — 위 머리주석.
    return 부분인가 ? F.query(c, F.where('st', '>', F.Timestamp.fromMillis(Number(이후)))) : c
  }
  const [메타읽은것, 레시피들, 일기들] = await Promise.all([
    메타문서 || F.getDoc(F.doc(db, 'users', 사람.번호)),
    F.getDocs(모음('recipes')),
    F.getDocs(모음('diary')),
  ])
  메타문서 = 메타읽은것
  if (!메타문서.exists()) return null
  const 서버때 = 서버때로((메타문서.data() || {}).st)

  const 풀기 = (묶음) => {
    const 나온것 = []
    묶음.forEach((문서) => {
      try {
        const v = 문서.data()
        if (v && typeof v.j === 'string') 나온것.push(JSON.parse(v.j))
      } catch { /* ⛔ 한 장이 깨져도 나머지는 살린다 */ }
    })
    return 나온것
  }

  let 메타 = {}
  try { 메타 = JSON.parse(메타문서.data().j || '{}') } catch { 메타 = {} }

  // 📦 백업 JSON 과 «같은 모양»으로 합친다 (`ProfileScreen.buildBackup` 과 칸이 같다)
  return {
    _app: 'hankki',
    _v: 2,
    _at: 메타문서.data().at || new Date().toISOString(),
    _from: 'cloud',
    _서버때: 서버때,      // ms · 없으면 null(옛 판이 올린 meta)
    _부분인가: 부분인가,  // true = 바뀐 편만 들어 있다(안 온 편은 «없는 게 아니라 안 바뀐 것»)
    recipes: 풀기(레시피들),
    diary: 풀기(일기들),
    folders: 메타.folders,
    profile: 메타.profile,
    shops: 메타.shops,
    wishlist: 메타.wishlist,
    shoppingList: 메타.shoppingList,
    pantry: 메타.pantry,
    foodCost: 메타.foodCost,
    foodCostGone: 메타.foodCostGone,
    foodBudget: 메타.foodBudget,
    costShops: 메타.costShops,
    seedV: 메타.seedV,
    memoCleanV: 메타.memoCleanV,
    removedSeedIds: 메타.removedSeedIds,
  }
}

/**
 * 클라우드에 있는 걸 통째로 지운다(계정 삭제·「클라우드 그만 쓸래요」).
 * ⛔ 폰 안의 레시피는 안 건드린다.
 */
export async function 클라우드비우기() {
  const { F, auth, db } = await 붙기()
  const 사람 = 사람으로(auth.currentUser)
  if (!사람) throw new Error('로그인부터 해주세요')
  const [레시피들, 일기들] = await Promise.all([
    F.getDocs(F.collection(db, 'users', 사람.번호, 'recipes')),
    F.getDocs(F.collection(db, 'users', 사람.번호, 'diary')),
  ])
  const 할일 = []
  레시피들.forEach((d) => 할일.push({ 지울까: true, 자리: d.ref }))
  일기들.forEach((d) => 할일.push({ 지울까: true, 자리: d.ref }))
  할일.push({ 지울까: true, 자리: F.doc(db, 'users', 사람.번호) })
  await 묶어쓰기(F, db, 할일)
  지문지우기()
  return { 지운것: 할일.length }
}

// 🗑🍎 **계정 삭제** — 서버 기록 ＋ 로그인 계정을 지운다. ⛔ 이 폰의 레시피는 «안» 건드린다. (2026-09-08 · 큰 틀 6-① ⓑ · 계획 §12)
//   왜 = 애플 5.1.1(v) = 앱 «안»에서 계정 삭제를 시작할 수 있어야 한다 · Play 도 삭제 경로를 요구한다.
//   순서가 곧 설계다:
//   ① «지금» 다시 로그인 — Firebase 원문(auth-public.d.ts:936) = deleteUser 는 *"requires the user to have recently signed in"*.
//      만나고 나서 다시 시키면 두 번 묻는 흐름이 되니 «먼저» 한 번 한다(앱 안 = 부품 · 웹 = 팝업).
//      ⛔ 다시 로그인한 사람이 «다른 계정»이면 아무것도 안 지운다 — 남의(또는 내 다른) 칸을 지우는 사고.
//   ② 서버 기록 «먼저» — 계정을 먼저 지우면 규칙이 막혀 기록이 «고아»로 남는다(아무도 못 지운다).
//   ③ 계정(deleteUser · 앱 안이면 부품 쪽도) — 여기서 끊기면 「기록은 지웠고 계정만 남았어요 · 다시 눌러 주세요」로 «정직하게» 던진다.
//   ④ 폰 표식(로그인 표식·번호·지문·「받았다」) 지움 — 다음 사람은 처음부터.
export async function 계정삭제() {
  const { A, auth } = await 붙기()
  const 전 = 사람으로(auth.currentUser)
  if (!전) throw new Error('로그인부터 해주세요')
  // ① 재인증
  let user
  if (앱안인가()) {
    user = await 앱으로로그인({ A, auth, 공급자: 전.공급자 })
  } else {
    const r = await A.signInWithPopup(auth, new A.GoogleAuthProvider())
    user = r.user
  }
  const 지금 = 사람으로(user)
  if (!지금) throw new Error('로그인 번호를 못 받았어요')
  if (지금.번호 !== 전.번호) throw new Error('다른 계정으로 로그인됐어요. 지우려는 계정으로 다시 로그인한 뒤 눌러 주세요')
  // ②-💳 산 열쇠 — 워커가 «누구»인지 알 수 있게 로그인 토큰을 «지금» 받아 둔다(2026-10-22).
  //   ⛔⛔ 지우기는 계정 삭제가 «성공한 뒤»에 한다 — 먼저 지우면 뒤 단계가 실패했을 때
  //      「계정은 남았는데 산 열쇠만 사라진」 상태가 된다(다른 눈 검토 2026-10-22).
  //   ⭐ 토큰은 계정을 지운 뒤에도 만료(약 1시간)까지 서명이 살아 있어 워커가 확인할 수 있다.
  let 지우기토큰 = ''
  try { 지우기토큰 = await 내토큰() } catch { /* 없으면 워커 정리를 못 할 뿐 — 계정 삭제는 막지 않는다 */ }
  // ② 서버 기록
  const { 지운것 } = await 클라우드비우기()
  // ③ 계정
  try {
    await A.deleteUser(auth.currentUser)
    if (앱안인가()) { try { await 앱계정지우기() } catch { /* 웹 층은 이미 지워졌다 — 부품 쪽 실패는 삼킨다(다음 로그아웃이 정리) */ } }
  } catch (e) {
    const err = new Error('기록은 지웠고 계정 삭제만 남았어요. 한 번 더 눌러 주세요')
    err.단계 = '계정'; err.지운것 = 지운것; err.원인 = e
    throw err
  }
  // ③-💳 계정이 «지워진 뒤»에야 워커의 산 열쇠를 지우고 기록에서 «누구»를 뗀다. 실패해도 던지지 않는다.
  if (지우기토큰) { try { const { 산것잊기 } = await import('./ocr.js'); await 산것잊기(지우기토큰) } catch { /* noop */ } }
  // ④ 폰 표식
  표식쓰기(false); 번호쓰기(''); 지문지우기(); 받았다지우기()
  return { 지운것 }
}

// ─────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────
// 🔄 저절로 저장하기 (창업자 확정 2026-08-21 = ⓒ)
//
// 📮 창업자 = *"C하면 추가비용이 또 발생해?"* → 숫자를 재서 보여주니 *"좋아 그럼 C지."*
//    ＋ *"그래 좋아 **나도 폰 패드 같이쓰거든.**"* ← ⚠️아래 안전장치 ①이 창업자 본인 시나리오다
//
// ⭐⭐ **왜 자동인가** — 로그인만 하고 「올리기」를 안 누르면 클라우드에 아무것도 안 간다.
//    유저는 *"로그인했으니 안전하겠지"* 하고 넘어가고, 폰을 바꾸면 **아무것도 없다.**
//    📌 창업자가 백업을 두고 한 걱정과 «똑같은 모양»이다 — *"백업하는지도 모르고 폰바꿀수있어"*.
//    ✅ 그래서 **동작을 고쳐서** 그 안내가 아예 필요 없게 만든다.
//
// ⛔⛔ **「저절로 안 한다」(창업자 확정)와 안 부딪힌다** — 그건 «충돌»을 자동으로 합치지 말라는 말이다.
//    충돌은 **다른 기기가 먼저 올렸을 때만** 난다. 그때는 «안 올리고 물어본다»(아래 ①).
//
// 🛡 **안전장치 둘 — 둘 다 「안 올린다」쪽으로 판정한다(의심스러우면 안 건드린다)**
//    ① **다른 기기가 마지막이면 안 올린다** — 폰·패드를 같이 쓰면 늦게 켠 쪽이 먼저 것을 덮는다.
//       자동이라 **유저가 모르는 사이에** 일어나므로 제일 위험하다.
//    ② **클라우드 것을 아직 «안 가져왔으면» 안 올린다** — 앱을 지웠다 깔면 폰이 비어 있는데,
//       그대로 올리면 **빈 폰이 클라우드를 덮는다.**
//
// ⛔ 인터넷이 없거나 실패하면 **조용히 넘어간다** — 앱을 멈추지 않는다.
// ⛔ 못 막는 것 하나 = **실수로 지운 것은 바로 클라우드에서도 지워진다.**
//    클라우드 동기화의 본질이라 어느 앱이든 그렇다. 그래서 **백업 파일 단추를 안 없앤다.**

const 기기칸 = 'hankki:did'   // ⭐ 이미 있는 것을 쓴다(`src/ocr.js` 가 같은 칸을 쓴다 · 규칙 17)
const 받았나칸 = 'hankki:cloud:pulled' // 클라우드 것을 가져왔거나, 애초에 클라우드가 비어 있었다

function 내기기() {
  try {
    let id = localStorage.getItem(기기칸)
    if (!id) {
      id = (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36))
      localStorage.setItem(기기칸, id)
    }
    return id
  } catch { return 'anon' }
}

/** 「클라우드 것을 봤다」고 표시한다 — 가져왔거나, 클라우드가 비어 있었거나. */
export function 받았다표시() { try { localStorage.setItem(받았나칸, '1') } catch { /* noop */ } }
const 받았나 = () => { try { return localStorage.getItem(받았나칸) === '1' } catch { return false } }
export function 받았다지우기() { try { localStorage.removeItem(받았나칸) } catch { /* noop */ } }

/**
 * 앱을 켤 때 «한 번» 부른다. 조건이 하나라도 안 맞으면 **아무것도 안 하고** 왜 안 했는지만 돌려준다.
 * 되돌려주는 값 = { 했나, 왜, 올린것?, 언제? }
 *   왜 = '로그인안함' | '아직안받았다' | '다른기기' | '바뀐것없음' | '인터넷' | '됨'
 * ⛔ 여기서 절대 throw 하지 않는다 — 앱을 켜는 길목이라 던지면 앱이 안 열린다.
 */
// ☁️🔔 **「클라우드에 새 판이 있어요」 — 앱을 켤 때 보여줄 글** (창업자 확정 2026-08-31 ⓑ)
//
// 📮 창업자 = *"폰에서 저장하면 패드에서도 연동되야하는거 아냐?? 로그인 된 상태면"* → 갈래 셋 중 **"b로 가자"**
//
// ⭐⭐ **없던 걸 새로 만든 게 아니다** — 아래 안전장치 ①이 이미 「다른 기기가 먼저 올렸다」를 잡아
//    `App.jsx` 가 물어보고 있었다(규칙 17로 찾았다). 모자랐던 건 **글**이다:
//    ⑴ 클라우드 쪽 숫자만 있고 **이 폰 숫자가 없어** 견줄 수가 없었다
//    ⑵ `언제` 를 «넘겨받고도 안 썼다** — 어느 쪽이 새것인지 말해주지 않았다
//    ⑶ 제목이 「다른 기기에서 저장한 게 있어요」라 «경고»로 읽혔다(유저가 기대한 건 「가져올까요?」다)
//
// ⛔ **여기서 「덮기」를 시키지 않는다** — 두 판을 나란히 보지 않고 고르면 그건 고른 게 아니다(창업자 확정).
//    이 글은 «고르러 가라»고 데려가는 데까지만 한다.
// ⛔ 유니코드 이모지를 쓰지 않는다(앱 UI 규칙) — 낱말로만 가른다.
export function 짧은때 (iso) {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return ''
    const p = (n) => String(n).padStart(2, '0')
    return `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`
  } catch { return '' }
}

export function 새판알림글 ({ 클라우드, 폰 }) {
  const c = 클라우드 || {}
  const p = 폰 || {}
  const 때 = 짧은때(c.언제)
  const 위 = `클라우드 · 레시피 ${c.레시피 || 0}개 · 일기 ${c.일기 || 0}장${때 ? ` (${때})` : ''}`
  const 아래 = `이 폰 · 레시피 ${p.레시피 || 0}개 · 일기 ${p.일기 || 0}장`
  return `${위}\n${아래}\n\n어느 쪽을 남길지 골라 주세요.\n고르기 전까지는 아무것도 덮지 않아요.`
}

// 🔍🔍 [2026-09-04] **「왜 안 됐는지」를 남긴다.**
//   📮 창업자 = *"기록 안보여 저절로 맞춘적이 없데"* — 그때 나는 «①에 걸린 건지 ②에 걸린 건지»를
//      화면으로 알 길이 없었다. 기록이 «성공»만 적고 있었기 때문이다.
//   ⛔⛔ 그건 이 칸을 만든 이유 자체를 어긴 것이다 — 9/1 에 원인을 못 찾은 게 정확히 이것 때문이었다.
//   ⭐ 다만 «전부» 적지 않는다 — 앱을 켤 때마다 도는 길이라, 늘 나는 이유(바뀐 것 없음·로그인 안 함·
//      내가 마지막)까지 적으면 50줄이 그걸로 다 차서 **정작 볼 것이 밀려난다**(시끄러운 기록 = 죽은 기록).
//      ✅ 「막힌 것」만 적는다 — 이 셋은 «사람이 손대야» 풀리는 것들이다.
// ⛔⛔ [2026-09-04] 「로그인안함」을 «넣었다» — 그 전엔 빼놨다.
//   그런데 오늘 창업자 폰·패드가 «한 줄도 없는» 채로 하루를 갔고, 그 침묵의 정체가 바로 이것이었다
//   (로그인 복원을 안 기다리고 물어서 늘 「로그인 안 함」으로 물러났다).
//   📌 «조용히 물러나는 길»은 반드시 기록에 남겨야 한다 — 안 남으면 다음에도 못 찾는다.
const 적을이유 = new Set(['아직안받았다', '다른기기', '되돌릴자리없음', '인터넷', '로그인안함'])
async function 못한것적기 (한일, 왜, 덧 = {}) {
  try {
    if (!적을이유.has(왜)) return
    const L = await import('./syncLog.js')
    await L.적기({ 한일, 왜, ...덧 })
  } catch { /* 기록이 안 남아도 앱은 그대로 돈다 */ }
}

/**
 * 🩺 지금 «무엇이 막고 있나» — 설정 화면이 그대로 그린다.
 * ⛔ 판단하지 않는다. **읽은 값만** 돌려준다(내가 해석해서 보여주면 그게 또 짐작이 된다).
 */
export async function 맞추기상태 () {
  const 밑 = { 로그인했나: false, 이기기: '', 마지막올린기기: '', 받았다표시: false, 언제: '' }
  try {
    밑.이기기 = 내기기()
    밑.받았다표시 = 받았나()
    밑.로그인했나 = 로그인해뒀나()
    if (!밑.로그인했나) return 밑
    const { F, A, auth, db } = await 붙기()
    const 사람 = await 사람기다리기(auth, A)   // ⏳ 화면도 «기다린 뒤» 값을 보여준다
    if (!사람) { 밑.로그인했나 = false; return 밑 }
    const 문서 = await F.getDoc(F.doc(db, 'users', 사람.번호))
    const d = 문서.exists() ? (문서.data() || {}) : null
    if (d) { 밑.마지막올린기기 = d.기기 || ''; 밑.언제 = d.at || '' }
    return 밑
  } catch { return 밑 }
}

/**
 * ⬆️ 저절로 올리기.
 * @param 확인함 ⭐**방금 «받기»를 돌려 클라우드를 확인했다**는 뜻. 그때는 안전장치 ①을 지난다.
 *   ⛔⛔ [2026-09-04] 안전장치 ①(마지막에 올린 게 내 기기가 아니면 안 올린다)은
 *      «덮어쓰기가 무서워서» 있는 것이다. 그런데 **받아서 합친 «직후»엔 덮을 게 없다** —
 *      내 손에 든 판이 이미 양쪽을 다 가졌기 때문이다.
 *      그 전엔 이 장치 때문에 **받은 기기가 영영 자기 것을 못 올렸다**(창업자 = 패드→폰 «감감무소식»).
 *   ⛔ 확인 «안» 했으면 그대로 막는다 — 인터넷이 끊겨 못 받았는데 올리면 그게 덮어쓰기다.
 */
export async function 저절로올리기(백업만들기, { 확인함 = false } = {}) {
  try {
    if (!로그인해뒀나()) return { 했나: false, 왜: '로그인안함' }
    const { F, A, auth, db } = await 붙기()
    // ⏳ ⭐여기도 «기다린다» — 앱을 켠 직후엔 로그인 복원이 아직 안 끝나 있다(위 머리주석)
    const 사람 = await 사람기다리기(auth, A)
    if (!사람) {
      await 못한것적기('못올림', '로그인안함')
      return { 했나: false, 왜: '로그인안함' }
    }

    // ⛔ 안전장치 ② — 클라우드 것을 아직 안 가져왔으면 «절대» 안 올린다.
    //   (앱을 지웠다 깐 빈 폰이 클라우드를 덮는 것을 막는다)
    if (!받았나()) {
      // 🔍 ⭐ 이 기기는 «자동 받기 길로 들어가지도 못한다» — 부르는 쪽(App.jsx)이
      //    「다른기기」일 때만 받기로 넘어가기 때문이다. 그러니 반드시 남긴다.
      await 못한것적기('못올림', '아직안받았다')
      return { 했나: false, 왜: '아직안받았다' }
    }

    const 문서 = await F.getDoc(F.doc(db, 'users', 사람.번호))
    const d = 문서.exists() ? (문서.data() || {}) : null

    // ⛔ 안전장치 ① — 마지막으로 올린 게 «내 기기»가 아니면 안 올린다. 부르는 쪽이 물어본다.
    if (!확인함 && d && d.기기 && d.기기 !== 내기기()) {
      // 🔍 마지막에 올린 게 남의 기기라 «내 것을 못 올린다». 부르는 쪽이 여기서 받기로 넘어간다.
      await 못한것적기('못올림', '다른기기', { 기기: d.기기 })
      return { 했나: false, 왜: '다른기기', 언제: d.at || '', 레시피: d.n레시피 || 0, 일기: d.n일기 || 0 }
    }

    const 백업 = await 백업만들기()
    const r = await 올리기(백업, { 기기: 내기기(), 안바뀌면건너뛰기: true })
    if (r.건너뜀) return { 했나: false, 왜: '바뀐것없음' }
    return { 했나: true, 왜: '됨', 올린것: r.올린것, 언제: r.언제 }
  } catch (e) {
    // 인터넷이 없거나 잠깐 안 될 때 — 조용히. 다음에 켤 때 또 해 본다.
    await 못한것적기('못함', '인터넷', { 기기: (e && e.code) || '' })
    return { 했나: false, 왜: '인터넷', 탈: (e && e.code) || '' }
  }
}
// ─────────────────────────────────────────────────────────────────────────
// ⬇️⚡ 저절로 받기 — 폰에서 한 것이 패드에 «저절로» 온다 (창업자 확정 2026-09-01 = ⓐ)
// ─────────────────────────────────────────────────────────────────────────
//
// 📮 창업자 = *"자동동기화는 꼭 필요해."* · *"폰에서 레꾸한거 패드에서는 안보이거든?"*
//    → 갈래 셋(ⓐ사진 지키며 자동 / ⓑ그냥 자동 / ⓒ물음만 고침) 중 **"a가자"**
//
// ⛔⛔ **그 전엔 «올리기»만 자동이었다.** 받는 쪽은 「덮을까요?」를 띄우고, 눌러도 «설정 화면»으로
//    데려갈 뿐이라 거기서 **한 번 더** 눌러야 왔다. 창업자 = *"매번 동기화시키기 불편한데.."*
//
// 🚨 **그냥 자동으로 켜면 «사진이 사라진다»** — 클라우드엔 사진을 안 올리는데(`사진털기`)
//    받아온 판으로 통째로 덮으면 폰에 있던 사진 자리가 «빈 채로» 덮인다.
//    지금은 유저가 「덮기」라는 말을 보고 «각오하고» 누르니 괜찮지만, 자동엔 각오가 없다.
//    ✅ 그래서 받아온 판에 **폰에만 있던 사진을 그 자리에 되돌린 뒤** 적용한다.
//    ⭐ 사진을 «보내는» 게 아니다 — 폰 안에 있는 걸 «안 지우는» 것이라 용량이 0이다.
//    ⚠️ 그러니 **사진이 기기를 건너가지는 않는다**(창업자 확정 「글자부터」). 그건 «알려준다» ↓

// 📷 「직접 넣은 사진은 기기마다 따로」 안내를 «처음 한 번만» 자세히 (창업자 확정 2026-09-01)
//   ⛔ 매번 띄우면 잔소리가 된다 — 상시 안내와 겹치면 하나는 잔소리가 된다(2026-08-13 과 같은 결).
const 사진안내칸 = 'hankki:cloud:photonote'
export const 사진안내봤나 = () => { try { return localStorage.getItem(사진안내칸) === '1' } catch { return false } }
export const 사진안내봤다 = () => { try { localStorage.setItem(사진안내칸, '1') } catch { /* noop */ } }

// 📷 받은 판(사진 없음)에 폰 판의 사진을 되돌린다.
//   ⭐ 칸 이름(`image`·`photo`)으로 찾지 않는다 — `사진털기` 와 «같은 잣대»(`data:`)를 쓴다.
//      이름으로 찾으면 일기 속지·꾸미기처럼 사진 칸이 늘어날 때마다 여기가 낡는다.
//   ⛔ 클라우드에 «없는» 값을 함부로 되살리면 «유저가 지운 것»이 살아난다.
//      그래서 되살리는 것은 **`data:` 로 시작하는 값 하나뿐**이고, 그나마도
//      「안 올린 변경 0」일 때만 이 길로 온다(＝폰과 클라우드가 사진 빼고 같다).
function 사진되살리기(받은것, 폰것) {
  let 살림 = 0
  const 가기 = (a, b) => {
    if (b == null) return a
    if (typeof b === 'string') {
      if (a === undefined && b.startsWith('data:')) { 살림++; return b }
      return a
    }
    if (Array.isArray(b)) {
      if (!Array.isArray(a)) return a
      // ⭐ 꾸민 것(decor)은 «순서가 바뀔 수 있어» id 로 맞춘다. id 가 없으면 자리로.
      const 짝지도 = new Map()
      for (const it of b) if (it && it.id != null) 짝지도.set(String(it.id), it)
      return a.map((it, i) => {
        const 짝 = (it && it.id != null && 짝지도.get(String(it.id))) || b[i]
        return 짝 === undefined ? it : 가기(it, 짝)
      })
    }
    if (typeof b === 'object') {
      if (!a || typeof a !== 'object' || Array.isArray(a)) return a
      const 나온것 = { ...a }
      for (const [k, v] of Object.entries(b)) {
        const r = 가기(a[k], v)
        // ⛔ 받은 판에 없던 «사진 아닌» 칸을 새로 만들지 않는다(undefined 키가 생긴다)
        if (r !== undefined) 나온것[k] = r
      }
      return 나온것
    }
    return a
  }
  return { 값: 가기(받은것, 폰것), 살림 }
}

// 받은 판 전체에 위를 돌린다. 되돌려주는 값 = { 판, 살린사진 }
function 사진살려합치기(판, 폰백업) {
  const 지도 = (목록) => {
    const m = new Map()
    for (const x of Array.isArray(목록) ? 목록 : []) if (x && x.id != null) m.set(String(x.id), x)
    return m
  }
  let 살린사진 = 0
  const 고치기 = (목록, 폰지도) => (Array.isArray(목록) ? 목록 : []).map((x) => {
    if (!x || x.id == null) return x
    const 옛 = 폰지도.get(String(x.id))
    if (!옛) return x
    const { 값, 살림 } = 사진되살리기(x, 옛)
    살린사진 += 살림
    return 값
  })
  const 판2 = {
    ...판,
    recipes: 고치기(판.recipes, 지도(폰백업.recipes)),
    diary: 고치기(판.diary, 지도(폰백업.diary)),
  }
  return { 판: 판2, 살린사진 }
}

// ☁️ **이 기기가 마지막으로 올린 뒤로 «안 올린 변경»이 있나** — 자동으로 받아도 되는지 가르는 잣대.
//   ⭐ 없다 = 이 기기엔 «잃을 게 0» → 다른 기기 것을 받아도 안전하다.
//      있다 = 두 기기가 각각 고쳤다 → ⛔자동으로 정하지 않는다. 사람이 고른다.
//   ⛔ 지문이 비어 있으면(이 기기가 한 번도 안 올렸다) «있다»로 나온다 — 폰에 쌓인 것을
//      한 번도 안 올린 채 클라우드로 덮는 게 제일 나쁜 사고라, 그쪽으로 기울여 둔다.
//   ⭐ 사진은 셈에 «안» 들어간다 — `문서로` 가 사진을 턴 뒤에 재기 때문이다.
//      그래야 「사진만 다른 것」이 자동 동기화를 영영 막지 않는다.
export function 안올린변경있나(백업) {
  const 옛 = 지문읽기()
  const 지금 = new Set()
  const 훑기 = (갈래, 목록) => {
    for (const x of Array.isArray(목록) ? 목록 : []) {
      if (!x || x.id == null) continue
      const 글 = 문서로(x)
      if (글.length > 한덩어리) continue // 애초에 못 올리는 것은 셈에 안 넣는다
      const 열쇠 = 갈래 + ':' + x.id
      지금.add(열쇠)
      if (옛[열쇠] !== 지문(글)) return true // 새로 생겼거나 바뀌었다
    }
    return false
  }
  if (훑기('recipes', 백업.recipes)) return true
  if (훑기('diary', 백업.diary)) return true
  // 🗑 지운 것도 «변경»이다 — 안 그러면 지운 게 클라우드에서 되살아난다
  // ⛔⛔ 단 `meta` 는 «레시피도 일기도 아니다» — 개수·시각을 담는 요약 문서다.
  //    이걸 같이 세면 **늘 「지운 게 있다」가 되어 자동 받기가 영영 안 돈다.**
  //    🧪 재현판 ㉓ 이 이걸 잡았다(2026-09-01) — 만들자마자 걸렸다.
  for (const 열쇠 of Object.keys(옛)) {
    if (!열쇠.startsWith('recipes:') && !열쇠.startsWith('diary:')) continue
    if (!지금.has(열쇠)) return true
  }
  return false
}

// 받은 판을 «방금 올린 것»으로 쳐서 지문을 맞춘다.
//   ⛔ 이게 없으면 받고 «난 다음»에 `안올린변경있나` 가 계속 참이 되어
//      두 번째부터 자동 받기가 영영 막힌다(＝창업자가 또 손으로 눌러야 한다).
function 지문맞추기(판, { 부분 = false } = {}) {
  // 🧩 [2026-09-07] «부분 받기»면 받은 편만 갱신한다.
  //   ⛔ 통째로 갈아끼우면 안 받은 편(＝안 바뀐 편)이 지문에서 사라져 「안 올린 것」으로 둔갑 →
  //      다음 올리기가 그걸 전부 다시 쓴다(쓰기 낭비) — 재현판 ⑫가 잡는다.
  const m = 부분 ? 지문읽기() : {}
  const 담기 = (갈래, 목록) => {
    for (const x of Array.isArray(목록) ? 목록 : []) {
      if (!x || x.id == null) continue
      const 글 = 문서로(x)
      if (글.length > 한덩어리) continue
      m[갈래 + ':' + x.id] = 지문(글)
    }
  }
  담기('recipes', 판.recipes)
  담기('diary', 판.diary)
  지문쓰기(m)
}

export async function 저절로받기(백업만들기) {
  try {
    if (!로그인해뒀나()) return { 했나: false, 왜: '로그인안함' }
    const { F, A, auth, db } = await 붙기()
    // ⏳ ⭐로그인 복원을 «기다린다» — 안 기다리면 앱을 켠 직후엔 늘 null 이다(위 머리주석)
    const 사람 = await 사람기다리기(auth, A)
    if (!사람) {
      await 못한것적기('못받음', '로그인안함')
      return { 했나: false, 왜: '로그인안함' }
    }

    const 문서 = await F.getDoc(F.doc(db, 'users', 사람.번호))
    if (!문서.exists()) return { 했나: false, 왜: '클라우드비었음' }
    const d = 문서.data() || {}

    // ⛔ 마지막으로 올린 게 «내 기기»면 받을 게 없다(내가 올린 걸 도로 받는 꼴)
    // ⭐⭐ **[2026-09-04] 「도장이 없다」를 «내가 마지막»으로 치지 않는다.**
    //   ⛔ 그 전엔 `!d.기기` 도 여기서 물러났다 — 그래서 **도장 없이 올라간 판은 아무도 못 받았다**
    //      (창업자 패드가 딱 그 상태였다 · 09:02 · 마지막 올린 기기 = 없음).
    //   ⭐ 「없다」는 «내가 올렸다»가 아니라 **«모른다»**다. 둘을 같게 다루면 안 된다.
    //      받기는 이제 «합치기»라 모르는 채로 받아도 **잃을 게 없다** → 모르면 «받아서 합친다».
    //   ⚠️ 값 = 읽기 한 번 더. 그리고 한 번 받고 나면 위 `올리기` 가 도장을 찍어 두 번 다시 안 온다.
    if (d.기기 && d.기기 === 내기기()) return { 했나: false, 왜: '내가마지막' }

    const 백업 = await 백업만들기()

    // ⛔⛔⛔ **[2026-09-04 · 여기가 9/1 사고가 난 자리다] 안전장치를 «바꿨다».**
    //   옛 판 = 「이 기기에도 안 올린 변경이 있으면 «받지 않는다»」.
    //     ⭐ 왜 그랬나 = 받기가 **통째로 덮어쓰기**라, 받는 순간 폰에만 있던 것이 사라진다.
    //        그래서 안전장치 «하나»로 막고 있었고, 2026-09-01 에 그게 뚫려 레시피가 사라졌다.
    //     ⛔ 그리고 그 막음이 창업자가 겪은 「패드에 반영이 안 된다」의 절반이었다 —
    //        양쪽이 조금씩 바뀌는 건 «늘 있는 일»이라 사실상 늘 멈춰 있었다.
    //   ✅ 새 판 = **덮지 않고 «합친다»**(`syncMerge`). 그러면 양쪽이 바뀌어도 잃을 게 없다.
    //     📌 안전장치를 더 조인 게 아니라 **실패의 «모양»을 바꿨다**(절대원칙 34).
    //   🛟 그래도 «맨몸»으로 가지 않는다 — 얹기 «전»에 되돌릴 벌을 뜨고(아래), 무엇이 오갔는지 남긴다.
    const 양쪽이바뀜 = 안올린변경있나(백업)

    // 📉 [2026-09-07] 바뀐 것만 — 지난번 받은 때(클라우드 시계)가 있고 지문도 있으면 그 «이후»만.
    //   ⛔ 지문이 비어 있으면(새 폰·앱 지웠다 깜) 통째로 — 안 그러면 옛 편이 «없는 것»으로 보인다.
    //   ⭐ 위에서 읽은 meta 문서를 넘겨 «다시 안 읽는다»(읽기 2→1).
    //   ⛔ meta 에 `st` 가 없으면(마지막에 올린 쪽이 «옛 판» 앱) 그 편들에도 st 가 없다 → 통째로.
    //      이 한 줄이 「옛 판이 올린 편은 자동으로 안 온다」는 구멍을 막는다(값 = 상대가 옛 판인 동안만 통째로).
    const 옛지문 = 지문읽기()
    const 이후 = (Object.keys(옛지문).length && 서버때로(d.st) != null) ? 마지막받은때읽기() : null
    const 받은판 = await 내려받기({ 이후, 메타문서: 문서 })
    if (!받은판) return { 했나: false, 왜: '클라우드비었음' }

    // 🛟🛟 **되돌릴 자리를 «먼저» 만든다.** 못 만들면 «아예 안 얹는다».
    //   ⛔ 돌아갈 자리 없이 남의 데이터를 건드리지 않는다 — 9/1 에 없던 것이 정확히 이것이다.
    const { 벌뜨기 } = await import('./syncUndo.js')
    const 벌 = await 벌뜨기(백업, { 기기: 내기기() })
    if (!벌?.됐나) {
      await 못한것적기('못받음', '되돌릴자리없음', { 기기: d.기기 || '' })
      return { 했나: false, 왜: '되돌릴자리없음', 자세히: 벌?.왜 || '' }
    }

    // 🪦 무덤 = 「지웠다」 표시. 이게 있어야 지운 것이 다른 기기에서 안 되살아난다.
    let 무덤 = []
    let 무덤읽음 = false
    // 🔢 무덤은 «창고가 붙어 있을 때만» 진짜 읽기 1건이다(안 붙었으면 스스로 삼키고 [] 를 준다 — 읽기 0).
    try { const G = await import('./syncGrave.js'); 무덤읽음 = G.붙었나(); 무덤 = await G.무덤읽기() } catch { /* 없으면 아무것도 안 지운다 */ }

    // 🔀 합치기 — ⛔여기서 «지우는 일»은 무덤이 시킬 때만 일어난다
    const { 합치기 } = await import('./syncMerge.js')
    // 🔎 「이 기기가 이 편을 고쳤나」 — 지문(마지막에 올린 내용)과 견준다.
    //   ⭐ 옛 데이터엔 «고친때»가 없어 시각으로 못 가른다. 그때 이 값이 답을 준다:
    //      지문과 같으면 «나는 안 고쳤다» → 받은 것이 더 최근. 다르면 «나도 고쳤다» → 내 것을 지킨다.
    //   ⛔ 이게 없으면 옛 데이터가 «영영» 안 바뀐다 = 창업자가 겪은 증상이 그대로 남는다.
    const 내가바꿨나 = (갈래, 편) => {
      if (!편 || 편.id == null) return false
      const 있던것 = 옛지문[갈래 + ':' + 편.id]
      if (있던것 === undefined) return true    // 올린 적 없다 = 이 기기에서 새로 생겼다
      return 있던것 !== 지문(문서로(편))
    }
    const 합친판 = 합치기({ 내것: 백업, 받은것: 받은판, 무덤, 내가바꿨나 })
    // 📷 사진은 클라우드에 없다 → 폰 것을 그 자리에 되돌린다(합치기가 못 챙긴 자리까지)
    const { 판, 살린사진 } = 사진살려합치기(합친판, 백업)

    받았다표시()   // ⭐ 가져왔다 → 이제부터 저절로 올려도 안전하다(안전장치 ②)

    // ⬆️⬆️ **[2026-09-04 · 창업자 실물이 잡았다] 받아서 합쳤으면 «이어서 올린다».**
    //   📮 창업자 = 폰→패드는 왔는데 패드→폰은 *"아직 감감무소식.."*
    //   ⛔⛔ 왜 = 안전장치 ①(`cloud.js` 위쪽)이 「마지막에 올린 게 내 기기가 아니면 안 올린다」라
    //      **받은 기기는 도장을 못 받아 영영 자기 것을 못 올린다.** 물이 한 방향으로만 흘렀다.
    //   ⭐⭐ 그 안전장치를 «푸는» 게 아니다 — 그건 «덮어쓰기가 무서워서» 있는 것인데,
    //      **지금 손에 든 `판` 은 양쪽을 합친 것**이라 덮어도 잃을 게 없다.
    //      그래서 조건을 «합친 «직후»»로 못 박아 그 자리에서만 올린다(절대원칙 34 — 모양을 바꾼다).
    //   ⭐ 올리고 나면 도장이 이 기기로 넘어가 → **다음엔 상대가 받는다.** 그렇게 주고받는 모양이 된다.
    //   ⛔ 올리는 건 «방금 얹은 판»이다 — 옛 백업을 올리면 방금 받은 것이 도로 지워진다.
    //   ⚠️ 실패해도 «되물리지 않는다» — 받기는 이미 끝났고 되돌릴 벌도 있다.
    //      못 올리면 다음에 앱을 켤 때 다시 올라간다(그때는 안전장치 ①이 이 기기를 막지 않는다).
    //   📊 값 = 왕복 한 번마다 쓰기 한 묶음. 창업자 기기 둘이면 하루 6회쯤이다.
    //      ⛔ 전체 공개 전에 `syncPull`(바뀐 것만)을 붙일 것 — 1만 명이면 하루 3만 쓰기로 무료치를 넘는다.
    // ⛔⛔ **[2026-09-04 · 여기서 되올리지 «않는다»]**
    //   앞 판(v12.46)은 여기서 바로 올렸다. 그런데 그러면 «판을 얹기 «전»에» 네트워크를 한 번 더 타서
    //   그 사이에 유저가 담은 것이 얹기에 지워진다(창업자 = *"보관함에서 금방 사라져버려"*).
    //   ✅ 올리는 일은 **얹은 «뒤»에** 부르는 쪽이 한다(App.jsx) — 순서가 「받기 → 얹기 → 올리기」다.

    // 🔑🔑 **[2026-09-04 · 오늘의 뿌리] 지문은 «클라우드가 가진 것»이다 — «내가 가진 것»이 아니다.**
    //   ⛔⛔ 그 전엔 「지문맞추기(합친 판)」이었다. 합친 판엔 **클라우드에 없는 내 것도 들어 있다.**
    //      그걸 「올렸다」로 적으니 다음 올리기가 «바뀐 것 없음»으로 건너뛰어
    //      **폰 262 / 클라우드 260 이 «영원히» 안 맞았다**(창업자 실물 2026-09-04).
    //   ✅ 방금 «내려받은 것»이 곧 클라우드의 내용이다 — 그걸 그대로 지문으로 삼는다.
    //      그러면 내 것 중 클라우드에 없는 편은 «안 올린 것»으로 남아 다음 올리기가 올린다.
    //   ⭐ 읽기를 더 쓰지 않는다 — 방금 받은 것을 쓰는 것뿐이다.
    지문맞추기(받은판, { 부분: !!받은판._부분인가 })
    // 🕒 서버가 준 때만 적는다 — 안 주면(옛 판 meta) «갱신하지 않는다». 엉뚱한 값을 적으면 그 뒤로 계속 어긋난다.
    if (받은판._서버때 != null) 마지막받은때쓰기(받은판._서버때)
    const 되올림 = 0
    const 되올리며읽음 = 0

    const 받은편수 = (받은판.recipes || []).length
    const 결과 = {
      했나: true, 왜: '됨', 판, 살린사진, 벌: 벌.id, 양쪽이바뀜,
      레시피: (판.recipes || []).length, 일기: (판.diary || []).length, 언제: d.at || '',
    }
    // 📜📊 기록과 계기판 — ⛔둘 다 «곁다리»라 실패해도 동기화를 멈추지 않는다(스스로 삼킨다)
    try {
      const [L, M] = await Promise.all([import('./syncLog.js'), import('./syncMeter.js')])
      // ⭐ «되올린 것»도 같이 적는다 — 그래야 화면에서 «주고받았다»가 읽힌다
      await L.적기({ 한일: '받음', 기기: d.기기 || '', 받은것: 받은편수, 합친것: 결과.레시피, 올린것: 되올림 })
      // 🔢 읽기 = meta 1 ＋ 레시피·일기 문서들. 지금은 «통째로» 읽으므로 그만큼 센다.
      //    ⏳ `syncPull`(바뀐 것만)을 붙이면 이 수가 확 준다 — 계기판이 그 효과를 «숫자로» 보여준다.
      // ⛔ meta 문서를 «두 번» 읽는다 — 저절로받기 맨 위에서 한 번(기기 확인), 내려받기 안에서 또 한 번.
      //    🧪 [2026-09-04] 판이 「계기판 2건 vs 진짜 3건」으로 잡았다. 틀린 계기판은 감보다 나쁘다.
      //    ⏳ 그 두 번을 한 번으로 줄이는 건 «바뀐 것만 읽기»를 붙일 때 같이 한다(syncPull).
      // 🔢 [2026-09-07] meta 1 ＋ 받은 편 ＋ 무덤 1(읽었으면). 이제 meta 는 «한 번»만 읽는다.
      await M.세기({ 읽기: 1 + 받은편수 + (받은판.diary || []).length + (무덤읽음 ? 1 : 0) + 되올리며읽음 })
    } catch { /* 곁다리 */ }
    return 결과
  } catch (e) {
    // 인터넷이 없거나 잠깐 안 될 때 — 조용히. 다음에 켤 때 또 해 본다.
    await 못한것적기('못함', '인터넷', { 기기: (e && e.code) || '' })
    return { 했나: false, 왜: '인터넷', 탈: (e && e.code) || '' }
  }
}

// 🧪 재현판 전용 — `scripts/_repro-클라우드동기화-0821.mjs`
//
// ⭐ 왜 문을 하나 낸다 = **진짜 파이어베이스 없이** 올리기·내려받기를 통째로 돌려보기 위해서다.
//    가짜 창고를 물려 두면 «묶어 쓰기 · 지운 것 지우기 · 바뀐 것만 쓰기 · 개수 세기»가 전부 실제로 돈다.
//    ⛔ 이 문이 없으면 잴 수 있는 게 「글자 바꾸기」뿐이고, 버그는 늘 그 «바깥»에 있다.
// ⛔ 앱 코드는 이 둘을 부르지 않는다.
export function _가짜창고물리기(것) { 붙은것 = 것 }
export const _내부 = { 사진털기, 문서로, 이름으로, 지문, 메타칸, 한덩어리, 묶음, 묶음바이트, 묶어쓰기, 사진되살리기, 사진살려합치기, 지문맞추기 }
