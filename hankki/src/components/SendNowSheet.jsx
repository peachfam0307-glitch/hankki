import Portal from './Portal'
import Icon from './Icon'
import { sharePendingNow, saveShareFiles } from '../shareCover'
import { useLayerBack } from '../useBackHandler'
import uiDuoHi from '../assets/stickers/photo/gp_duohi.png'

// 📮📮 **「지금 보내기」 — 다 만들었는데 «공유 허가»가 끊겼을 때 띄운다.**
//
//   ⛔ 폰의 Web Share 는 사용자가 누른 «직후»에만 열린다(user activation).
//      그런데 표지·카드를 사진으로 뜨는 데 십수 초가 걸려, 다 만들어 놓고도
//      허가가 만료돼 «다운로드»로 밀려났다 — 창업자가 세 번 제보한 그 증상이다
//      (2026-08-03 「먹통」 · 08-04 「다운로드」 · 08-05 *"내가만든표지는안돼"*).
//
//   ⭐ 이 버튼을 누르는 건 «새 터치»라 허가가 살아 있다 → 공유창이 반드시 열린다.
//      기다림을 없애는 대신 **한 번 더 누르게** 한다. 저장은 이제 «밀려나는 것»이 아니라 «고르는 것».
//
//   📌 랜덤 카드(`ShareDrawCard`)에도 같은 장치가 있다. **두 곳을 같이 고쳐야 한다** —
//      한쪽만 고쳐서 오래 남았던 적이 있다(카드 푸터 주소 · v8.41→08-04).
//   🗣🗣 **[2026-08-28] `onShared` 를 붙였다 — 여기가 「리뷰가 안 뜬다」의 «네 번째» 구멍이었다.**
//      📮 창업자 = *"리뷰 안떠..ㅠㅠ"* (v11.74 로 `sendCover` 를 고친 «뒤»에도)
//      ⛔ 그날 낮에 고친 건 `sendCover` 가 «바로» 공유에 성공하는 길뿐이었다.
//         그런데 창업자 폰은 캡처가 십수 초 걸려 **허가가 끊기는 쪽**으로 간다 —
//         그게 이 시트다(창업자가 08-03·08-04·08-05 세 번 제보한 그 증상).
//         → 「지금 보내기」로 **공유는 진짜로 성공하는데** `sendCover` 의 `finally` 는 벌써 지나가서
//           `자랑보냄` 이 false 로 되돌려진 뒤였다. **보냈는데 아무도 안 물어본다.**
//      📌 어제 내가 이 파일 옆에 *"「한 곳만 감쌌다」는 말이 맞으려면 그 한 곳을 «모든 길»이 지나가야 한다"*
//         라고 적어놓고 **이 길을 안 셌다.** `ShareDrawCard` 는 「지금 보내기」까지 `go()` 를 지나가서 멀쩡한데,
//         `sendCover` 쪽은 이 시트가 `sharePendingNow` 를 «직접» 불러서 빠져나갔다.
//      ⛔ 취소(AbortError)·「사진으로 저장」은 «안» 부른다 — 안 보낸 사람에게는 안 청한다.
//   📜 [창업자 2026-12-28] 「레시피도 보내기」(이어보내기)는 없앴다 — 레시피가 표지 아래에 이어 붙어 한 장으로 간다.
export default function SendNowSheet({ pending, onClose, onShared }) {
  // ⛔ 랜덤 카드와 «같은 구멍» — 뒤로가기 층에 없어서 뒤로 누르면 홈으로 샌다
  //    (창업자 2026-08-23 *"뒤로가기할때야. 닫기누르면 그대로있어"*).
  // ⭐ 이 시트는 «늘 붙어 있고» `pending` 이 없을 때 null 을 돌려준다 → 마운트 ≠ 열림.
  //    그래서 `useModalBack`(마운트=열림)이 아니라 `useLayerBack`(열릴 때만)이 맞다.
  // ⛔ 훅은 조건부 `return` «앞»에 둔다 — 뒤에 두면 열릴 때 훅 개수가 달라져 앱이 죽는다
  //    (2026-08-20 메모지에서 실제로 겪었다).
  useLayerBack(!!pending, onClose)
  if (!pending) return null
  const send = () => {
    const t = sharePendingNow(pending)
    if (t) { t.then(() => { onShared?.(); onClose() }).catch((e) => { if (e && e.name === 'AbortError') onClose() }); return }
    saveShareFiles(pending.files) // 이 폰은 파일 공유 자체가 안 된다
    onClose()
  }
  return (
    <Portal>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ position: 'fixed', inset: 0, zIndex: 320, background: 'rgba(30,26,22,.62)', backdropFilter: 'blur(2px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 }}
      >
        <img src={uiDuoHi} alt="" draggable={false} style={{ width: 64, height: 64, objectFit: 'contain' }} />
        <div style={{ color: '#fff', fontSize: 18.5, fontWeight: 800 }}>표지가 다 됐어요</div>
        <div style={{ color: 'rgba(255,255,255,.8)', fontSize: 15.5, textAlign: 'center', lineHeight: 1.55 }}>
          그리는 데 시간이 걸려서 한 번 더 눌러야 해요.<br />아래를 누르면 바로 보내집니다.
        </div>
        <button className="press" onClick={send}
          style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8, padding: '15px 34px', borderRadius: 999, background: '#fffdf8', color: '#5d3410', fontWeight: 800, fontSize: 18, border: 'none' }}>
          <Icon name="share" size={18} stroke={2.2} />지금 보내기
        </button>
        <button className="press" onClick={() => { saveShareFiles(pending.files); onClose() }}
          style={{ padding: '9px 18px', background: 'transparent', color: 'rgba(255,255,255,.85)', fontSize: 16.5, fontWeight: 700, border: 'none' }}>
          사진으로 저장할게요
        </button>
      </div>
    </Portal>
  )
}
