// 💌 목요일 「말 대신 카드」 2편부터 — 편마다 훅·답장·끝 반전만 바꾼다 (훅 시안 = docs/레시피카드-훅시안-15편-2026-12-28.md · 창업자 「15편 이대로 확정」)
//   카드 = 앱 실제 캡처(배포 저장소 scripts/_shot-말대신카드-1228.mjs → 카드-<편>/) · 훅 = 힉스 3초(장면영상/훅-<편>.mp4) 또는 코드 움직임
//   꼬비는 다른 친구보다 작게(창업자 2026-12-28 「꼬비는 작게 넣어줘.」)
// 실행: EP=0114 node design/promo/말대신카드-2702/릴스-시리즈.mjs   (PREVIEW=1,5 면 그 초만 png)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { 앱아이콘, 그림파일, 스토어, 이즈JS } from '../이번주한끼/12월/공통.mjs'
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname), 앱 = process.env.DATA || '/home/user/dep/hankki', 편 = process.env.EP || '0114', FPS = 24
const 작업 = `/tmp/claude-0/말대신카드-작업/${편}`; mkdirSync(작업, { recursive: true })
const 풀 = (k) => 그림파일(join(앱, `src/assets/sharepool/${k}.png`))
const 음 = (k) => { const n = join(앱, `public/ev/newyear/${k}.webp`); return 그림파일(existsSync(n) ? n : join(앱, `src/assets/stickers/photo/${k}.png`)) }
const 편들 = {
  '0114': { 이름: '말대신카드-0114-답장이한글자', 훅: ['정성껏 보냈더니', '답장이 한 글자'], 훅나: '오늘 저녁 이거 어때?<br>진짜 맛있겠지? 내가 해줄까?', 훅답: '응', 꼴: '답장', 카드: [
    { 누구: '남편에게', 나: '오늘 저녁 이거 어때?', 답: '응', 음식: 'fe_526', 바탕: '#e7eedf', 뒷장: 1 },
    { 누구: '딸에게', 나: '저녁에 이거 해줄까?', 답: '헐', 음식: 'fe_134', 바탕: '#f6e6ea' },
    { 누구: '친구에게', 나: '주말에 이거 먹자', 답: '콜', 음식: 'basic-ig-c3tptszp7t2', 바탕: '#fbe6d8', 원본: '레시피 · an.e_kitchen' },
    { 누구: '엄마에게', 나: '엄마, 나 이거 먹고 싶어', 답: '와', 음식: 'basic-ig-dgpl7lrnuiw', 바탕: '#dcefe5', 원본: '레시피 · bani.yum' }],
    반전: ['‘응’ 보낸 사람은', '벌써 앉아 있어요'], 반전컷: 'win_peng_02', 댓: '답장 뭐라고 왔어요? 댓글로!' },
  '0121': { 이름: '말대신카드-0121-속보입니다', 훅: ['속보입니다', '저녁이 정해졌어요'], 훅컷: 'win_karong_02', 꼴: '속보', 카드: [
    { 누구: '속보 하나', 나: '오늘 찌개는 쌈장으로', 음식: 'basic-ig-c9mm6zwjstr', 친구: 'win_karong_04', 바탕: '#ece6d8', 원본: '레시피 · one_home.mag' },
    { 누구: '속보 둘', 나: '계란찜, 순두부를 만나다', 음식: 'basic-ig-c0i4nefstfe', 친구: 'win_ppyomi_02', 바탕: '#e3ebe2', 원본: '레시피 · jibbab_doumi' },
    { 누구: '속보 셋', 나: '반찬 걱정, 어묵이 해결', 음식: 'fh_k34', 친구: 'win_gom_01', 바탕: '#f6e3d6', 뒷장: 1 },
    { 누구: '속보 넷', 나: '퇴근길 발걸음 빨라져', 음식: 'n3052', 친구: 'win_peng_03', 바탕: '#e6e2f0' }],
    반전: ['내일 저녁은', '아직 미정입니다'], 반전컷: 'win_karong_03', 댓: '우리 집 속보는? 댓글로!' },
  '0128': { 이름: '말대신카드-0128-꼬비배달사고', 훅: ['꼬비가 카드를', '잘못 배달했어요'], 꼴: '배달', 카드: [
    { 누구: '운동 끝난 카롱에게', 나: '버거가 왔어요', 답: '…오늘만 먹을게요', 음식: 'basic-ig-c5r3tudvsvd', 친구: 'win_karong_02', 바탕: '#f9e3dc', 원본: '레시피 · yun_mom85' },
    { 누구: '브런치 기다린 뾰미에게', 나: '더덕무침이 왔어요', 답: '어? 이거 맛있네', 음식: 'basic-deodeok-muchim-biryong', 친구: 'win_ppyomi_01', 바탕: '#e2ebf6', 원본: '레시피 · 요리왕비룡 셰프TV' },
    { 누구: '말 없는 펭펭에게', 나: '브리또가 왔어요', 답: '…나쁘지 않아', 음식: 'n3034', 친구: 'win_peng_04', 바탕: '#efe8dc', 뒷장: 1 },
    { 누구: '밥 기다린 꼬르곰에게', 나: '찰떡이 왔어요', 답: '두 개 더 주세요', 음식: 'gr_007', 친구: 'win_gom_02', 바탕: '#e4eedf' }],
    반전: ['잘못 보냈는데', '다 좋아하네요'], 반전컷: 'win_kkobi_01', 댓: '어떤 카드 받고 싶어요? 댓글로!' },
}
const E = 편들[편]; if (!E) { console.error('⛔ 없는 편', 편, Object.keys(편들).join(' ')); process.exit(1) }
const 카 = (n) => 그림파일(join(여기, `카드-${편}/${n}.jpg`)), 글꼴 = readFileSync(join(여기, '../이번주한끼/1월/fonts-gowunbatang.css'), 'utf8')
const 작나 = (k) => (/^kb_|kkobi/.test(k) ? ' 작' : '')
const 장 = []; let 총 = 0; const 넣 = (길, o) => { 장.push({ s: 총, e: +(총 + 길).toFixed(2), ...o }); 총 = +(총 + 길).toFixed(2) }
넣(3, { 훅: 1 })
const 곳 = JSON.parse(readFileSync(join(여기, '보내기/누를곳.json'), 'utf8')); 넣(3.4, { 보내기: [곳['1'], 곳['3']] })
E.카드.forEach((c, j) => 넣(c.뒷장 ? 5 : 3.1, { 판: j, 뒷장: !!c.뒷장 }))
넣(2.8, { 반전: 1 }); 넣(2.8, { 끝: 1 })
const 훅영상 = join(여기, `장면영상/훅-${편}.mp4`), 훅방 = join(작업, '훅'); let 훅수 = 0
if (!E.훅컷) { rmSync(훅방, { recursive: true, force: true }); mkdirSync(훅방); execFileSync('ffmpeg', ['-loglevel', 'error', '-i', 훅영상, '-vf', `fps=${FPS},scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920`, '-q:v', '2', join(훅방, '%04d.jpg')]); 훅수 = readdirSync(훅방).length }
const 띠 = '속보 · 오늘 저녁 정해져 · 냉장고 앞 서성임 종료 · 배달 앱 닫혀 · 숟가락 전원 집합 · '
const 장면html = 장.map((x, i) => {
  if (x.훅) return E.훅컷
    ? `<section id="c${i}" class="호외"><div class="빛"></div><img class="훅컷" src="${풀(E.훅컷)}"><img class="신문" src="${카('1-1')}"><div class="띠"><span>${띠.repeat(3)}</span></div><div class="말"><p class="속">${E.훅[0]}</p><p class="큰">${E.훅[1]}</p></div></section>`
    : `<section id="c${i}"><img class="그림" src="file://${훅방}/0001.jpg"><div class="말"><p>${E.훅[0]}</p><p class="큰">${E.훅[1]}</p></div>${E.훅답 ? `<div class="훅나">${E.훅나}</div><div class="훅답">${E.훅답}</div>` : ''}</section>`
  if (x.보내기) return `<section id="c${i}" class="보냄"><div class="말"><p>레시피에서</p><p class="큰">이것만 누르면</p></div><div class="말"><p>예쁜 카드가</p><p class="큰">톡!</p></div><div class="폰"><div class="화통"><img class="ㄱ" src="${그림파일(join(여기, '보내기/1.png'))}"><img class="ㄴ" src="${그림파일(join(여기, '보내기/3.png'))}"><div class="고리" style="left:${x.보내기[0][0] * 100 - 1.5}%;top:${x.보내기[0][1] * 100 - 0.6}%;width:${x.보내기[0][2] * 100 + 3}%;height:${x.보내기[0][3] * 100 + 1.2}%"></div><div class="손" style="left:${(x.보내기[0][0] + x.보내기[0][2] / 2) * 100}%;top:${(x.보내기[0][1] + x.보내기[0][3] / 2) * 100}%"></div></div></div></section>`
  if (x.반전) return `<section id="c${i}" class="반전"><div class="말"><p>${E.반전[0]}</p><p class="큰">${E.반전[1]}</p></div><img class="반컷${작나(E.반전컷)}" src="${풀(E.반전컷)}"><div class="댓">${E.댓}</div></section>`
  if (x.끝) return `<section id="c${i}" class="끝"><div class="끝말"><p>예쁜 카드로 톡</p><p class="큰">레시피 카드 보내기</p></div><div class="알약"><img src="${앱아이콘}"><span>${스토어}<br>「한끼 레시피북」 검색</span></div></section>`
  const c = E.카드[x.판], n = x.판 + 1
  return `<section id="c${i}" class="판 ${E.꼴}" style="background:${c.바탕}"><div class="누구">${c.누구}</div><div class="톡">${c.나}</div><div class="카드칸"><div class="창"><div class="두루"><img class="앞" src="${카(n + '-1')}">${c.뒷장 ? `<img class="뒤" src="${카(n + '-2')}">` : ''}</div></div></div>${c.답 ? `<div class="답${c.답.length < 3 ? ' 한자' : ''}">${c.답}</div>` : ''}${E.꼴 === '배달' ? '<div class="도장">잘못<br>배달</div>' : ''}${c.원본 ? `<div class="원본">${c.원본}</div>` : ''}<img class="음식" src="${음(c.음식)}">${c.친구 ? `<img class="친구${작나(c.친구)}" src="${풀(c.친구)}">` : ''}</section>`
}).join('')
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${글꼴}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#f4f6f1;font-family:'Gowun Batang',serif;color:#3f4a38}
section{position:absolute;inset:0;opacity:0;overflow:hidden}.그림{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.말{position:absolute;left:0;right:0;top:170px;text-align:center;z-index:9}.말 p{margin:0;font-size:84px;line-height:1.4;white-space:nowrap;text-shadow:0 0 18px #fff,0 0 30px #fff}.말 .큰{font-weight:700;font-size:132px}
.훅나{position:absolute;right:70px;top:520px;background:#ffe36e;border-radius:44px 44px 10px 44px;padding:20px 40px;font-size:46px;line-height:1.4;font-weight:700;box-shadow:0 14px 34px rgba(80,60,40,.2);transform-origin:100% 100%}
.훅답{position:absolute;left:70px;top:700px;background:#fff;border-radius:60px 60px 60px 14px;padding:26px 62px;font-size:120px;font-weight:700;box-shadow:0 18px 44px rgba(80,60,40,.24);transform-origin:0 100%}
.호외{background:#efe8d6}.빛{position:absolute;left:-600px;top:0;width:2280px;height:2280px;background:repeating-conic-gradient(#e6dcc3 0 8deg,#efe8d6 8deg 16deg);border-radius:50%}.훅컷{position:absolute;left:50%;top:640px;height:1000px}.신문{position:absolute;left:190px;top:1010px;width:700px;border-radius:14px;box-shadow:0 30px 70px rgba(60,45,20,.4)}
.띠{position:absolute;left:0;right:0;bottom:70px;height:110px;background:#c8301f;color:#fff;font-size:56px;font-weight:700;line-height:110px;white-space:nowrap;overflow:hidden;z-index:8}.띠 span{display:inline-block}.호외 .속{display:inline-block;background:#c8301f;color:#fff;padding:0 46px;text-shadow:none!important;font-weight:700}
.누구{position:absolute;left:0;right:0;top:110px;text-align:center;font-size:92px;font-weight:700;white-space:nowrap}
.톡{position:absolute;left:50%;top:266px;background:#fff;border-radius:46px;padding:20px 44px;font-size:52px;font-weight:700;white-space:nowrap;box-shadow:0 10px 28px rgba(80,60,40,.14)}
.속보 .누구{display:inline-block;left:50%;right:auto;transform:translateX(-50%);background:#c8301f;color:#fff;padding:4px 50px;font-size:78px}.속보 .톡{background:none;box-shadow:none;font-size:72px;padding:0;top:262px}
.카드칸{position:absolute;left:140px;top:420px;width:800px;height:1000px;perspective:2400px}.카드칸 .창{border-radius:40px;overflow:hidden;max-height:1000px;box-shadow:0 26px 60px rgba(80,60,40,.26);background:#fbf6ec}.카드칸 img{display:block;width:100%}
.답{position:absolute;left:70px;top:1450px;z-index:6;background:#fff7d6;border-radius:56px 56px 56px 12px;padding:24px 52px;font-size:64px;font-weight:700;white-space:nowrap;box-shadow:0 14px 34px rgba(80,60,40,.22);transform-origin:0 100%}.답.한자{font-size:190px;padding:14px 84px;line-height:1.25}
.배달 .답{left:380px;top:1650px;font-size:58px}.도장{position:absolute;right:86px;top:380px;z-index:6;border:10px solid #d2452f;color:#d2452f;border-radius:26px;font-size:62px;font-weight:700;line-height:1.1;padding:16px 24px;text-align:center;background:rgba(255,253,246,.88)}
.원본{position:absolute;left:0;right:0;bottom:40px;text-align:center;font-size:34px;color:#6d6a5c}.배달 .원본{text-align:right;right:60px;left:auto}
.음식{position:absolute;right:40px;top:1270px;width:440px;filter:drop-shadow(0 16px 22px rgba(80,60,40,.28))}.친구{position:absolute;left:30px;bottom:96px;height:450px;z-index:5}.친구.작{height:330px}
.보냄{background:#fdeee6}.폰{position:absolute;left:210px;top:520px;width:660px;height:1320px;border-radius:64px;overflow:hidden;background:#fff;border:14px solid #3b2f25;box-sizing:border-box;box-shadow:0 30px 80px rgba(80,50,20,.28)}.화통{position:absolute;inset:0}.화통 img{position:absolute;inset:0;width:100%;height:100%}.고리{position:absolute;border-radius:999px;border:7px solid #ffd54a;box-sizing:border-box;box-shadow:0 0 0 3000px rgba(40,28,18,.5),0 0 34px 10px rgba(255,213,74,.95)}.손{position:absolute;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;background:rgba(255,255,255,.75);border:6px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.35)}
.반전{background:#f3f6ee}.반컷{position:absolute;left:50%;bottom:470px;height:860px}.반컷.작{height:560px;bottom:560px}.댓{position:absolute;left:50%;bottom:250px;transform:translateX(-50%);background:#f0644e;color:#fff;font-size:54px;font-weight:700;border-radius:999px;padding:18px 50px;white-space:nowrap}
.끝{background:#f4f6f1}.끝말{position:absolute;top:640px;left:0;right:0;text-align:center;color:#4a3a2a}.끝말 p{margin:0;font-size:64px}.끝말 .큰{font-size:104px;font-weight:700;margin-top:14px}
.알약{position:absolute;left:50%;top:1140px;transform:translateX(-50%);display:flex;align-items:center;gap:26px;background:#fff;border-radius:999px;padding:22px 46px 22px 22px;box-shadow:0 12px 40px rgba(80,50,20,.15);white-space:nowrap}.알약 img{width:110px;height:110px;border-radius:26px}.알약 span{font-size:38px;color:#4a3a2a;line-height:1.35}
#c0 .말{top:270px}#c0 .훅나{top:610px}#c0 .훅답{top:790px}
</style></head><body>${장면html}<script>${이즈JS}
const 장=${JSON.stringify(장)},꼴='${E.꼴}',훅컷=${!!E.훅컷},훅수=${훅수}
const 통=(v)=>v<=0?0:v>=1?1:1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2)
window.render=async(t)=>{const 기다=[];장.forEach((x,i)=>{const el=document.getElementById('c'+i),u=t-x.s,보=t>=x.s&&(t<x.e||i===장.length-1);el.style.opacity=보?1:0;if(!보)return
 const q=(c)=>el.querySelector(c),L=x.e-x.s
 if(x.훅){const b=q('.큰');b.style.opacity=이즈((u-0.45)/0.3);b.style.transform='scale('+(0.8+0.2*통((u-0.45)/0.4))+')'
  if(훅컷){q('.빛').style.transform='rotate('+u*14+'deg)';const v=통((u-0.05)/0.5);q('.훅컷').style.transform='translateX(-50%) translateY('+(900*(1-v)+Math.sin(u*5)*10)+'px)';const n=이즈((u-0.35)/0.6);q('.신문').style.opacity=u>0.35?1:0;q('.신문').style.transform='rotate('+(-1080*(1-n)-4+Math.sin(u*3)*1.2)+'deg) scale('+(0.08+0.92*n+(u>0.95&&u<1.1?0.05:0))+')';q('.띠 span').style.transform='translateX('+(-u*330)+'px)';return}
  const g=q('.그림'),src='file://${훅방}/'+String(Math.min(훅수,Math.floor(u*${FPS})+1)).padStart(4,'0')+'.jpg';if(decodeURI(g.src)!==src){g.src=src;기다.push(g.decode().catch(()=>{}))}
  const d=q('.훅답');if(d){const m=q('.훅나');m.style.opacity=u>0.15?1:0;m.style.transform='scale('+통((u-0.15)/0.3)+')';d.style.opacity=u>1.4?1:0;d.style.transform='scale('+통((u-1.4)/0.35)+')'}return}
 if(x.보내기){const r=x.보내기[0],탭=2.1,둘=u>=탭+0.15,z=이즈((u-1.05)/0.4),c=q('.화통'),확=둘?1:1+0.75*z
  q('.폰').style.transform='translateY('+(500*(1-통(u/0.35)))+'px)';c.style.transformOrigin=(r[0]+r[2]/2)*100+'% '+(r[1]+r[3]/2)*100+'%';c.style.transform='translate('+(둘?0:-78*z)+'px,'+(둘?0:-120*z)+'px) scale('+확+')'
  const m=el.querySelectorAll('.말');m[0].style.opacity=둘?0:1;m[1].style.opacity=둘?1:0;m[1].style.transform='scale('+(0.7+0.3*통((u-탭-0.12)/0.3))+')'
  q('.ㄱ').style.opacity=둘?0:1;q('.ㄴ').style.opacity=둘?1:0;q('.고리').style.opacity=둘?0:이즈((u-0.55)/0.2)*(0.72+0.28*Math.sin(u*15));const h=q('.손');h.style.opacity=u>1.55&&!둘?1:0;h.style.transform='scale('+(u>탭-0.12?0.65:1.25-0.25*이즈((u-1.55)/0.3))+')';return}
 if(x.반전){el.style.opacity=이즈(u/0.15);const v=통((u-0.15)/0.5);q('.반컷').style.transform='translateX(-50%) translateY('+(1200*(1-v)-Math.abs(Math.sin(u*4))*18)+'px)';const b=q('.큰');b.style.opacity=이즈((u-0.5)/0.25);const d=q('.댓');d.style.opacity=이즈((u-1.1)/0.25);d.style.transform='translateX(-50%) scale('+(1+0.03*Math.sin(u*7))+')';return}
 if(x.끝){el.style.opacity=이즈(u/0.3);q('.알약').style.opacity=이즈((u-0.4)/0.4);return}
 const v=통(u/0.45),나=이즈((u-(L-0.22))/0.22),k=q('.카드칸'),돌=꼴==='배달'?(x.판%2?-1:1)*40*(1-v):10*(1-v)
 k.style.transform='translate('+(-1100*나)+'px,'+((꼴==='배달'?-1500:1300)*(1-v))+'px) rotate('+(돌-8*나+Math.sin(u*1.6)*0.7)+'deg)'
 q('.누구').style.opacity=이즈(u/0.2);const o=q('.톡'),w=통((u-0.4)/0.35);o.style.opacity=이즈((u-0.4)/0.2);o.style.transform='translateX(-50%) scale('+(0.6+0.4*w)+')'
 const 두=q('.두루'),앞=q('.앞'),뒤=q('.뒤');let 넘=0;if(x.뒷장){넘=이즈((u-2.5)/0.5);const 끝=Math.max(0,두.offsetHeight-1000),첫=Math.min(끝,앞.offsetHeight-10);두.style.transform='translateY('+(-첫*넘-(끝-첫)*이즈((u-2.5-0.9)/1.2))+'px)';k.style.scale=String(1+0.17*넘);k.style.translate='0 '+(105*넘)+'px'}
 const f=q('.음식'),z=통((u-0.55)/0.45);f.style.opacity=이즈((u-0.55)/0.15)*(1-넘);f.style.transform='scale('+(0.4+0.6*z)+') translateX('+(700*나)+'px)'
 const c=q('.친구');if(c){const y=통((u-0.3)/0.45);c.style.opacity=1-넘;c.style.transform='translateY('+(700*(1-y)-Math.abs(Math.sin(u*4))*16)+'px)'}
 const a=q('.답');if(a){a.style.opacity=(u>1.15?1:0)*(1-넘);a.style.transform='scale('+통((u-1.15)/0.35)+') rotate('+(Math.sin(u*9)*1.2)+'deg)'}
 const s=q('.도장');if(s){s.style.opacity=(u>0.6?1:0)*(1-넘);s.style.transform='rotate(12deg) scale('+(1+1.4*(1-이즈((u-0.6)/0.16)))+')'}
 o.style.zIndex=2});await Promise.all(기다)}
</script></body></html>`
const 판 = join(작업, E.이름 + '.html'); writeFileSync(판, html)
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
const 열기 = async () => { const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); await pg.goto('file://' + 판, { waitUntil: 'load' }); await pg.evaluate(() => document.fonts.ready)
  await pg.evaluate(() => { for (const p of document.querySelectorAll('.말 p')) { p.style.display = 'inline-block'; let s = parseFloat(getComputedStyle(p).fontSize); while (p.offsetWidth > 980 && s > 60) { s -= 2; p.style.fontSize = s + 'px' } p.style.display = p.classList.contains('속') ? 'inline-block' : '' }
    for (const p of document.querySelectorAll('.누구')) { let s = parseFloat(getComputedStyle(p).fontSize); while (p.scrollWidth > 1000 && s > 60) { s -= 2; p.style.fontSize = s + 'px' } } }); return pg }
if (process.env.PREVIEW) { const pg = await 열기(); let n = 0
  for (const 초 of process.env.PREVIEW.split(',').map(Number)) { await pg.evaluate((t) => window.render(t), 초); await pg.screenshot({ path: join(작업, `미리-${String(n++).padStart(2, '0')}.png`) }) }
  await b.close(); console.log('미리보기 →', 작업, 총 + '초'); process.exit(0) }
const 방 = join(작업, 'frames'); rmSync(방, { recursive: true, force: true }); mkdirSync(방)
const 수 = Math.round(총 * FPS), 손 = 4
await Promise.all([...Array(손)].map(async (_, k) => { const pg = await 열기(); for (let i = k; i < 수; i += 손) { await pg.evaluate((t) => window.render(t), i / FPS); await pg.screenshot({ path: join(방, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 }) } }))
await b.close(); const 파일 = join(여기, E.이름 + '.mp4')
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(방, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-movflags', '+faststart', 파일])
rmSync(방, { recursive: true, force: true }); console.log('✅', 파일, 총 + '초')
