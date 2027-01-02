import { useState, useEffect, useRef } from 'react'
import { useStore } from '../store'
import { 식비열림, 식비적음, 식비예산정함, 식비가게열림 } from '../stats'
import { todayKST } from '../today'
import { useNav } from '../App'
import { useModalBack } from '../useBackHandler'
import Portal from '../components/Portal'
import Icon from '../components/Icon'
import { openExternal, 새기능 } from '../utils'
import { 위젯있나 } from '../widget'

// 💰💰 식비 «보는 곳» — 장보기 탭 셋째 칸 (2026-09-17 시제품 · hold · ⏳창업자 판정 전)
//
//   📮 창업자 = *"주단위로 계획하는거랑 …"* · *"통계보기랑 외식적고 이런 것들"*
//   🔒 설계 관문 통과 2026-09-17 21:3x (1차 주 잣대·빈 화면 / 2차 X 는 묻고 지움·월요일 시작 / 3차 최근 8주만)
//
//   ⭐⭐ **잣대는 «주»다** — 창업자 2026-09-17 *"주단위로 계획하는거"*.
//      장 보는 리듬이 주 단위라, 마트 가기 «직전»에 쓸모있는 말은 「이번 달 32만 썼다」가 아니라
//      **「이번 주 8만 중 3만 남았다」** 이기 때문이다. 달은 아래에 작게만 둔다.
//
//   ⛔⛔ **「집밥 한 끼에 얼마」는 안 그린다** (창업자 2026-09-17 *"계산이 되는 건지? 멘트가 맞는건지"*)
//      장 본 걸론 아침·간식·도시락도 먹는데 분모(「만들었어요」 누른 수)는 저녁 몇 번뿐이라 **늘 부푼다**.
//      ✅ 대신 **「하루 식비」**(합 ÷ 날수)만 쓴다 — 적은 숫자로만 나오는 값이라 안 틀린다.
//
//   ⛔ 숫자는 **적은 것만**으로 셈한다. 안 적은 장보기는 0 이 아니라 «모르는 것»이라 조르지 않고 그냥 뺀다.

const 돈 = (n) => (n || 0).toLocaleString('ko-KR')

// 📅 날짜 계산 — ⛔「오늘」은 여기서 만들지 않는다. 절대원칙 27 = `src/today.js` 의 todayKST() 한 곳뿐.
//    (2026-09-17 에 여기서 직접 만들었다가 `check-kst` 게이트가 잡았다 — 게이트가 값을 했다)
const 오늘 = () => todayKST()
// 🗓 'YYYY-MM-DD' 에 며칠을 더한다(빼면 음수) — 이미 만들어진 «날짜 글자»를 옮기는 것이라 시간대와 무관하다.
function 며칠뒤(날짜, n) {
  const d = new Date(날짜 + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
// 📅 그 날짜가 든 주의 «첫날» — 기본 월요일. 📅 [2026-09-20 창업자] 시작 요일을 고를 수 있다(store.foodBudget.wstart · 0=일…6=토)
//   주는 늘 7일이라 달과 달리 예외가 없다(끝 = 첫날+6).
function 주의첫날(날짜 = 오늘(), 시작요일 = 1) {
  const 요일 = (new Date(날짜 + 'T00:00:00Z').getUTCDay() - 시작요일 + 7) % 7
  return 며칠뒤(날짜, -요일)
}
// 🗓 [2027-01-02 창업자 「2주에 얼마 이런거」 · 「본인이 간단입력으로 기간 금액정하게」] 「주」 칸을 «내가 정한 기간»으로도 본다
//   foodBudget.wa = 시작한 날 · wl = 며칠(1~60). 없으면 여태처럼 한 주. ⭐ 끝나면 같은 길이로 저절로 이어진다.
//   ⛔ 갤럭시 ShoppingWidget.spanFrom · 아이폰 WidgetBox.spans 와 같은 셈이다 — 같이 고친다.
const 내기간 = (예산) => (예산?.wl >= 1 && 예산.wl <= 60 && /^20\d\d-\d\d-\d\d$/.test(예산.wa || '') ? 예산.wl : 0)
const 날수 = (부터, 까지) => Math.round((Date.parse(까지) - Date.parse(부터)) / 86400000) + 1
const 묶음첫날 = (날짜, 시작요일, 예산) => {
  const n = 내기간(예산)
  return n ? 며칠뒤(예산.wa, Math.floor((날수(예산.wa, 날짜) - 1) / n) * n) : 주의첫날(날짜, 시작요일)
}
const 길이말 = (n) => (!n || n === 7 ? '주' : n % 7 ? `${n}일` : `${n / 7}주`)   // 「이번 주」 · 「이번 2주」 · 「이번 10일」
const 요일글 = ['일', '월', '화', '수', '목', '금', '토']
const 날보기 = (s) => `${Number(s.slice(5, 7))}.${Number(s.slice(8, 10))}`
const 요일보기 = (s) => '일월화수목금토'[new Date(s + 'T00:00:00Z').getUTCDay()]

// 📅 달 첫날·끝날 (KST 날짜 글자만 다룬다)
//   📅📅 [2026-09-20 창업자] *"나는 보통 9월 13일-10월 12일 이렇게 계산하거든? 근데 우리앱은 … 정해져있어"*
//   ⭐ 「달」은 «시작일»(store.foodBudget.start · 1~28 · 기본 1)부터 다음 시작일 «하루 전»까지다.
//      시작일 13 → 9/13~10/12 · 1/13~2/12 · 2/13~3/12 — 끝은 저절로라 달 길이와 무관하다(창업자 물음 *"31일인 달이랑 30일 달"*).
//   ⛔ 29~31 은 store 가 안 받는다(2월에 없다). 시작일 1 이면 예전 그대로(1일~말일).
const 두자리 = (n) => String(n).padStart(2, '0')
// 그 날짜가 든 «달 구간»의 첫날 — 오늘이 시작일보다 앞이면 지난달 시작일이 첫날이다
function 달첫날(날짜, 시작일 = 1) {
  const [y, m, d] = 날짜.split('-').map(Number)
  const t = new Date(Date.UTC(y, m - 1, 1))
  if (d < 시작일) t.setUTCMonth(t.getUTCMonth() - 1)
  return `${t.getUTCFullYear()}-${두자리(t.getUTCMonth() + 1)}-${두자리(시작일)}`
}
// 그 구간의 끝날 = 다음 시작일 하루 전 (첫날을 넣는다)
function 달끝날(첫날) {
  const [y, m] = 첫날.split('-').map(Number)
  const t = new Date(Date.UTC(y, m - 1, Number(첫날.slice(8, 10))))
  t.setUTCMonth(t.getUTCMonth() + 1); t.setUTCDate(t.getUTCDate() - 1)
  return t.toISOString().slice(0, 10)
}
const 달보기 = (s) => `${Number(s.slice(5, 7))}월`   // 시작일이 13이면 「9월」= 9/13~10/12 (구간 날짜는 옆에 같이 찍힌다)

export default function FoodCostView() {
  const store = useStore()
  const nav = useNav()
  const [적기, set적기] = useState(null)  // null | 'out' | 'shop'
  // 📊 식비 칸을 «열었다» — 이 판은 view==='cost' 일 때만 붙으니(ShopScreen) 붙는 순간이 곧 연 순간이다
  useEffect(() => { 식비열림() }, [])
  // 📱 아이폰 위젯의 「적기」로 들어왔으면 적는 판까지 편다 (2026-12-30)
  useEffect(() => {
    const 펴기 = () => { try { const 할 = sessionStorage.getItem('hankki:costAdd'); sessionStorage.removeItem('hankki:costAdd'); if (할 === 'span') { set적기(null); set기간정하기(true) } else if (할) set적기('out') } catch { /* noop */ } }
    펴기(); window.addEventListener('hankki:costAdd', 펴기); return () => window.removeEventListener('hankki:costAdd', 펴기)
  }, [])
  const [지울것, set지울것] = useState(null)
  const [고칠것, set고칠것] = useState(null)  // ✏️ 창업자 2026-09-18 «저기도 수정가능하게»
  const [예산고치기, set예산고치기] = useState(false)
  // 📅📅 [2026-09-17 창업자] *"주별 월별로도 통계 볼수있어? 아님 날짜를 며칠부터 며칠까지 정해서도?"* → 셋 다 된다.
  //   ⭐ 기본은 «주» — 장 보는 리듬이 주라서다. 달·기간은 눌러서 바꾼다.
  //   ⛔ 기록은 «전부» 남아 있다. 여기 8칸·12칸은 «보여주는 범위»일 뿐이다(5년이 쌓여도 안 지운다).
  const [잣대, set잣대] = useState('week')   // day | week | month | range
  const 시작일 = Math.min(28, Math.max(1, Number(store.foodBudget?.start) || 1))   // 📅 달 시작일(1~28)
  const [기간정하기, set기간정하기] = useState(false)   // 📅 달·주를 한 창에서 — 앱도 위젯도 같은 창(창업자 2026-12-31)
  const 주시작 = [0, 1, 2, 3, 4, 5, 6].includes(Number(store.foodBudget?.wstart)) ? Number(store.foodBudget.wstart) : 1   // 📅 주 시작 요일(기본 월)
  const [기간, set기간] = useState(() => ({ 부터: 며칠뒤(todayKST(), -29), 까지: todayKST() }))

  const 줄들 = store.foodCost || []

  // 🗓 지금 보는 구간 — 잣대에 따라 갈린다
  const 달첫 = 달첫날(오늘(), 시작일), 주첫 = 묶음첫날(오늘(), 주시작, store.foodBudget), 내길이 = 내기간(store.foodBudget), 길이 = 내길이 || 7
  const 주말 = 길이말(내길이)
  const 구간들 = {
    day: { 부터: 오늘(), 까지: 오늘(), 이름: '오늘' },
    week: { 부터: 주첫, 까지: 며칠뒤(주첫, 길이 - 1), 이름: `이번 ${주말}` },
    month: { 부터: 달첫, 까지: 달끝날(달첫), 이름: '이번 달' },
    range: { 부터: 기간.부터 <= 기간.까지 ? 기간.부터 : 기간.까지, 까지: 기간.부터 <= 기간.까지 ? 기간.까지 : 기간.부터, 이름: '고른 기간' },
  }
  const 구간 = 구간들[잣대]
  const 한덩이 = 잣대 === 'range' || 잣대 === 'day'   // 그 날짜만 본다 — 예산도 견줄 지난 칸도 없다
  const 합 = (g) => 줄들.reduce((s, e) => (e.d >= g.부터 && e.d <= g.까지 ? s + e.won : s), 0)

  const 구간줄 = 줄들.filter((e) => e.d >= 구간.부터 && e.d <= 구간.까지)
  const 주합 = 구간줄.reduce((s, e) => s + e.won, 0)
  const 장보기합 = 구간줄.filter((e) => e.k === 'shop').reduce((s, e) => s + e.won, 0)
  const 외식합 = 주합 - 장보기합

  // 📊 막대 — 주면 8주, 달이면 12달. ⛔5년치를 매번 훑지 않는다(관문 3차).
  const 칸들 = []
  if (잣대 === 'month') {
    const 이번첫 = 달첫날(오늘(), 시작일)
    for (let i = 11; i >= 0; i--) {
      const d = new Date(이번첫 + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() - i)   // 시작일이 같으니 달만 뺀다(1~28 이라 안 밀린다)
      const 첫 = d.toISOString().slice(0, 10)
      칸들.push({ 첫, 끝: 달끝날(첫), 이름: 달보기(첫) })
    }
  } else {
    for (let i = 7; i >= 0; i--) {
      const 첫 = 며칠뒤(주첫, -길이 * i)
      칸들.push({ 첫, 끝: 며칠뒤(첫, 길이 - 1), 이름: `${날보기(첫)}~` })
    }
  }
  const 여덟주 = 칸들.map((c) => ({ ...c, 합: 줄들.filter((e) => e.d >= c.첫 && e.d <= c.끝).reduce((s, e) => s + e.won, 0) }))
  const 지난주합 = 여덟주[여덟주.length - 2]?.합 || 0
  const 쓴주 = 여덟주.filter((w) => w.합 > 0)
  const 주평균 = 쓴주.length ? Math.round(쓴주.reduce((s, w) => s + w.합, 0) / 쓴주.length) : 0
  const 제일큰주 = Math.max(1, ...여덟주.map((w) => w.합))
  // ⛔⛔ [2026-09-17 창업자 실물] 첫 주엔 «견줄 것이 없다» — 그런데도 「지난주 없음」·「주 평균 134,000원」이 떴다.
  //    한 주뿐인데 「평균」이라고 말하면 그건 평균이 아니라 «같은 수를 두 번» 보여주는 것이다(거짓말에 가깝다).
  //    ✅ 그래서 쓴 주가 «둘 이상»일 때만 견주기 줄과 8주 막대를 그린다. 그 전엔 조용히 숨긴다.
  const 견줄만한가 = 쓴주.length >= 2
  // 💰 지금 잣대에 맞는 예산 — 주면 주 예산, 달이면 달 예산. 「날짜 고르기」엔 예산이 없다.
  const 예산 = 잣대 === 'month' ? (store.foodBudget?.m || 0) : (store.foodBudget?.w || 0)

  // 🍚 하루 식비 = 「기록이 있는 날」 기준. ⛔안 적은 날을 0 으로 세면 값이 반토막 난다.
  const 최근28 = 며칠뒤(오늘(), -27)
  const 최근줄 = 줄들.filter((e) => e.d >= 최근28)
  const 적은날수 = new Set(최근줄.map((e) => e.d)).size
  const 하루 = 적은날수 >= 7 ? Math.round(최근줄.reduce((s, e) => s + e.won, 0) / 28) : null

  if (!줄들.length) {
    return (
      <div className="fc-empty">
        <div className="fc-empty-t">아직 적은 식비가 없어요</div>
        <div className="fc-empty-s">장보기에서 재료 옆에 <b>값</b>을 적으면 여기 모여요</div>
        <button className="press fc-out-btn" onClick={() => set적기('out')}>외식·배달 적기</button>
        {적기 && <적기시트 갈래={적기} 닫기={() => set적기(null)} store={store} nav={nav} />}
        {기간정하기 && <기간시트 달={시작일} 주={주시작} 닫기={() => set기간정하기(false)} store={store} nav={nav} />}
      </div>
    )
  }

  return (
    <div className="fc">
      {/* 📅 한눈에 셋 — 창업자 2026-12-31 「지금 가계부 설정이좀 헷갈리고 어려워」 → 「시안대로 만들어줘」 (design/가게줄시안-2612/가계부-쉬운설정-시안.png)
            ⭐ 위젯과 같은 셋(오늘 · 이번 주 · 이번 달). 숫자 밑에 언제부터 언제까지인지 늘 적는다. 누르면 아래가 그 칸으로 바뀐다.
            ⭐ 달 시작일 · 주 시작 요일은 「바꾸기」 한 창에서 — 위젯에서 바꿔도 여기 들어온다. */}
      <div className="fc-top">
        <div className="fc-tiles">
          {['day', 'week', 'month'].map((v) => {
            const g = 구간들[v], 글 = 돈(합(g))
            return (
              <button key={v} className={`press ${잣대 === v ? 'on' : ''}`} aria-pressed={잣대 === v} onClick={() => set잣대(v)}>
                <span>{g.이름}</span>
                <b style={{ fontSize: `min(18px, calc(96cqi / ${(글.split("").reduce((s, c) => s + (c === "," ? 0.35 : 0.66), 1.05)).toFixed(2)}))` }}>{글}원</b>{/* 칸 너비에 맞춰 줄어든다 — 글꼴이 넓어도 안 넘친다(2026-12-31 배포 서버 글꼴에서 넘쳤다) */}
                <small>{v === 'day' ? 달일(g.부터) : `${날보기(g.부터)} ~ ${날보기(g.까지)}`}</small>
              </button>
            )
          })}
        </div>
        <button className="press fc-set" onClick={() => set기간정하기(true)}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6.5 5h11a3 3 0 0 1 3 3v9.5a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM3.5 10h17M8 2.8v4M16 2.8v4" /></svg><span>기간 바꾸기</span>
        </button>

        {잣대 === 'range' && (
          <>
            <div className="fc-range">
              <input type="date" aria-label="언제부터" value={기간.부터} max={오늘()} onChange={(e) => set기간((g) => ({ ...g, 부터: e.target.value }))} />
              <span>~</span>
              <input type="date" aria-label="언제까지" value={기간.까지} max={오늘()} onChange={(e) => set기간((g) => ({ ...g, 까지: e.target.value }))} />
            </div>
            <div className="fc-v">{돈(주합)}<em>원</em></div>
          </>
        )}
        {/* 💰💰 [2026-09-18 창업자 *"이번주 식비를 20만원안에서 살기를 했어. 남은 돈 보는 것도 정할 수 있어??"*]
              ⛔ 넘어도 빨강으로 나무라지 않는다 — 주황 한 단계 ＋ 「12,000원 더 썼어요」(설계 관문 2차).
              ⛔ 오늘·고른 날짜엔 예산이 없다 — 견줄 예산이 없다. */}
        {!한덩이 && 예산 > 0 && (
          <>
            <div className={`fc-bud ${주합 > 예산 ? 'over' : ''}`}>
              <i style={{ width: `${Math.min(100, Math.round((주합 / 예산) * 100))}%` }} />
            </div>
            <div className="fc-bud-s">
              <b>{주합 > 예산 ? `${돈(주합 - 예산)}원 더 썼어요` : `${돈(예산 - 주합)}원 남았어요`}</b>
              <button className="press" onClick={() => set예산고치기(true)}>예산 {돈(예산)}원 · 고치기</button>
            </div>
          </>
        )}
        {견줄만한가 && !한덩이 && (
          <div className="fc-ref">
            {지난주합 > 0 && <span>지난 {잣대 === 'month' ? '달' : 주말} <b>{돈(지난주합)}원</b></span>}
            <span>{잣대 === 'month' ? '달' : 주말} 평균 <b>{돈(주평균)}원</b></span>
          </div>
        )}
        <div className="fc-more">
          {!한덩이 && !예산 && <button className="press fc-bud-new" onClick={() => set예산고치기(true)}>{잣대 === 'month' ? '이번 달 예산 정하기' : 새기능() ? '기간과 예산 정하기' : `이번 ${주말} 예산 정하기`}</button>}
          {/* ↩︎ 막대를 눌러 들어왔을 때 돌아가는 길 — 없으면 유저가 날짜를 손으로 되돌려야 한다 */}
          {잣대 === 'range'
            ? <button className="press fc-back" onClick={() => set잣대('week')}>{구간들.week.이름}로 돌아가기</button>
            : <button className="press fc-pick" onClick={() => set잣대('range')}>다른 날짜 보기</button>}
        </div>
      </div>

      {/* 🥕🍜 갈래 둘 — 막대가 한 색이 될 수 있어 «숫자를 같이» 적는다(관문 2차) */}
      <div className="fc-ratio">
        <div className="fc-bar">
          {장보기합 > 0 && <i className="a" style={{ width: `${Math.round((장보기합 / Math.max(1, 주합)) * 100)}%` }} />}
          {외식합 > 0 && <i className="b" style={{ width: `${Math.round((외식합 / Math.max(1, 주합)) * 100)}%` }} />}
        </div>
        <div className="fc-ratio-s">
          <span><b className="dot a" />장보기 {돈(장보기합)}원</span>
          <span><b className="dot b" />외식·배달 {돈(외식합)}원</span>
        </div>
      </div>

      <div className="fc-two">
        <div className="fc-half">
          <div className="fc-hk">하루 식비</div>
          {하루 ? <div className="fc-hv">{돈(하루)}<em>원</em></div> : <div className="fc-hwait">일주일 적으면 나와요</div>}
          {하루 && <div className="fc-hs">최근 4주로 셈했어요</div>}
        </div>
        {/* 📊 8주 막대 — 쓴 주가 하나뿐이면 나머지 일곱은 납작한 선이라 «허전하기만» 하다(창업자 실물 2026-09-17) */}
        {견줄만한가 && (
          <div className="fc-half">
            <div className="fc-hk">{잣대 === 'month' ? '12달' : 내길이 ? `${길이 === 7 ? '1주' : 주말}씩` : '8주'} 흐름</div>
            {/* 👆 [2026-09-17 창업자 *"8주흐름은 누르면 자세히 보여??"*] → 누르면 그 칸만 본다.
                  ⭐ 「기간」 잣대로 바꿔 그 주(달)의 시작·끝을 넣는다 — 화면 하나로 끝나고 새 화면을 안 만든다.
                  ⛔ 빈 칸은 눌러도 소용없다(볼 게 없다) — 눌리지 않게 막는다. */}
            <div className="fc-weeks">
              {여덟주.map((w, i) => (
                <button key={w.첫} type="button" disabled={!w.합}
                  className={`press ${i === 여덟주.length - 1 ? 'now' : ''}`}
                  aria-label={`${w.이름} ${돈(w.합)}원 자세히`}
                  onClick={() => { set기간({ 부터: w.첫, 까지: w.끝 }); set잣대('range') }}>
                  {/* 💵 [2026-09-17 창업자 *"그래프아래 아무것도 안적혀있어서"*] — 막대만 있으면 «무엇을 보는지» 모른다.
                        ⭐ 만원 단위로 줄여 적는다(41,000 → 4). 여덟 칸에 여섯 자리를 넣으면 뭉개진다. */}
                  <em>{w.합 ? Math.round(w.합 / 10000) : ''}</em>
                  <i style={{ height: `${Math.max(3, Math.round((w.합 / 제일큰주) * 34))}px` }} />
                  <span>{잣대 === 'month' ? w.이름.replace('월', '') : Number(w.첫.slice(8, 10))}</span>
                </button>
              ))}
            </div>
            <div className="fc-hs">{잣대 === 'month' ? '달' : 내길이 ? '시작한 날' : `${요일글[주시작]}요일 날짜`} · 만원 · 누르면 그 {잣대 === 'month' ? '달' : 주말}만 봐요</div>
          </div>
        )}
      </div>

      <button className="press fc-out-btn" onClick={() => set적기('out')}>외식·배달 적기</button>

      {/* 📜 적은 줄 — 주(달)마다 묶는다. 「기간」을 고르면 그 안만 한 덩이로 본다. */}
      {(한덩이 ? [{ 첫: 구간.부터, 끝: 구간.까지, 합: 주합 }] : 여덟주.slice().reverse()).map((w) => {
        const 끝 = w.끝
        const 안 = 줄들.filter((e) => e.d >= w.첫 && e.d <= 끝).sort((a, b) => (a.d < b.d ? 1 : -1))
        if (!안.length) return 한덩이 ? <div key={w.첫} className="fc-none">{잣대 === 'day' ? '오늘은 아직 적은 돈이 없어요' : '이 날짜에는 적은 돈이 없어요'}</div> : null
        return (
          <div key={w.첫}>
            <div className="fc-wk-head">
              <span>{날보기(w.첫)}{끝 === w.첫 ? '' : ` ~ ${날보기(끝)}`}{w.첫 === 구간.부터 && 잣대 !== 'range' ? ` · ${구간.이름}` : ''}</span>
              <b>{돈(w.합)}원</b>
            </div>
            <div className="fc-card">
              {안.map((e) => (
                <div key={e.id} className="fc-row">
                  {/* ✏️ 줄을 누르면 «그 줄 그대로» 적기 시트가 열린다 — 창업자 2026-09-18 «저기도 수정가능하게»
                        ⭐ 누를 수 있다는 걸 «보이게» 한다(오른쪽 연필) — 안 보이면 없는 기능이다(값 칸에서 겪었다). */}
                  <button className="press fc-hit" onClick={() => set고칠것(e)} aria-label={`${날보기(e.d)} ${돈(e.won)}원 고치기`}>
                    <span className="fc-d">{날보기(e.d)} {요일보기(e.d)}</span>
                    {/* 🏷 [2026-09-18 창업자 «메모 잘리는 것도 같이 고쳐줘»] 주인공을 바꿨다.
                          ⛔ 전엔 「갈래 ＋ 메모」가 한 줄을 나눠 써서 «늘 메모가» 잘렸다(「외식·배달 쿠팡…」).
                          ⭐ 갈래는 둘 중 하나라 금액 옆에서 짐작되지만, 메모는 «거기서만» 알 수 있는 것이다.
                             그래서 메모가 있으면 메모를 앞에 두고 갈래를 작게 뒤로 보낸다 — 잘려도 잃는 것이 적다. */}
                    <span className="fc-t">
                      {/* ⛔ flex 안의 «맨 글자»에는 말줄임이 안 걸린다 — 반드시 칸으로 감싼다 */}
                      {e.memo
                        ? (<><span className="fc-m">{e.memo}</span><small>{e.k === 'shop' ? '장보기' : '외식·배달'}</small></>)
                        : (<span className="fc-m">{e.k === 'shop' ? '장보기' : '외식·배달'}</span>)}
                      {e.items?.length > 0 && <small>{e.items.map((x) => x.n).join(' · ')}</small>}
                    </span>
                    <b className="fc-w">{돈(e.won)}원</b>
                    <Icon name="edit" size={14} color="var(--sand)" />
                  </button>
                  <button className="icon-btn press" onClick={() => set지울것(e)} aria-label="지우기">
                    <Icon name="x" size={16} color="var(--sand)" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )
      })}

      {적기 && <적기시트 갈래={적기} 닫기={() => set적기(null)} store={store} nav={nav} />}
      {고칠것 && <적기시트 갈래={고칠것.k} 고칠것={고칠것} 닫기={() => set고칠것(null)} store={store} nav={nav} />}
      {예산고치기 && <예산시트 칸={잣대 === 'month' ? 'm' : 'w'} 지금={예산} 닫기={() => set예산고치기(false)} store={store} nav={nav} />}
      {기간정하기 && <기간시트 달={시작일} 주={주시작} 닫기={() => set기간정하기(false)} store={store} nav={nav} />}
      {지울것 && (
        <지움확인 줄={지울것} 닫기={() => set지울것(null)} 지움={() => { store.removeFoodCost(지울것.id); set지울것(null); nav.showToast('지웠어요') }} />
      )}
    </div>
  )
}

// 🏪🏪 「가서 보고 와서 적기」 — 창업자 2026-09-17 *"내가 자주가는 사이트를 추가할 수 있으면 좋겠어. 가서 보고와서 적게."*
//   ⭐ 장보기 칸은 **앱에 이미 있는 가게 목록**(`store.shops`)을 그대로 쓴다 — 유저가 「가게 편집」으로 더하고 지운 것이
//      여기 그대로 뜬다(규칙 22 = 목록을 손으로 또 적지 않는다). 그래서 «자주 가는 곳»이 사람마다 다르게 된다.
//   ⭐ 외식·배달은 그 목록에 없어서 셋만 기본으로 둔다. 주소는 2026-09-17 에 찾아 확인한 것이다.
//      ⚠️ 이 환경은 사람이 보는 웹을 못 열어 «직접 열어보진 못했다» — 창업자가 눌러 보고 틀리면 고친다.
//   🛒🛒 **쿠팡은 «파트너스 링크가 아니라 그냥 주소»다** (절대원칙 · 창업자 2026-09-15).
//      파트너스 링크를 누르면 그 뒤 24시간 개인 구매가 실적에 섞인다. 여긴 「값 보러 가는」 자리라 그냥 주소로 간다.
//      📮 창업자 2026-09-17 = *"나는 그렇게 해주고 유저들은 링크로. 그래야 우리도 수익이 나지."*
//      → ⏳ 유저에게 열 때 쿠팡을 파트너스 링크로 바꾼다. ⛔단축코드는 창업자만 만들 수 있어 «받아서» 박는다(ingLinks.js 와 같다).
//         지금은 식비가 창업자 열쇠 뒤에만 있어서 전부 그냥 주소다.
// ⌨️ 적는 시트 — 가계부에서 «0·00·000 키»만 가져왔다(수입·이체·결제수단은 안 만든다 · 식비만 보는 앱이라)
// ✏️ `고칠것` 이 있으면 «같은 시트»가 고치는 자리가 된다 — 창업자 2026-09-18 «저기도 수정가능하게»
//   ⭐ 화면을 하나 더 만들지 «않는다» — 적을 때와 고칠 때가 다르게 생기면 그게 또 배울 것이 된다.
function 적기시트({ 갈래, 고칠것, 닫기, store, nav }) {
  useModalBack(닫기)
  const [글, set글] = useState(고칠것 ? String(고칠것.won) : '')
  const [메모, set메모] = useState(고칠것?.memo || '')
  const [k, setK] = useState(갈래)
  const [날, set날] = useState(고칠것?.d || 오늘())
  const [가게추가, set가게추가] = useState(false)
  const [지울가게, set지울가게] = useState(null)
  // 🧮 계산기 모드 — 창업자 2026-09-17 *"계산기 모드도 쓸수있나??"*
  //   ⭐ 여러 곳에서 산 걸 «더해 가며» 한 줄로 적을 때 쓴다(가계부 스샷의 그 방식).
  //   ⛔ 곱하기·나누기는 안 넣는다 — 영수증 값을 더하는 자리라 ＋ 하나면 된다(시끄러우면 안 쓴다)
  const [더한것, set더한것] = useState([])
  // 🏪 갈래에 따라 다른 목록 — 장보기는 «앱의 가게 목록»(유저가 고친 게 그대로), 외식은 배달 앱 셋
  // 🏪 갈래에 맞는 곳만 · «최근 누른 순»으로 앞에 온다(창업자 «자주쓰는 곳을 앞으로»)
  const 가게들 = (store.costShops || []).filter((s) => (s.k === 'out') === (k === 'out')).sort((a, b) => (b.at || 0) - (a.at || 0))
  const 값 = Number(글) || 0
  const 합계값 = 더한것.reduce((s, n) => s + n, 0) + 값
  const 누름 = (키) => {
    if (키 === '⌫') return set글((s) => s.slice(0, -1))
    if (키 === '＋') return 더하기()
    if (키 === '지움') { set더한것([]); return set글('') }
    set글((s) => {
      const 새것 = (s + 키).replace(/^0+/, '')
      return 새것.length > 7 ? s : 새것
    })
  }
  const 저장 = () => {
    if (!합계값) return
    if (고칠것) {
      store.editFoodCost(고칠것.id, { d: 날, k, won: 합계값, memo: 메모 })
      nav.showToast('고쳤어요')
    } else {
      store.addFoodCost({ d: 날, k, won: 합계값, memo: 메모.trim() || undefined })
      식비적음('direct')   // 📊 시트에서 직접 적었다 (⛔고침은 안 센다 · 금액·메모는 안 보낸다)
      nav.showToast('적었어요')
    }
    닫기()
  }
  // 🧮 ＋ = 지금 친 값을 «담아 두고» 칸을 비운다. 다음 영수증을 이어서 친다.
  const 더하기 = () => { if (!값) return; set더한것((a) => [...a, 값]); set글('') }
  return (
    <Portal>
      <div className="sheet-mask" onClick={닫기}>
        <div className="sheet fc-sheet" onClick={(e) => e.stopPropagation()}>
          <div className="fc-seg">
            <button className={`press ${k === 'shop' ? 'on' : ''}`} onClick={() => setK('shop')}>장보기</button>
            <button className={`press ${k === 'out' ? 'on' : ''}`} onClick={() => setK('out')}>외식·배달</button>
          </div>
          {/* 🧮 계산기 — 더한 것이 있으면 위에 줄줄이 보여주고 «합계»를 크게 */}
          {더한것.length > 0 && (
            <div className="fc-calc">
              {더한것.map((n, i) => <span key={i}>{돈(n)}</span>)}
              <span className="plus">＋</span>
              <span>{돈(값)}</span>
            </div>
          )}
          <div className="fc-in">{돈(합계값) || '0'}<b>원</b></div>
          {/* ⭐ 메모는 «안 적어도» 저장된다 — 필수로 하면 3초가 10초가 된다(설계 1차) */}
          <input className="fc-memo" value={메모} onChange={(e) => set메모(e.target.value.slice(0, 40))}
            placeholder={k === 'out' ? '뭐 먹었어요? (안 적어도 돼요)' : '어디서? (안 적어도 돼요)'} />
          {/* 🏪 가서 보고 와서 적기 — 누르면 «새 창»으로 열려 이 시트는 그대로 남는다(적던 금액도 안 날아간다).
                ⭐ 이름은 그 자리에서 메모에 채워 둔다 — 돌아와서 숫자만 치면 끝난다. */}
          {가게들.length > 0 && (
            <div className="fc-shops">
              {/* 🛒 「광고」 = 쿠팡 표시 가이드가 인정한 문구 · 수익 링크가 있는 갈래에서만 (창업자 2027-01-01 시안 「1번」) */}
              <div className="fc-shops-k">가서 보고 올까요?{가게들.some((s) => /link\.coupang\.com/.test(s.url || '')) && <span data-testid="partner-note" style={{ fontSize: 13, fontWeight: 600, marginLeft: 6 }}>광고</span>}</div>
              <div className="fc-shops-row">
                {가게들.map((s) => (
                  <button key={s.id} className="press fc-shop" onClick={() => { set메모(s.name); store.usedCostShop(s.id); 식비가게열림(s.id); openExternal(s.url) }}
                    onContextMenu={(e) => { e.preventDefault(); set지울가게(s) }}>{s.name}</button>
                ))}
                {/* ➕ 자주 가는 곳을 «내가» 더한다 — 이름과 주소만. 꾹 누르면 지운다. */}
                <button className="press fc-shop add" onClick={() => set가게추가(true)}>＋ 추가</button>
              </div>
            </div>
          )}
          <div className="fc-day">
            <button className="press" onClick={() => set날((d) => 며칠뒤(d, -1))}>‹</button>
            <span>{날 === 오늘() ? '오늘' : `${날보기(날)} ${요일보기(날)}`}</span>
            <button className="press" disabled={날 >= 오늘()} onClick={() => set날((d) => (d < 오늘() ? 며칠뒤(d, 1) : d))}>›</button>
          </div>
          <div className="fc-keys">
            {['1', '2', '3', '⌫', '4', '5', '6', '00', '7', '8', '9', '000', '지움', '0', '', '＋'].map((키, i) => (
              키 === ''
                ? <span key={i} />
                : <button key={i} className={`press fc-key${/^(⌫|지움)$/.test(키) ? ' bk' : ''}${/^0{2,3}$/.test(키) ? ' zz' : ''}${키 === '＋' ? ' plus' : ''}`} onClick={() => 누름(키)}>{키}</button>
            ))}
          </div>
          <button className="press fc-save" disabled={!합계값} onClick={저장}>{고칠것 ? '고쳤어요' : '적었어요'}</button>
        </div>
      </div>
      {가게추가 && <가게추가시트 갈래={k} 닫기={() => set가게추가(false)} store={store} nav={nav} />}
      {지울가게 && (
        <지움확인2 이름={지울가게.name} 닫기={() => set지울가게(null)} 지움={() => { store.removeCostShop(지울가게.id); set지울가게(null) }} />
      )}
    </Portal>
  )
}

// 🗑 가게 지우기 확인 — 꾹 누르면 뜬다(실수로 사라지면 안 된다)
function 지움확인2({ 이름, 닫기, 지움 }) {
  useModalBack(닫기)
  return (
    <Portal>
      <div className="sheet-mask" onClick={닫기}>
        <div className="sheet fc-ask" onClick={(e) => e.stopPropagation()}>
          <div className="fc-ask-t">「{이름}」을 목록에서 뺄까요?</div>
          <div className="fc-ask-s">적어둔 식비는 그대로 남아요</div>
          <div className="fc-ask-btns">
            <button className="press" onClick={닫기}>그대로 둘게요</button>
            <button className="press danger" onClick={지움}>뺄게요</button>
          </div>
        </div>
      </div>
    </Portal>
  )
}

// 🗑 지우기는 «묻고» 지운다 — 목록에서 손가락이 스치면 기록이 사라진다(관문 2차)
function 지움확인({ 줄, 닫기, 지움 }) {
  useModalBack(닫기)
  return (
    <Portal>
      <div className="sheet-mask" onClick={닫기}>
        <div className="sheet fc-ask" onClick={(e) => e.stopPropagation()}>
          <div className="fc-ask-t">이 기록을 지울까요?</div>
          <div className="fc-ask-s">{날보기(줄.d)} · {줄.k === 'shop' ? '장보기' : '외식·배달'} · {돈(줄.won)}원</div>
          <div className="fc-ask-btns">
            <button className="press" onClick={닫기}>그대로 둘게요</button>
            <button className="press danger" onClick={지움}>지울게요</button>
          </div>
        </div>
      </div>
    </Portal>
  )
}

// 🏪➕ 자주 가는 곳 더하기 — 이름·주소만. ⛔우리가 목록을 정하지 않는다(사람마다 다니는 곳이 다르다).
function 가게추가시트({ 갈래, 닫기, store, nav }) {
  useModalBack(닫기)
  const [이름, set이름] = useState('')
  const [주소, set주소] = useState('')
  const 저장 = () => {
    if (!이름.trim() || !주소.trim()) return
    store.addCostShop({ name: 이름, url: 주소, k: 갈래 })
    nav.showToast('더했어요')
    닫기()
  }
  return (
    <Portal>
      <div className="sheet-mask" onClick={닫기}>
        <div className="sheet fc-sheet" onClick={(e) => e.stopPropagation()}>
          <div className="fc-ask-t" style={{ marginBottom: 12 }}>자주 가는 곳 더하기</div>
          {/* ⛔ 시트가 «두 장 겹친다»(적기 시트 위에 이 시트) — 같은 class 를 쓰면 아래 칸이 잡힌다. 이름을 따로 준다. */}
          <input className="fc-memo fc-add-name" value={이름} onChange={(e) => set이름(e.target.value.slice(0, 20))} placeholder="이름 (예: 홈플러스)" />
          <input className="fc-memo fc-add-url" style={{ marginTop: 8 }} value={주소} onChange={(e) => set주소(e.target.value.trim())} placeholder="주소 (예: homeplus.co.kr)" inputMode="url" />
          <div className="fc-hs" style={{ textAlign: 'left', marginTop: 8 }}>주소는 그 앱·사이트를 열었을 때 주소창에 뜨는 글자예요</div>
          <button className="press fc-save" disabled={!이름.trim() || !주소.trim()} onClick={저장}>더할게요</button>
        </div>
      </div>
    </Portal>
  )
}

// 💰⌨️ 예산 정하기 — 창업자 2026-09-18 *"이번주 식비를 20만원안에서 살기를 했어"*
//   ⭐ 빈 칸만 던지지 않는다 — «지난 주(달)에 얼마 썼나»를 먼저 보여준다(가계부 스샷 3번의 그 자리).
//   ⛔ 만 원 미만은 못 넣는다 · 「안 정할래요」로 지운다(막대가 사라진다).
function 예산시트({ 칸, 지금, 닫기, store, nav }) {
  useModalBack(닫기)
  const [글, set글] = useState(지금 ? String(지금) : '')
  const 값 = Number(글) || 0
  const 줄들 = store.foodCost || []
  const 주시작 = [0, 1, 2, 3, 4, 5, 6].includes(Number(store.foodBudget?.wstart)) ? Number(store.foodBudget.wstart) : 1
  // 🗓 언제부터 언제까지 — 처음엔 지금 보는 기간이 들어 있다
  const 처음 = 묶음첫날(오늘(), 주시작, store.foodBudget)
  const [부터, set부터] = useState(처음)
  const [까지, set까지] = useState(며칠뒤(처음, (내기간(store.foodBudget) || 7) - 1))
  const 길이 = 부터 && 까지 ? 날수(부터, 까지) : 0
  const 기간되나 = 칸 === 'm' || (길이 >= 1 && 길이 <= 60)
  const 지난말 = 칸 === 'm' ? '달' : 길이말(길이)
  const 지난 = (() => {
    if (칸 === 'm') {
      const 시작일 = Math.min(28, Math.max(1, Number(store.foodBudget?.start) || 1))
      const d = new Date(달첫날(오늘(), 시작일) + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() - 1)
      const 첫 = d.toISOString().slice(0, 10)
      return 줄들.filter((e) => e.d >= 첫 && e.d <= 달끝날(첫)).reduce((s, e) => s + e.won, 0)
    }
    if (!기간되나) return 0
    return 줄들.filter((e) => e.d >= 며칠뒤(부터, -길이) && e.d < 부터).reduce((s, e) => s + e.won, 0)
  })()
  const 누름 = (키) => {
    if (키 === '⌫') return set글((s) => s.slice(0, -1))
    if (키 === '지움') return set글('')
    if (키 === '＋') return
    set글((s) => { const 새것 = (s + 키).replace(/^0+/, ''); return 새것.length > 8 ? s : 새것 })
  }
  return (
    <Portal>
      <div className="sheet-mask" onClick={닫기}>
        <div className="sheet fc-sheet" onClick={(e) => e.stopPropagation()}>
          <div className="fc-ask-t" style={{ marginBottom: 4 }}>{칸 === 'm' ? '이번 달 식비' : 새기능() ? '식비' : '이번 주 식비'}, 얼마 안에 쓸까요?</div>
          {칸 !== 'm' && 새기능() && (
            <>
              <div className="fc-range">
                <input type="date" aria-label="언제부터" value={부터} max={오늘()} onChange={(e) => set부터(e.target.value)} />
                <span>~</span>
                <input type="date" aria-label="언제까지" value={까지} min={부터} onChange={(e) => set까지(e.target.value)} />
              </div>
              <div className="fc-bud-len">{!기간되나 ? '하루부터 60일까지 정할 수 있어요' : <><b>{길이 % 7 ? `${길이}일` : `${길이 / 7}주`}</b> 동안 · 끝나면 저절로 이어져요</>}</div>
            </>
          )}
          <div className="fc-in">{값 ? 돈(값) : '0'}<b>원</b></div>
          {지난 > 0 && <div className="fc-bud-ref">지난 {지난말}엔 <b>{돈(지난)}원</b> 썼어요</div>}
          <div className="fc-keys">
            {['1', '2', '3', '⌫', '4', '5', '6', '00', '7', '8', '9', '000', '지움', '0', '', ''].map((키, i) => (
              키 === ''
                ? <span key={i} />
                : <button key={i} className={`press fc-key${/^(⌫|지움)$/.test(키) ? ' bk' : ''}${/^0{2,3}$/.test(키) ? ' zz' : ''}`} onClick={() => 누름(키)}>{키}</button>
            ))}
          </div>
          <button className="press fc-save" disabled={!!값 && (값 < 10000 || !기간되나)} onClick={() => { store.setFoodBudget(칸, 값, 부터, 길이 === 7 && 부터 === 주의첫날(오늘(), 주시작) ? 0 : 길이); if (값) 식비예산정함(); nav.showToast(값 ? '예산을 정했어요' : '예산을 지웠어요'); 닫기() }}>
            {값 ? (값 < 10000 ? '만 원부터 정할 수 있어요' : '이걸로 할게요') : '안 정할래요'}
          </button>
        </div>
      </div>
    </Portal>
  )
}

// 📅📅 가계부 기간 정하기 — 달과 주를 «한 창»에서 (창업자 2026-12-31 「설정을 앱이랑 위젯에 통일하는게 맞아. 대신 좀 쉽게」 · 「직관적으로 명확한 설명+설정」)
//   ⭐ 흔한 값은 단추 하나(1일 · 월요일 · 일요일), 다른 날만 직접 정한다. 고르면 그 자리에서 기간이 보인다.
//   ⛔ 달은 1~28 만 — 29·30·31 은 2월에 없다. 숫자판은 안 깐다(창업자 2026-09-20 「숫자만 입력한다던가」).
//   ⌨️ 숫자 칸에 저절로 커서를 넣지 않는다 — 아이폰에서 키보드가 창을 덮었다(2026-09-20 창업자 제보).
//   🧺 갤럭시 위젯의 같은 창 = android/widget/java/WidgetSpanActivity.java — 글과 순서를 같이 고친다.
const 달일 = (s) => `${Number(s.slice(5, 7))}월 ${Number(s.slice(8, 10))}일`
function 기간시트({ 달, 주, 닫기, store, nav }) {
  useModalBack(닫기)
  const [달직접, set달직접] = useState(달 !== 1)
  const [글, set글] = useState(달 === 1 ? '' : String(달))
  const [주직접, set주직접] = useState(주 > 1 && !내기간(store.foodBudget))
  const [요일, set요일원] = useState(주)
  // 🗓 날짜와 금액으로 — 「1월 2일부터 13일까지 30만원」(창업자 2027-01-02). 요일을 고르면 한 주로 돌아간다
  const 있던 = 내기간(store.foodBudget), 있던첫 = 묶음첫날(오늘(), 주, store.foodBudget)
  const [직접, set직접] = useState(있던 > 0)
  const [첫, set첫] = useState(있던 ? 있던첫 : 오늘())
  const [끝, set끝] = useState(있던 ? 며칠뒤(있던첫, 있던 - 1) : 며칠뒤(오늘(), 13))
  const [원글, set원글] = useState(있던 && store.foodBudget?.w ? String(store.foodBudget.w) : '')
  const [달원글, set달원글] = useState(store.foodBudget?.m ? String(store.foodBudget.m) : '')   // 달 금액 — 비우면 안 정한 것(창업자 2027-01-02 「달 금액도 위젯에서 정하게 해줘」 · 「앱이랑 똑같이」)
  const 달원 = Number(달원글) || 0, 달원되나 = !달원 || 달원 >= 10000
  const 원 = Number(원글) || 0, 며칠 = 첫 && 끝 ? 날수(첫, 끝) : 0, 날짜되나 = 며칠 >= 1 && 며칠 <= 60
  const set요일 = (n) => { set요일원(n); set직접(false) }
  const 날 = 달직접 ? Number(글) || 0 : 1
  const 달되나 = 날 >= 1 && 날 <= 28, 되나 = 달되나 && 달원되나 && (!직접 || (날짜되나 && 원 >= 10000))
  const 달첫 = 달되나 ? 달첫날(오늘(), 날) : '', 주첫 = 주의첫날(오늘(), 요일)
  const 저장 = () => {
    if (!되나) return
    if (날 !== 달) store.setFoodMonthStart(날)
    const 주바꿈 = 직접 ? 며칠 !== 있던 || 첫 !== 있던첫 || 원 !== store.foodBudget?.w : 요일 !== 주 || 있던 > 0
    if (주바꿈 && 직접) { store.setFoodBudget('w', 원, 첫, 며칠); 식비예산정함() }
    else if (주바꿈) store.setFoodWeekStart(요일)
    const 달원바꿈 = 달원 !== (store.foodBudget?.m || 0)
    if (달원바꿈) { store.setFoodBudget('m', 달원); if (달원) 식비예산정함() }
    if (날 !== 달 || 주바꿈 || 달원바꿈) nav.showToast('가계부 기간을 바꿨어요')
    닫기()
  }
  // ⌨️ 키보드가 뜨면 창이 한 뼘만 남는다(창업자 2026-12-31 「가리는데 스크롤하면돼」) → 숫자를 누르면 통째로 고르고, 키보드가 다 올라온 뒤 숫자와 기간을 보이는 자리로. 「저장」은 늘 맨 아래에 붙어 있다
  const 결과칸 = useRef(null), 달원칸 = useRef(null), 주결과칸 = useRef(null), 시계들 = useRef([])
  const 보이게 = (e, 칸 = 결과칸) => { e.target.select(); 시계들.current = [150, 400, 800].map((t) => setTimeout(() => 칸.current?.scrollIntoView({ block: 'end' }), t)) }
  useEffect(() => () => 시계들.current.forEach(clearTimeout), [])
  const 알 = (켜짐, 이름, 누름) => <button type="button" className={`press ${켜짐 ? 'on' : ''}`} aria-pressed={켜짐} onClick={누름}>{이름}</button>
  return (
    <Portal>
      <div className="sheet-mask" onClick={닫기}>
        <div className="sheet fc-span" onClick={(e) => e.stopPropagation()}>
          <h2>가계부 기간 정하기</h2>
          <p>{위젯있나() ? '여기서 정하면 앱과 위젯이 똑같이 바뀌어요' : '적어 둔 기록은 그대로 있어요'}</p>
          <section>
            <h3>이번 달 시작일</h3>
            <div className="fc-span-pick">
              {알(!달직접, '1일부터', () => set달직접(false))}
              {알(달직접, '날짜 정하기', () => set달직접(true))}
            </div>
            {달직접 && (
              <>
                <label className="fc-span-num">매달
                  <input type="text" inputMode="numeric" pattern="[0-9]*" enterKeyHint="done" autoComplete="off" aria-label="매달 며칠부터" value={글} onFocus={(e) => 보이게(e)}
                    onChange={(e) => set글(e.target.value.replace(/\D/g, '').slice(0, 2))} onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur() }} />
                  일부터</label>
                <small>월급날에 맞춰도 좋아요</small>
              </>
            )}
            <b className="fc-span-res" ref={결과칸}>{달되나 && !달원되나 ? '만 원부터 정할 수 있어요' : 달되나 ? `${달일(달첫)} ~ ${달일(달끝날(달첫))}` : 글 ? '1부터 28까지 적을 수 있어요' : '며칠부터 셀지 숫자를 적어 주세요'}</b>
            {새기능() && (
              <div className="fc-span-own" ref={달원칸}>
                <label><input type="text" inputMode="numeric" enterKeyHint="done" autoComplete="off" aria-label="이번 달 금액" placeholder="이번 달 금액 (안 정해도 돼요)" value={달원 ? 돈(달원) : ''} onFocus={(e) => 보이게(e, 달원칸)}
                  onChange={(e) => set달원글(e.target.value.replace(/\D/g, '').slice(0, 8))} onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur() }} />원</label>
              </div>
            )}
          </section>
          <section>
            <h3>이번 주 시작일</h3>
            <div className="fc-span-pick">
              {알(!직접 && !주직접 && 요일 === 1, '월요일부터', () => { set주직접(false); set요일(1) })}
              {알(!직접 && !주직접 && 요일 === 0, '일요일부터', () => { set주직접(false); set요일(0) })}
              {알(!직접 && 주직접, '요일 정하기', () => { set주직접(true); set직접(false) })}
            </div>
            {(새기능() || 있던 > 0) && <div className="fc-span-pick one">{알(직접, '기간과 금액 정하기', () => set직접(true))}</div>}
            {직접 && (
              <div className="fc-span-own">
                <div className="fc-range">
                  <input type="date" aria-label="언제부터" value={첫} max={오늘()} onChange={(e) => set첫(e.target.value)} />
                  <span>~</span>
                  <input type="date" aria-label="언제까지" value={끝} min={첫} onChange={(e) => set끝(e.target.value)} />
                </div>
                <label><input type="text" inputMode="numeric" enterKeyHint="done" autoComplete="off" aria-label="금액" placeholder="얼마 안에 쓸까요?" value={원 ? 돈(원) : ''} onFocus={(e) => 보이게(e, 주결과칸)}
                  onChange={(e) => set원글(e.target.value.replace(/\D/g, '').slice(0, 8))} onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur() }} />원</label>
              </div>
            )}
            {!직접 && 주직접 && (
              <div className="fc-span-days">
                {[1, 2, 3, 4, 5, 6, 0].map((n) => <button key={n} type="button" className={`press ${요일 === n ? 'on' : ''}`} aria-label={`${요일글[n]}요일`} aria-pressed={요일 === n} onClick={() => set요일(n)}>{요일글[n]}</button>)}
              </div>
            )}
            <b className="fc-span-res" ref={주결과칸}>{!직접 ? `${달일(주첫)} ${요일보기(주첫)} ~ ${달일(며칠뒤(주첫, 6))} ${요일보기(며칠뒤(주첫, 6))}` : !날짜되나 ? '하루부터 60일까지 정할 수 있어요' : !원 ? '얼마 안에 쓸지 금액을 적어 주세요' : 원 < 10000 ? '만 원부터 정할 수 있어요' : `${며칠 % 7 ? `${며칠}일` : `${며칠 / 7}주`} 동안 · 끝나면 저절로 이어져요`}</b>
          </section>
          <div className="fc-span-foot"><button className="press fc-save" disabled={!되나} onClick={저장}>저장</button></div>
        </div>
      </div>
    </Portal>
  )
}
