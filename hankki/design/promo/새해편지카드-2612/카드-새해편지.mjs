// 💌 새해 인사 편지 카드 (창업자 글 2026-12-31 · 「네가 예쁘게 카드로 만들어 줄래?」 · 「짧게 담으면 맛이 안살텐데」 → 문장은 거의 그대로, 나누기만)
//   node 카드-새해편지.mjs   → 01.png … (1080×1350)
import { createRequire } from 'module'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
const { chromium } = createRequire('/home/user/dep/hankki/scripts/x.mjs')('playwright')
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname), 읽 = (p) => readFileSync(join(여기, p))
const 그림 = (p) => `data:image/png;base64,${읽(p).toString('base64')}`
const 장 = (n) => 그림(`../새해첫한끼릴스-2701/장면그림/${n}.png`), 밤 = 장('장면6-연말밤'), 둘 = 장('장면3-마주앉아'), 아침 = 장('장면1-새해아침'), 떡국 = 장('장면2-떡국')
const 감사 = 그림('감사그림.png')   // 힉스필드 bf11bd1b (1크레딧 · 창업자 「카드는 새로 하나 뽑아줘 감사의 마음을 담아서」) 880×1168
const 친 = (n) => 그림(`../위젯릴스-2701/장면그림/${n}-투명.png`)
const 글꼴 = 읽('../이번주한끼/1월/fonts-gowunbatang.css').toString()
// 그림 창 = 752×1344 그림에서 (x, y)부터 폭 w 만큼
const 창 = (src, x, y, w, h = 500, 폭 = 752) => { const k = 936 / w; return `<div class="win" style="height:${h}px"><img src="${src}" style="width:${폭 * k}px;left:${-x * k}px;top:${-y * k}px"></div>` }
const 줄 = (t) => t.trim().split('\n').map((l) => (l.trim() ? `<p>${l.trim()}</p>` : '<p class="gap"></p>')).join('')
const 편지 = (그, 글) => `<div class="card letter">${그}<div class="txt">${줄(글)}</div></div>`
const 가족 = [['꼬르곰', 440, '저'], ['카롱', 398, '남편'], ['펭펭', 318, '우리 아이']].map(([n, h, 말]) => `<figure><img src="${친(n)}" style="height:${h}px"><figcaption>${말}</figcaption></figure>`).join('')
const 고마운분 = ['가계부 요청해 주신 분', '꾸미기를 1시간 넘게 해 보셨던 분', '외국에서도 한끼 써 주시는 분', '잘 쓰고 있다며 응원해 주셨던 지인분들', '릴스만 올리면 꼭 좋아요 눌러 주시는 분', '레시피 저장만 수십 편 해 주시는 분', '가끔이라도 들어와서<br>레시피 보고 요리해 주시는 분들']
const 카드들 = [
  `<div class="card cover"><img src="${감사}"><div class="ttl"><small>한끼 개발자가 전하는 새해 인사</small><h1>한끼가 저를<br>살렸어요</h1></div></div>`,
  편지(창(밤, 340, 400, 412), `안녕하세요, 저는 한끼 개발자입니다.
    처음 인사드려요.

    솔직히 고백하자면 한끼의 시작은요.
    아이가 고등학교에 들어가면서
    올해 심적으로 참 많이 힘들었거든요.
    <b>이러다 큰일 나겠다 싶어서
    시작한 일이었답니다.</b>`),
  편지(창(밤, 200, 1040, 552), `저는 요리하는 것도 좋아하고,
    가성비 따지며 물건 사는 것도,
    아기자기하고 귀여운 것도 참 좋아해요.

    아이 키우면서 SNS 레시피를 보며
    해 보겠다고 저장만 수백 개를 했는데
    <b>막상 하려고 보면 못 찾겠더라고요.</b>`),
  편지(창(아침, 60, 560, 500), `내가 편하게 쓸 수 있는 앱을 만들어 보자,
    가벼운 마음으로 시작했는데
    하루 종일 앉아 만드는 게 너무 즐겁고
    제 생각을 구현해 내는 시간 동안은
    <b>스트레스도, 아이 생각도
    다 사라지더라고요.</b>`),
  편지(창(떡국, 0, 770, 752), `주부로만 살아오던 제가 아주 오랜만에
    <b>가치 있는 사람이 된 것 같달까요?</b>
    한끼가 저에게는 구세주였습니다. 하하.

    사춘기 자녀를 둔 부모님들 많으시죠?
    힘든 시간을 보내고 계시리라 생각해요.`),
  편지(창(둘, 0, 690, 752), `그래도 또 유기농 먹여 키운
    <b>미우나 고우나 내 새끼 아닙니까..</b>

    금이야 옥이야 키웠지만 말도 안 듣고,
    편의점에 마라에 공차에..
    몸에 안 좋은 건 다 먹고 다니지만요 ㅠ`),
  `<div class="card letter"><div class="fam">${가족}</div><div class="txt">${줄(`저희 아이와 꼭 닮은 펭펭과
    남편 닮은 카롱,
    <b>그리고 저는 꼬르곰으로 빙의해</b>
    올해 8월에 첫 시작을 했는데
    내일이면 해가 바뀐다니
    믿기지 않네요.`)}</div></div>`,
  `<div class="card thanks"><h2>고맙습니다</h2><ul>${고마운분.map((t) => `<li>${t}</li>`).join('')}</ul><div class="txt">${줄(`덕분에 오늘도 뭘 더 넣을까
    고민에 고민을 하고 있는 것 같아요.
    <b>고개 숙여 감사드립니다.</b>`)}</div></div>`,
  편지(창(감사, 330, 590, 550, 500, 880), `아직은 유저도 적고 홍보도 어떻게 해야 할지
    몰라 허둥지둥 열심히만 하고 있지만
    2027년 새해에는 한끼가 좀 더 많은 분들께
    다가가길 조심스레 바라봅니다.

    스트레스 받으면 쓰던 돈, <small>(시발비용)</small>
    지금은 한끼에 다 투자하고 있어요 ㅋㅋ
    <b>한끼가 저에게는 참 소중합니다.</b>`),
  `<div class="card last"><div class="txt">${줄(`언젠가 소액이라도 수익이 나는 그날을 꿈꾸며
    열심히 해 볼게요.
    한끼 많이 사랑해 주세요!`)}</div><h1>새해 복<br>많이 받으세요!</h1><div class="all"><img src="${친('뾰미')}" style="height:268px"><img src="${친('카롱')}" style="height:302px"><img src="${친('꼬르곰')}" style="height:333px"><img src="${친('펭펭')}" style="height:240px"><img src="${친('꼬비')}" style="height:115px"></div><div class="pill">App Store · Google Play 「한끼 레시피북」</div></div>`,
]
const html = `<meta charset=utf8><style>${글꼴}.txt small{font-size:.8em;color:#8a7461}
*{box-sizing:border-box;margin:0}body{width:1080px;font-family:'Gowun Batang',serif;color:#4a3a2c;-webkit-font-smoothing:antialiased}
.card{position:relative;width:1080px;height:1350px;overflow:hidden;padding:72px;background:radial-gradient(circle at 50% 30%,#fffaf0,#f8ecd9)}
.letter{display:flex;flex-direction:column}.letter .txt{margin:auto 0}
.win{flex:none;position:relative;width:936px;border-radius:44px;overflow:hidden;box-shadow:0 12px 34px rgba(120,80,40,.16)}.win img{position:absolute}
.txt{text-align:center;font-size:46px;line-height:1.66;letter-spacing:-.8px}.txt .gap{height:34px}.txt b{font-weight:700;color:#a2562c}
.cover{padding:0}.cover img{position:absolute;width:1080px;top:-50px}.ttl{position:absolute;left:0;right:0;top:58px;text-align:center}.ttl small{font-size:39px;font-weight:700;color:#a2562c}.ttl h1{font-size:104px;line-height:1.18;margin-top:10px;letter-spacing:-2px}
.fam{flex:none;display:flex;align-items:flex-end;justify-content:center;gap:34px;height:540px}.fam figure{text-align:center}.fam figcaption{margin-top:16px;font-size:38px;font-weight:700;color:#a2562c}
.thanks h2{font-size:80px;text-align:center;margin:0 0 22px;color:#a2562c}.thanks ul{list-style:none;padding:0}.thanks li{font-size:41px;line-height:1.4;text-align:center;padding:17px 0;border-bottom:2px dashed #e2cdb0}.thanks .txt{margin-top:36px;font-size:43px;line-height:1.55}
.last{padding-top:84px}.last h1{font-size:108px;line-height:1.24;text-align:center;margin-top:44px;color:#a2562c;letter-spacing:-2px}.all{position:absolute;left:0;right:0;bottom:158px;display:flex;align-items:flex-end;justify-content:center;gap:4px}.pill{position:absolute;left:50%;bottom:56px;transform:translateX(-50%);white-space:nowrap;font-size:34px;font-weight:700;padding:17px 38px;border-radius:99px;background:#fff;box-shadow:0 5px 16px rgba(120,80,40,.14)}
</style>${카드들.join('')}`
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1350 } })
await p.setContent(html, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready)
const c = await p.$$('.card')
for (let i = 0; i < c.length; i++) await c[i].screenshot({ path: join(여기, `${String(i + 1).padStart(2, '0')}.png`) })
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.card')].map((c, i) => [i + 1, Math.round(Math.max(...[...c.querySelectorAll('p,li,h1,h2,.pill')].map((e) => e.getBoundingClientRect().bottom - c.getBoundingClientRect().top))), Math.max(...[...c.querySelectorAll('p')].map((e) => Math.round(e.getBoundingClientRect().height)))]))))
await b.close()
