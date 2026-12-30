import { useMemo, useState } from 'react'
import Portal from './Portal'
import Thumb from './Thumb'
import Icon from './Icon'
import { useStore, newId } from '../store'
import { 담을만한가 } from '../data/ingLinks'
import { 위젯있나, 위젯수, 위젯에보내기 } from '../widget'
import { useNav } from '../App'
import { useModalBack, useLayerBack } from '../useBackHandler'
import { matchKo } from '../utils'
import { 정렬값 } from '../data/seed'
import { 상했나, 남은날수 } from '../pantryMatch'
import { 모으기, 메모글, 최대편 } from '../gather'
import { 장보기담음, 모으기담음, 모으기복사 } from '../stats'

// 🧺 재료 모으기 (창업자 2026-12-30 「AI 빼고 만들어」) — ①요리 고르기 → ②살 것만 모아 보기 → 장보기에 담기 · 메모로 복사
//   ⛔ 레시피 «편집(삭제)» 모드와 섞지 않는다 — 장 보려다 레시피를 지우면 안 된다. 여기선 아무것도 안 지운다.
//   ⛔ 「담기」를 누르기 전엔 아무것도 저장하지 않는다.
const 한번에 = 40   // 목록 330편을 한꺼번에 그리지 않는다

const Check = ({ on }) => (
  <span className="check-box" data-on={on} style={{ width: 26, height: 26, borderRadius: 8 }}>
    {on && <Icon name="check" size={16} color="#fff" stroke={2.8} />}
  </span>
)

export default function GatherSheet({ onClose, 처음 = [] }) {
  useModalBack(onClose)
  const { recipes, pantry, shoppingList, foodCost, foodBudget, widgetAck, gatherShopItems } = useStore()
  const nav = useNav()
  const [고른, set고른] = useState(처음)
  const [걸음, set걸음] = useState(1)
  const [q, setQ] = useState('')
  const [몇, set몇] = useState(한번에)
  const [뒤집은, set뒤집은] = useState(() => new Set())   // 기본값에서 «유저가 바꾼» 재료 이름
  const [글, set글] = useState('')
  const [말, set말] = useState('')   // 이 판이 화면을 덮어서 앱의 알림 띠가 안 보인다 → 안내를 판 «안»에 적는다
  useLayerBack(걸음 === 2, () => set걸음(1))

  const 모두 = useMemo(() => recipes.filter((r) => r.status === 'sorted' && (r.ingredients || []).length > 0), [recipes])
  const 목록 = useMemo(() => {
    const 앞 = (r) => (r.favorite ? 1 : 0)
    return 모두.filter((r) => matchKo(r.title, q)).sort((a, b) => 앞(b) - 앞(a) || 정렬값(b) - 정렬값(a))
  }, [모두, q])
  const 요리들 = useMemo(() => 고른.map((id) => 모두.find((r) => r.id === id)).filter(Boolean), [고른, 모두])
  const 재료 = useMemo(() => 모으기(요리들, (pantry || []).filter((p) => !상했나(남은날수(p.expiry))).map((p) => p.name)), [요리들, pantry])
  const 켜짐 = (x) => (x.칸 === '살것') !== 뒤집은.has(x.이름)
  const 누름 = (x) => { set글(''); set말(''); set뒤집은((s) => { const n = new Set(s); if (n.has(x.이름)) n.delete(x.이름); else n.add(x.이름); return n }) }
  const 살이름 = 재료.filter(켜짐).map((x) => x.이름)

  const 고르기 = (id) => {
    set말('')
    if (고른.includes(id)) { set고른(고른.filter((x) => x !== id)); return }
    if (고른.length >= 최대편) { set말(`한 번에 ${최대편}개까지 고를 수 있어요`); return }
    set고른([...고른, id])
  }
  const 담기 = () => {
    const 있던 = new Set(shoppingList.filter((i) => !i.done).map((i) => i.name))
    const 새것 = 살이름.filter((n) => !있던.has(n) && 담을만한가(n)).map((name) => ({ id: newId(), name }))
    const 새 = 새것.length, 어디 = 위젯있나() && 위젯수() !== '0' ? '한끼 위젯' : '장보기 리스트'
    const 보냄 = 위젯에보내기({ shoppingList: [...새것, ...shoppingList], foodCost, foodBudget, widgetAck })   // ⛔ 누른 «그 자리»에서 — 기다리면 크롬이 막는다
    gatherShopItems(새것)
    장보기담음(); 모으기담음()
    if (새 === 0) nav.showToast('이미 장보기 리스트에 다 있어요'); else nav.showCart(`${어디}에 담았어요`, `장보기 재료 ${새}개${새 < 살이름.length ? ` · ${살이름.length - 새}개는 이미 있어요` : ''}`)
    if (보냄) setTimeout(onClose, 400); else onClose()   // 닫기가 뒤로 가기라, 바로 닫으면 위젯으로 가던 길이 끊길 수 있다
  }
  const 복사 = async () => {
    const t = 메모글(요리들.map((r) => r.title), 살이름)
    // ⛔ writeText 는 «성공했다»면서 복사가 안 되는 폰이 있다(2026-08-16) → 글을 화면에도 남긴다
    set글(t); 모으기복사()
    try { await navigator.clipboard.writeText(t); set말('복사했어요 · 메모나 카톡에 붙여넣어 보세요') } catch { set말('위의 글을 길게 눌러 복사해 주세요') }
  }

  const 줄 = (x) => (
    <button key={x.이름} type="button" className="press gather-row" aria-pressed={켜짐(x)} onClick={() => 누름(x)}>
      <Check on={켜짐(x)} />
      <span className="gather-txt">
        <b style={{ color: 켜짐(x) ? 'var(--text)' : 'var(--text-sub)' }}>{x.이름}</b>
        <small>{[...x.요리].map(([t, v]) => [t, ...v].join(' ')).join(' · ')}</small>
        {x.비슷 && <em>냉장고에 있어요: {x.비슷}</em>}
      </span>
    </button>
  )
  const 칸 = (c) => 재료.filter((x) => x.칸 === c)

  return (
    <Portal>
      <div className="gather" role="dialog" aria-label="재료 모으기">
        <div className="gather-head">
          <button className="icon-btn press" aria-label={걸음 === 2 ? '요리 다시 고르기' : '닫기'} onClick={() => (걸음 === 2 ? set걸음(1) : onClose())}>
            <Icon name={걸음 === 2 ? 'chevron-left' : 'x'} size={24} color="var(--text)" />
          </button>
          <b>{걸음 === 2 ? `요리 ${요리들.length}개 장보기` : '무슨 요리 할까요?'}</b>
        </div>

        {걸음 === 1 ? (
          <>
            <div className="gather-body" key="고르기">
              <div className="searchbar" style={{ margin: '2px 0 10px' }}>
                <Icon name="search" size={19} color="var(--text-sub)" />
                <input value={q} onChange={(e) => { setQ(e.target.value); set몇(한번에) }} aria-label="요리 찾기" placeholder="요리 이름으로 찾기" />
                {q && <button className="press" onClick={() => setQ('')} aria-label="지우기"><Icon name="x" size={18} color="var(--text-sub)" /></button>}
              </div>
              {요리들.length > 0 && (
                <div className="gather-chips">
                  {요리들.map((r) => (
                    <button key={r.id} className="pill press active" onClick={() => 고르기(r.id)} aria-label={`${r.title} 빼기`}>{r.title}<Icon name="x" size={14} color="var(--brown)" stroke={2.4} /></button>
                  ))}
                </div>
              )}
              {목록.slice(0, 몇).map((r) => (
                <button key={r.id} type="button" className="press gather-row" aria-pressed={고른.includes(r.id)} onClick={() => 고르기(r.id)}>
                  <Thumb recipe={r} showDecor radius={12} style={{ width: 58, height: 58, flex: '0 0 auto' }} />
                  <span className="gather-txt"><b>{r.title}</b></span>
                  <Check on={고른.includes(r.id)} />
                </button>
              ))}
              {목록.length === 0 && <div className="empty" style={{ padding: '30px 8px', fontSize: 17 }}>찾는 요리가 없어요</div>}
              {목록.length > 몇 && <button className="btn-ghost press" style={{ width: '100%', marginTop: 12 }} onClick={() => set몇(몇 + 한번에)}>더 보기</button>}
            </div>
            <div className="gather-foot">
              {말 && <div className="gather-say" role="status">{말}</div>}
              <button className="btn-primary press" disabled={!요리들.length} style={{ opacity: 요리들.length ? 1 : 0.45 }} onClick={() => { set뒤집은(new Set()); set글(''); set말(''); set걸음(2) }}>
                {요리들.length ? `${요리들.length}개 요리 재료 모으기` : '요리를 골라 주세요'}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="gather-body" key="모은것">
              <div className="t-sub" style={{ fontSize: 16, lineHeight: 1.5 }}>{요리들.map((r) => r.title).join(' · ')}</div>
              {칸('살것').length > 0 && <div className="gather-h">살 것<span>있는 건 눌러서 빼요</span></div>}
              {칸('살것').map(줄)}
              {칸('있음').length > 0 && <div className="gather-h">냉장고에 있어요<span>모자라면 눌러서 더해요</span></div>}
              {칸('있음').map(줄)}
              {칸('양념').length > 0 && <div className="gather-h">양념<span>떨어진 것만 눌러요</span></div>}
              <div className="gather-chips">
                {칸('양념').map((x) => (
                  <button key={x.이름} className="press gather-spice" aria-pressed={켜짐(x)} data-on={켜짐(x)} onClick={() => 누름(x)}>{x.이름}</button>
                ))}
              </div>
              {글 && (
                <div style={{ marginTop: 18 }}>
                  <div className="t-sub" style={{ fontSize: 15.5, marginBottom: 6 }}>붙여넣기가 안 되면 아래 글을 길게 눌러 복사해 주세요</div>
                  <textarea className="wa-inp" readOnly value={글} rows={Math.min(글.split('\n').length, 9)} onFocus={(e) => e.target.select()} aria-label="복사할 글" style={{ lineHeight: 1.55, resize: 'none' }} />
                </div>
              )}
            </div>
            <div className="gather-foot">
              {말 && <div className="gather-say" role="status">{말}</div>}
              <button className="btn-primary press" disabled={!살이름.length} style={{ opacity: 살이름.length ? 1 : 0.45 }} onClick={담기}>{살이름.length ? `${살이름.length}개 장보기에 담기` : '살 재료를 골라 주세요'}</button>
              <button className="btn-ghost press" disabled={!살이름.length} style={{ width: '100%', marginTop: 8, opacity: 살이름.length ? 1 : 0.45 }} onClick={복사}>메모로 복사</button>
            </div>
          </>
        )}
      </div>
    </Portal>
  )
}
