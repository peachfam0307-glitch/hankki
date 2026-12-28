import { useMemo, useState, useEffect, useRef } from 'react'
import { useStore } from '../store'
import { useNav } from '../App'
import { useBackHandler } from '../useBackHandler'
import Icon from '../components/Icon'
import Thumb from '../components/Thumb'
import TabTips from '../components/TabTips'
// 🥕 [2026-08-23 창업자 제보 「홈에서 검색하면 아래 음식아이콘 옛날꺼」]
//   ⛔ 뿌리 = 「재료로 찾기」 칩인데 «요리» 규칙(`guessFoodIcon`)을 불렀다.
//      재료 이름이 요리 규칙에 안 걸리면 옛 SVG 도형으로 떨어진다.
//   ✅ 재료는 «재료» 규칙(`guessIngredientIcon`)을 본다 — 그게 못 찾으면 스스로 요리 규칙으로 넘긴다.
import FoodIcon, { guessIngredientIcon } from '../components/FoodIcon'
import { POPULAR_SEARCHES, INGREDIENT_CHIPS } from '../data/seed'
import { 검색빈손, 기본레시피표시 } from '../stats'
// 🔖🔤 [창업자 2026-10-29 「홈에서 검색시에 꽂이를 못써」 · 「ㄱㄴㄷ로 검색도 열어주면 좋겠어」]
//   홈 검색을 레시피 탭 검색과 같게 = ① 결과 카드에 꽂이 ② 초성(matchKo)으로도 찾기
//   🔑 열쇠 뒤 = `?검색=새`(이 기기 켬) · `?검색=옛`(끔) — 아이폰 승인 날 같이 연다
import { 레시피찾기, 비슷한편 } from '../findRecipe'
import { 아이폰앱인가 } from '../pushConsent'
import { pinName, pinOf, nextPin } from '../favPin'
import idxChef from '../assets/ui/idx_chef.png'
import idxChefFaint from '../assets/ui/idx_chef_faint.png'
import idxHeart from '../assets/ui/idx_heart.png'
import FounderMark from '../components/FounderMark'
// 🍽 테마로 찾기 ＋ 한식 집밥 (창업자 2026-11-21 시안 C 확정 · 🔑 열쇠 뒤 = 아이폰과 같이 연다)
import { THEMES, 한식낱말, 한식에드나, 테마에드나, 테마열쇠, 한식그림 } from '../data/themes'

// 🏷 「태그로 찾기」 단추 — 편집 화면의 TAG_LIST 와 «따로» 둔다(거기는 붙이는 말, 여기는 찾는 말). 0편이면 화면에 안 띄운다
const 태그단추 = ['간단한 요리', '다이어트', '아이 반찬', '손님 요리', '도시락', '국물 요리', '술안주', '밑반찬']
const 한번에 = 30   // 재료로 걸린 편은 100편이 넘기도 한다 — 30편씩 펼친다

// 📂 접었다 펴는 제목 — 창업자 2026-11-21 「테마별 / 집밥 이런 제목 붙이고 아래 그림 아이콘 · 주제 옆엔 접었다 펼 수 있게」
//   ⭐ 접힘 상태는 이 기기에 기억(다시 와도 그대로)
function 접는칸({ 열쇠, 제목, 개수, children }) {
  const 칸 = 'hankki:접음:' + 열쇠
  const [열림, set열림] = useState(() => { try { return localStorage.getItem(칸) !== '0' } catch { return true } })
  const 바꾸기 = () => { const v = !열림; set열림(v); try { localStorage.setItem(칸, v ? '1' : '0') } catch { /* noop */ } }
  return (
    <>
      <button className="press" onClick={바꾸기} aria-expanded={열림} style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%', marginTop: 26, marginBottom: 13, textAlign: 'left' }}>
        <span className="h-section" style={{ margin: 0 }}>{제목}</span>
        <span style={{ fontSize: 13, color: 'var(--text-sub)' }}>{개수}</span>
        <Icon name="chevron-down" size={18} color="var(--text-sub)" style={{ marginLeft: 'auto', transform: 열림 ? 'none' : 'rotate(-90deg)', transition: 'transform .2s' }} />
      </button>
      {열림 && children}
    </>
  )
}
function 그림칸({ img, 이름, n, onClick }) {
  return (
    <button className="press" onClick={onClick} style={{ background: 'var(--card, #fff)', borderRadius: 16, padding: '8px 6px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, boxShadow: '0 1px 3px rgba(0,0,0,.06)' }}>
      <img src={img} alt="" style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover', borderRadius: 12 }} />
      <span style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--text)' }}>{이름}</span>
      <span style={{ fontSize: 12, color: 'var(--text-sub)' }}>{n}편</span>
    </button>
  )
}
// 🍎 아이폰 앱은 «열쇠 없이» 켠다 — 창업자 2026-10-29 「아이폰 판은 열쇠 떼고 굽기」
function 새검색열쇠() {
  try {
    if (아이폰앱인가()) return true
    const v = new URLSearchParams(location.search).get('검색')
    // 🔓 [2026-10-30 아이폰 승인 · 창업자 「승인났어 바로넣어줘」] 모두 «켬»이 기본 — ?검색=옛 만 이 기기에서 끈다(사고 대비)
    if (v === '옛') localStorage.setItem('hankki:검색새', '0')
    if (v === '새') localStorage.removeItem('hankki:검색새')
    return localStorage.getItem('hankki:검색새') !== '0'
  } catch { return true }
}

export default function SearchScreen() {
  const { recipes, setFavPin } = useStore()
  const [새검색] = useState(() => 새검색열쇠())
  const [테마켬] = useState(() => 테마열쇠())
  const nav = useNav()
  // 다른 화면(내 레시피의 태그 등)에서 넘겨준 검색어가 있으면 그걸로 시작
  const [q, setQ] = useState(() => {
    try {
      const t = sessionStorage.getItem('hankki:searchQ') || ''
      sessionStorage.removeItem('hankki:searchQ')
      return t
    } catch { return '' }
  })
  // ↩️ [창업자 2026-11-25 「검색해서 테마 그림보고 하나 눌렀다가 뒤로가기하면 바로 홈으로 나와져」]
  //    그림·칩을 «눌러서» 목록이 열린 상태면 뒤로가기(폰·‹ 둘 다)가 먼저 그림판으로 돌아온다 → 한 번 더 누르면 홈
  const [골라서, set골라서] = useState(false)
  const 고르기 = (w) => { setQ(w); set골라서(true) }
  const 골라서닫기 = () => { setQ(''); set골라서(false) }
  //    ⛔ useLayerBack 은 안 된다 — 목록에서 레시피를 연 뒤 뒤로가기가 레시피보다 «검색어»를 먼저 지웠다(시험 11/25)
  //    → tabLevel 핸들러: 위에 레시피 화면이 떠 있으면 잠자고, 검색 화면이 맨 위일 때만 먼저 받는다
  useBackHandler(() => { if (골라서 && q) { 골라서닫기(); return true } return false }, { tabLevel: true })

  const query = q.trim()
  // 🔍 [2026-12-29] 제목 / 재료를 «갈라서» 보여 준다 — 잣대는 findRecipe.js 한 곳
  const 찾기 = (w) => {
    if (테마켬) {
      const 테마 = THEMES.find((t) => t.name === w)
      if (테마) return { 제목: recipes.filter((r) => 테마에드나(r, 테마)), 재료: [] }
      if (한식낱말.includes(w)) {
        const 제목 = recipes.filter((r) => 한식에드나(r, w))
        // 🥬 「김치」는 요리말이면서 «재료»다 — 재료 단추로도 놓여 있으니 재료에 든 편까지 준다
        return { 제목, 재료: w === '김치' ? 레시피찾기(recipes, w).재료.filter((r) => !제목.includes(r)) : [] }
      }
    }
    return 레시피찾기(recipes, w)
  }
  const { 제목: 제목편, 재료: 재료편, 글자만 = [] } = useMemo(() => query ? 찾기(query) : { 제목: [], 재료: [] }, [query, recipes, 테마켬])   // eslint-disable-line react-hooks/exhaustive-deps
  const 몇편 = 제목편.length + 재료편.length + 글자만.length
  const 비슷 = useMemo(() => query && !몇편 ? 비슷한편(recipes, query) : [], [query, 몇편, recipes])
  const [펼친수, set펼친수] = useState(한번에)
  useEffect(() => { set펼친수(한번에) }, [query])
  // 🏷 눌러도 0편인 단추는 안 띄운다 — 빈 단추는 «고장»처럼 보인다(테마와 같은 규칙)
  const 있는것 = (이름들) => 이름들.filter((w) => { const x = 찾기(w); return x.제목.length + x.재료.length > 0 })
  const 보일태그 = useMemo(() => 있는것(태그단추), [recipes, 테마켬])   // eslint-disable-line react-hooks/exhaustive-deps
  const 보일인기 = useMemo(() => 있는것(POPULAR_SEARCHES), [recipes, 테마켬])   // eslint-disable-line react-hooks/exhaustive-deps
  const 보일재료 = useMemo(() => { const s = 있는것(INGREDIENT_CHIPS.map((c) => c.name)); return INGREDIENT_CHIPS.filter((c) => s.includes(c.name)) }, [recipes, 테마켬])   // eslint-disable-line react-hooks/exhaustive-deps

  // 🍽 열린 편이 있는 테마만 · 편수 같이
  const 테마칸 = useMemo(() => 테마켬 ? THEMES.map((t) => ({ ...t, n: recipes.filter((r) => 테마에드나(r, t)).length })).filter((t) => t.n > 0) : [], [recipes, 테마켬])
  const 한식칸 = useMemo(() => 테마켬 ? 한식낱말.map((w) => ({ w, n: recipes.filter((r) => 한식에드나(r, w)).length })).filter((x) => x.n > 0) : [], [recipes, 테마켬])

  // 📊 [2026-09-14] 🔍 「찾았는데 «0건»이었다」
  //   ⭐ 왜 재나 = 「뭘 찾다 못 찾고 나가나」는 «레시피를 더 만들 근거»가 된다. 지금은 통째로 깜깜하다.
  //   ⛔⛔ 검색어는 «한 자도» 안 보낸다 — 나가는 건 「0건이었다」는 사실뿐이다(개인정보 규칙 그대로).
  //   ⛔ 막은 함정 둘 (설계 게이트 2026-09-14)
  //     ⓐ 글자를 칠 때마다 0건이라 «글자마다» 나간다 → 입력이 멎고 800ms 뒤 한 번만
  //     ⓑ 한 방문에서 계속 고쳐 치면 수십 건이 된다 → «3회» 상한
  const 빈손보낸수 = useRef(0)
  useEffect(() => {
    if (!query || 몇편 > 0) return
    if (빈손보낸수.current >= 3) return
    const t = setTimeout(() => {
      빈손보낸수.current += 1
      try { 검색빈손() } catch { /* 통계가 죽어도 검색은 된다 */ }
    }, 800)
    return () => clearTimeout(t)
  }, [query, 몇편])

  // 🔖 레시피 탭 카드와 «같은» 꽂이 — 단추를 카드 «밖»에 둔다(카드가 button 이라 안에 넣으면 중첩 단추)
  const 카드 = (r) => (
    <div key={r.id} style={{ position: 'relative', minWidth: 0 }}>
      <button className="grid-card press" style={{ textAlign: 'left', width: '100%' }} onClick={() => nav.push({ name: 'detail', id: r.id })}>
        <Thumb recipe={r} ratio="1/1" radius={16} showDecor />
        <div className="name">{r.title}<FounderMark recipe={r} /></div>
        <div className="date">{r.category}{r.time ? ` · ${r.time}분` : ''}</div>
      </button>
      {새검색 && (
        <button
          className={`fav-dot press${r.favorite ? ' on' : ''}`}
          aria-label={nextPin(r) ? `${r.title} ${pinName(nextPin(r))}에 꽂기` : `${r.title} ${pinName(pinOf(r))}에서 빼기`}
          aria-pressed={!!r.favorite}
          onClick={(ev) => {
            ev.stopPropagation()
            const 다음 = nextPin(r)
            setFavPin(r.id, 다음)
            if (다음) 기본레시피표시(r.id, 다음)
            nav.showToast?.(다음 ? `${pinName(다음)}에 넣었어요` : `${pinName(pinOf(r))}에서 뺐어요`)
          }}
        >
          <img src={!r.favorite ? idxChefFaint : pinOf(r) === 'heart' ? idxHeart : idxChef} alt="" className={`idx-clip${r.favorite && pinOf(r) === 'heart' ? ' heart' : ''}`} />
        </button>
      )}
    </div>
  )

  return (
    <>
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button className="icon-btn press" onClick={() => (골라서 && q ? 골라서닫기() : nav.go('home'))} aria-label="뒤로" style={{ marginLeft: -6 }}>
            <Icon name="chevron-left" size={24} />
          </button>
          <div className="h-title">검색</div>
          <TabTips tab="search" />
        </div>
      </div>
      <div className="pad">
        <div className="searchbar" style={{ marginTop: 2 }}>
          <Icon name="search" size={19} color="var(--text-sub)" />
          <input value={q} onChange={(e) => { setQ(e.target.value); set골라서(false) }} placeholder={새검색 ? "요리 이름·재료로 찾기 · 초성(ㄷㅂ)도 돼요" : "검색어를 입력하세요"} autoComplete="off" />
          {q && (
            <button className="press" onClick={골라서닫기} aria-label="지우기">
              <Icon name="x" size={18} color="var(--text-sub)" />
            </button>
          )}
        </div>

        {query ? (
          <div className="fade">
            <div className="t-sub" style={{ margin: '18px 0 12px' }}>
              '{query}' 검색 결과 {몇편}개
            </div>
            {제목편.length > 0 && <div className="grid2" style={{ paddingTop: 14, rowGap: 24 }}>{제목편.map(카드)}</div>}
            {재료편.length > 0 && (
              <>
                <div className="h-section" style={{ marginTop: 제목편.length ? 30 : 6, marginBottom: 6 }}>재료에 들어 있어요 <span className="t-sub" style={{ fontWeight: 500 }}>{재료편.length}</span></div>
                <div className="grid2" style={{ paddingTop: 14, rowGap: 24 }}>{재료편.slice(0, 펼친수).map(카드)}</div>
                {재료편.length > 펼친수 && (
                  <button className="btn-ghost press" style={{ width: '100%', marginTop: 20 }} onClick={() => set펼친수((n) => n + 한번에)}>더 보기</button>
                )}
              </>
            )}
            {글자만.length > 0 && (
              <>
                <div className="h-section" style={{ marginTop: 30, marginBottom: 6 }}>이름에 ‘{query}’ 글자가 있어요 <span className="t-sub" style={{ fontWeight: 500 }}>{글자만.length}</span></div>
                <div className="grid2" style={{ paddingTop: 14, rowGap: 24 }}>{글자만.map(카드)}</div>
              </>
            )}
            {몇편 === 0 && (비슷.length > 0 ? (
              <>
                <div className="h-section" style={{ marginTop: 6, marginBottom: 6 }}>비슷한 레시피예요</div>
                <div className="grid2" style={{ paddingTop: 14, rowGap: 24 }}>{비슷.map(카드)}</div>
              </>
            ) : (
              <div className="empty">{'검색 결과가 없어요.\n다른 키워드로 찾아보세요.'}</div>
            ))}
          </div>
        ) : (
          <>
            {테마칸.length > 0 && (
              <접는칸 열쇠="테마" 제목="테마별" 개수={`${테마칸.length}`}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
                  {테마칸.map((t) => <그림칸 key={t.id} img={t.img} 이름={t.name} n={t.n} onClick={() => 고르기(t.name)} />)}
                </div>
              </접는칸>
            )}
            {한식칸.length > 0 && (
              <접는칸 열쇠="집밥" 제목="집밥" 개수={`${한식칸.length}`}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
                  {한식칸.map((x) => <그림칸 key={x.w} img={한식그림(x.w)} 이름={x.w} n={x.n} onClick={() => 고르기(x.w)} />)}
                </div>
              </접는칸>
            )}
            {/* 인기 검색어 */}
            <div className="h-section" style={{ marginTop: 26, marginBottom: 13 }}>인기 검색어</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {보일인기.map((t) => (
                <button key={t} className="pill press" onClick={() => 고르기(t)}>{t}</button>
              ))}
            </div>

            {/* 태그로 찾기 */}
            <div className="h-section" style={{ marginTop: 28, marginBottom: 13 }}>태그로 찾기</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {보일태그.map((t) => (
                <button key={t} className="tag press" onClick={() => 고르기(t)}># {t}</button>
              ))}
            </div>

            {/* 재료로 찾기 */}
            <div className="h-section" style={{ marginTop: 28, marginBottom: 15 }}>재료로 찾기</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '18px 8px' }}>
              {보일재료.map((c) => (
                <button key={c.name} className="press" onClick={() => 고르기(c.name)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7 }}>
                  <div className="emoji-tile" style={{ width: 56, height: 56, borderRadius: '50%' }}>
                    <FoodIcon name={c.icon || guessIngredientIcon(c.name)} size={34} />
                  </div>
                  <span style={{ fontSize: 15.5, fontWeight: 500, color: 'var(--text)' }}>{c.name}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  )
}
