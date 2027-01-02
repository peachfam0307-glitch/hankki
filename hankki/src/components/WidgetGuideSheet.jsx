// 📱📣 한끼 위젯 안내 여섯 장 — 띄울지 말지는 WidgetGuide.jsx 가 정한다(여기는 «열 때»만 받는 그림과 글)
import { useRef, useState } from 'react'
import Portal from './Portal'
import { useModalBack } from '../useBackHandler'
import { 앱안인가 } from '../nativeAuth'
import peng from '../assets/ui/widget/peng.webp'
import buy from '../assets/ui/widget/buy.webp'
import both from '../assets/ui/widget/both.webp'
import food from '../assets/ui/widget/food.webp'
import money from '../assets/ui/widget/money.webp'
import gom from '../assets/ui/widget/gom.webp'
import ppyomi from '../assets/ui/widget/ppyomi.webp'
import karong from '../assets/ui/widget/karong.webp'
import kkobi from '../assets/ui/widget/kkobi.webp'
import 가방 from '../assets/ui/widget/k-bag.webp'
import 연필 from '../assets/ui/widget/k-pen.webp'
import 얼굴 from '../assets/ui/widget/k-app.webp'
import 달력 from '../assets/ui/widget/k-cal.webp'

const 소개 = [
  [buy, gom, 122, '한끼 위젯이 생겼어요', '장보기, 가계부, 레시피를 바탕화면에서'],
  [both, peng, 104, '앱을 안 열고 적어요', '위젯에 적으면 앱에도 똑같이'],
  [food, ppyomi, 114, '요리를 고르면 재료가 쏙', '살 것이 장보기에 담겨요'],
  [money, karong, 116, '쓴 돈도 톡 적어요', '오늘, 이번 주, 이번 달이 한눈에'],
]

// 🔘 위젯 아래쪽 그림 단추의 뜻 — 단추에서 글자를 빼서 처음 보는 사람이 모를 수 있다(창업자 2027-01-02 「1번으로 넣어줘」)
//   ⛔ 위젯 단추를 바꾸면 여기도 같이 바꾼다 — ShoppingWidget.java · WidgetViews.swift
const 단추 = [
  ['장보기', [[null, '살 것 적기'], [가방, '사러가기'], [연필, '고치기']]],
  ['가계부', [[null, '쓴 돈 적기'], [얼굴, '앱 가계부'], [달력, '기간 · 금액']]],
]

export default function WidgetGuide({ onClose, onPin }) {
  // onClose(영영) — 뒤로가기·바깥·「닫기」는 오늘만, 「더 이상 보지 않기」·「알겠어요」는 영영
  const 닫기 = () => onClose(false), 그만 = () => onClose(true)
  useModalBack(닫기)
  const 줄 = useRef(null), [몇, set몇] = useState(0)
  const 아이폰 = 앱안인가(), 끝 = 몇 === 소개.length + 1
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
              <div className="wg-art wg-keys">
                {단추.map(([칸, 셋]) => (
                  <div key={칸}>
                    <em>{칸}</em>
                    <ul>{셋.map(([그림, 말]) => <li key={말}><i data-plus={!그림}>{그림 ? <img src={그림} alt="" draggable={false} /> : '＋'}</i>{말}</li>)}</ul>
                  </div>
                ))}
              </div>
              <h2>그림을 누르면 돼요</h2><p>위젯 아래쪽 단추예요</p>
            </section>
            <section className="wg-one">
              <div className="wg-art">
                <ol>{단계.map((말, i) => <li key={말}><b>{i + 1}</b>{말}</li>)}</ol>
                <img className="wg-pal" src={kkobi} alt="" draggable={false} style={{ height: 72 }} />
              </div>
              <h2>{아이폰 ? '이렇게 붙여요' : '바탕화면에 붙여 볼까요?'}</h2><p>{아이폰 ? '세 단계면 끝나요' : '단추가 안 되면 이렇게 붙여요'}</p>
            </section>
          </div>
          <div className="wg-dots" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} data-on={i === 몇} />)}</div>
          <button className="btn-primary press wg-go" onClick={!끝 ? 넘기기 : 아이폰 ? 그만 : onPin}>{!끝 ? '다음' : 아이폰 ? '알겠어요' : '바탕화면에 붙이기'}</button>
          <div className="wg-end"><button className="press wg-no" onClick={닫기}>닫기</button><button className="press wg-no" onClick={그만}>더 이상 보지 않기</button></div>
        </div>
      </div>
    </Portal>
  )
}
