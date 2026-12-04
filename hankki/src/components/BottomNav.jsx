import Icon from './Icon'
import { useStore } from '../store'
import { pantryExpiryCount } from '../pantryExpiry'

// 검색 탭은 뺐다 — 홈 상단 검색창이 검색 화면으로 바로 데려가 준다.
// 그 자리엔 앱의 핵심 동작인 '가져오기'를 넣고, 채운 원으로 눈에 띄게 강조한다.
// '일지' 탭은 레시피 탭(요리 기록 세그먼트)으로 합쳤다 — 레시피와 기록이 한 곳에.
// '설정'은 하단 탭에서 뺐다 — 홈 상단 톱니(예전 Inbox 자리)가 설정으로 감. 그 자리에 바이럴 핵심인 '레꾸자랑'을 넣는다.
// 이름 '레꾸자랑' = 내가 꾸민 표지(레꾸=레시피 꾸미기, 브랜드 단어) 자랑. 탭 주인공이 꾸민 표지라 카드자랑→레꾸자랑(창업자 확정).
// 📔 「한끼 일기」를 하단바에 (창업자 2026-08-07
//    *"맨 아래 바에 한끼일기도 넣자. 일기쓰려면 레시피에서 한끼일기 또 들어가야 하니까"*)
//
// ✅ **여섯으로 확정** (창업자 2026-08-07 *"여섯개 다 넣자"* — 두 안을 실물로 견주고 고른 것)
//    · 후보 A = 여섯 (가져오기 그대로 ＋ 일기)      ← 채택
//    · 후보 B = 다섯 (가져오기를 홈으로 빼고 일기)   ← 탈락
//
// ⭐ 왜 여섯인가 —
//   ⑴ **「가져오기」를 어느 탭에서든 누를 수 있는 값이 크다.** 레시피가 없으면 우리 앱은 아무것도 못 한다.
//      B 안이면 홈으로 갔다 와야 한다(홈 맨 위에 「＋ 가져오기」가 있긴 하다).
//   ⑵ 📏 실측(`_measure-하단바.mjs`) — 여섯이어도 «들어간다»:
//      한 칸 320px폰 64→53.3 · 360px 72→60 · 412px 82→68.7
//      제일 긴 글자 「가져오기」 42px → 제일 좁은 폰에서도 11.3px 남는다(손가락 최소 44px 도 넘는다)
//   ⑶ 여섯인데 **「5＋1」로 읽힌다** — 가져오기만 파란 원이라 눈이 그것을 따로 센다.
//
// ⛔ 문서의 *"하단 탭 5개가 이미 꽉 찼고"*(`docs/리텐션-설계원칙-2026-07-30.md` 188줄)는
//    **숫자로는 틀렸다** — 재보고 알았다. 그 줄을 근거로 새 탭을 막지 말 것.
// ⛔⛔ **다만 일곱은 안 된다** — 45.7px 이라 손가락 최소 44px 에 아슬아슬하다.
//    다음에 탭을 더 넣고 싶으면 «무엇과 바꿀지»를 먼저 정한다.
const ITEMS = [
  { key: 'home', label: '홈', icon: 'home' },
  // 🧭 [2026-08-22] 안내코치 첫 단계(*"레시피 가져오기 · 여기서 시작!"*)가 **이 단추**를 짚는다.
  //    ⛔ 전엔 홈 상단바의 「＋ 가져오기」를 짚었는데, 창업자 판정으로 그게 빠졌다(중복이었다).
  //    ⭐ 오히려 낫다 — 이 단추는 «어느 탭에서든» 있어서 코치가 허공을 가리킬 일이 없다.
  { key: 'import', label: '가져오기', icon: 'plus', action: true },
  { key: 'myrecipes', label: '레시피', icon: 'bookmark' },
  // 📔 「한끼 일기」 (창업자 *"일기쓰려면 레시피에서 한끼일기 또 들어가야 하니까"*)
  //    ⭐ 새 화면이 아니다 — 레시피 화면을 `initView='log'` 로 열 뿐이다(달력·목록이 거기 있다).
  { key: 'log', label: '일기', icon: 'diary' },
  { key: 'shop', label: '장보기', icon: 'cart' },
  // 🧊 [2026-12-04 창업자 「레꾸자랑탭을 없애고, 레시피 화면에서 바로 공유」] 레꾸자랑 자리 → 냉장고(냉장고 ＋ 가계부)
  { key: 'fridge', label: '냉장고', icon: 'fridge' },
]

// 🧭 안내코치가 짚을 자리 — 탭 키 → 코치 앵커 이름.
//    ⛔ 전엔 삼항연산자를 이어 붙여 썼는데, 탭이 늘 때마다 그 줄을 고쳐야 해서 «한 번 빠뜨렸다» —
//       2026-08-08 창업자 지적 *"안내코치에도 한끼일기 넣어야 하지 않아?"*. 일기 탭은 v9.94 에 생겼는데
//       코치는 v8.60 것 그대로라 **탭은 있는데 아무도 안 짚어주는 상태**였다.
//    📌 표로 두면 «빠뜨린 것»이 눈에 보인다.
const COACH_ANCHOR = { log: 'nav-diary', shop: 'nav-shop', fridge: 'nav-fridge' }

export default function BottomNav({ active, onChange, onImport }) {
  // 🔴 장보기 탭 점 — 냉장고에 유통기한 임박(D-3 이내)·지난 재료가 있으면 카트 아이콘에 점 하나 (창업자 확정 2026-09-06)
  //    ⛔ 글자·숫자는 여기 안 붙인다 — 홈은 그대로, «무엇»은 장보기 화면의 「냉장고 ②」와 재료함 D-칩이 말한다.
  //    닫기 없음 = 재료가 냉장고에 남아 있는 동안 켜져 있다(지우면 꺼진다).
  const { pantry } = useStore()
  const expN = pantryExpiryCount(pantry)
  return (
    <nav className="bottom-nav">
      {ITEMS.map((it) => {
        if (it.action) {
          return (
            <button
              key={it.key}
              className="nav-item nav-item-import press"
              data-coach="import"
              onClick={onImport}
              aria-label="가져오기"
            >
              <span className="nav-import-circle">
                <Icon name={it.icon} size={22} color="#fff" stroke={2.5} />
              </span>
              <span style={{ color: 'var(--brown)', fontWeight: 700 }}>{it.label}</span>
            </button>
          )
        }
        const on = active === it.key
        return (
          <button
            key={it.key}
            className="nav-item press"
            data-coach={COACH_ANCHOR[it.key]}
            onClick={() => onChange(it.key)}
            aria-current={on ? 'page' : undefined}
          >
            <span className="nav-icon-wrap">
              <Icon
                name={it.icon}
                size={23}
                stroke={on ? 2 : 1.6}
                color={on ? 'var(--brown)' : 'var(--text-sub)'}
              />
              {/* ⛔ aria-label 을 붙이면 탭의 «이름»이 「장보기 유통기한 임박…」이 돼서 재현판들의 '장보기' 찾기가 다 깨진다(실측) → 장식으로 */}
              {it.key === 'fridge' && expN > 0 && <span className="nav-dot" data-testid="pantry-exp-dot" aria-hidden="true" />}
            </span>
            <span style={{ color: on ? 'var(--brown)' : 'var(--text-sub)', fontWeight: on ? 700 : 500 }}>
              {it.label}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
