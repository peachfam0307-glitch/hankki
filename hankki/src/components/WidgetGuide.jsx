import { useRef, useState } from 'react'
import Portal from './Portal'
import Icon from './Icon'
import { useModalBack } from '../useBackHandler'
import { 앱안인가 } from '../nativeAuth'
import { todayKST } from '../today'
import { COACH } from '../coach'
import { 위젯있나, 위젯수 } from '../widget'
import buy from '../assets/ui/widget/buy.webp'
import both from '../assets/ui/widget/both.webp'
import food from '../assets/ui/widget/food.webp'
import money from '../assets/ui/widget/money.webp'
import gom from '../assets/ui/widget/gom.webp'
import peng from '../assets/ui/widget/peng.webp'
import ppyomi from '../assets/ui/widget/ppyomi.webp'
import karong from '../assets/ui/widget/karong.webp'
import kkobi from '../assets/ui/widget/kkobi.webp'

// 📱📣 한끼 위젯 안내 — 옆으로 넘기는 다섯 장 · 「더 이상 보지 않기」를 누르거나 다 볼 때까지 하루 한 번.
// 📮 창업자 2026-12-31 = 「인스타 안하는 사람들은 모를 것 같아서」 · 「팝업창을 띄울까」 · 「위젯 설명에셋으로 만들어서 넘기게끔」
//    · 「간단명료하게 유저들이 쉽게 알도록 해줘」 · 「아까 처럼 소개 4장에 갤. 아 해서 5장으로 하자」 · 「갤럭시도 바탕화면 꾹 누르면 아래 위젯 추가뜨지않아?」
// ⛔ 위젯이 «들어 있는» 앱에서만 뜬다(위젯있나) — 옛 갤럭시 앱에서 붙이기를 누르면 플레이스토어가 열려 버린다.
// ⛔ 갤럭시는 이미 붙인 사람에게 안 띄운다(위젯수 = 껍데기가 알려 준 붙인 수). 아이폰은 붙였는지 알 길이 없어 다 보거나 「더 이상 보지 않기」까지만 띄운다.
// ⛔ 붙이기 단추는 폰의 바탕화면이 받아 줄 때만 된다(developer.android.com 위젯 discoverability · 2026-12-31 열람) → 손으로 붙이는 세 단계를 같은 장에 늘 보여 준다.
// 🍎 단추 이름은 애플 안내 그대로 — 「편집」 · 「위젯 추가」 (support.apple.com/ko-kr/118610 · 2026-12-31 열람)
const KEY = COACH.widget

/** 홈 화면 위젯을 쓸 수 있는 앱인가 — 아이폰은 iOS 17 부터 */
export const 위젯안내되나 = () => {
  if (!위젯있나()) return false
  if (!앱안인가()) return true
  const m = navigator.userAgent.match(/OS (\d+)_/)
  return !m || Number(m[1]) >= 17
}
export const 위젯안내띄울까 = () => {
  try { return 위젯안내되나() && ![ '1', todayKST() ].includes(localStorage.getItem(KEY)) && (앱안인가() || 위젯수() === '0') } catch { return false }
}
/** 📮 창업자 2026-12-31 「팝업은 아래 더이상 보지않기 누르면 없어지게할까」 — 영영 = '1' · 그냥 닫기 = 오늘 날짜만 적어 다른 날 다시 뜬다(하루 한 번) */
export const 위젯안내봤다 = (영영) => { try { if (영영 || localStorage.getItem(KEY) !== '1') localStorage.setItem(KEY, 영영 ? '1' : todayKST()) } catch { /* 저장 못 해도 화면은 돈다 */ } }

/** 장보기 위쪽 띠 — 아직 안 붙인 사람에게만. 아이폰은 붙였는지 알 길이 없어 안내를 끝까지 볼 때까지 (창업자 2026-12-31 「글씨가 작고 아래있어서 잘 못찾을 듯해」) */
export const 위젯띠보일까 = () => { try { return 위젯안내되나() && (앱안인가() ? localStorage.getItem(KEY) !== '1' : 위젯수() === '0') } catch { return false } }
export const WidgetBanner = ({ onOpen }) => (
  <button type="button" className="press wg-band" data-widget-guide="1" onClick={onOpen}>
    <img src={peng} alt="" draggable={false} />
    <span><b>장보기, 바탕화면에서 바로 적어요</b><small>한끼 위젯 알아보기</small></span>
    <Icon name="chevron-right" size={20} color="var(--brown)" />
  </button>
)

const 소개 = [
  [buy, gom, 122, '한끼 위젯이 생겼어요', '장보기, 가계부, 레시피를 바탕화면에서'],
  [both, peng, 104, '앱을 안 열고 적어요', '위젯에 적으면 앱에도 똑같이'],
  [food, ppyomi, 114, '요리를 고르면 재료가 쏙', '살 것이 장보기에 담겨요'],
  [money, karong, 116, '쓴 돈도 톡 적어요', '오늘, 이번 주, 이번 달이 한눈에'],
]

export default function WidgetGuide({ onClose, onPin }) {
  // onClose(영영) — 뒤로가기·바깥·「닫기」는 오늘만, 「더 이상 보지 않기」·「알겠어요」는 영영
  const 닫기 = () => onClose(false), 그만 = () => onClose(true)
  useModalBack(닫기)
  const 줄 = useRef(null), [몇, set몇] = useState(0)
  const 아이폰 = 앱안인가(), 끝 = 몇 === 소개.length
  const 단계 = 아이폰 ? ['바탕화면을 꾹 눌러요', '왼쪽 위 「편집」', '「위젯 추가」 → 「한끼」'] : ['바탕화면을 꾹 눌러요', '아래쪽 「위젯」', '「한끼」 → 「추가」']
  const 넘기기 = () => { const e = 줄.current; if (e) e.scrollTo({ left: e.clientWidth * (몇 + 1), behavior: 'smooth' }) }
  return (
    <Portal>
      <div className="sheet-mask" onClick={닫기}>
        <div className="sheet wg" role="dialog" aria-label="한끼 위젯 안내" onClick={(e) => e.stopPropagation()}>
          <div className="wg-row" ref={줄} onScroll={(e) => set몇(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
            {소개.map(([그림, 친구, 키, 제목, 말]) => (
              <section className="wg-one" key={제목}>
                <div className="wg-art">
                  <img className="wg-pic" src={그림} alt="" draggable={false} />
                  <img className="wg-pal" src={친구} alt="" draggable={false} style={{ height: 키 }} />
                </div>
                <h2>{제목}</h2><p>{말}</p>
              </section>
            ))}
            <section className="wg-one">
              <div className="wg-art">
                <ol>{단계.map((말, i) => <li key={말}><b>{i + 1}</b>{말}</li>)}</ol>
                <img className="wg-pal" src={kkobi} alt="" draggable={false} style={{ height: 72 }} />
              </div>
              <h2>{아이폰 ? '이렇게 붙여요' : '바탕화면에 붙여 볼까요?'}</h2><p>{아이폰 ? '세 단계면 끝나요' : '단추가 안 되면 이렇게 붙여요'}</p>
            </section>
          </div>
          <div className="wg-dots" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <i key={i} data-on={i === 몇} />)}</div>
          <button className="btn-primary press wg-go" onClick={!끝 ? 넘기기 : 아이폰 ? 그만 : onPin}>{!끝 ? '다음' : 아이폰 ? '알겠어요' : '바탕화면에 붙이기'}</button>
          <div className="wg-end"><button className="press wg-no" onClick={닫기}>닫기</button><button className="press wg-no" onClick={그만}>더 이상 보지 않기</button></div>
        </div>
      </div>
    </Portal>
  )
}
