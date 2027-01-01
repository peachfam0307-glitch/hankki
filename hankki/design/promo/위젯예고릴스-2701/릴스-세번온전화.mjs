// 📞 위젯 «예고» 릴스 「세 번 온 전화」 (창업자 2027-01-01 13:24 「1.2번 하고 세번온 전화로 이어지면 좋을 것 같다」)
//   톡에 적은 장보기 목록이 수다에 밀림 → 못 찾은 꼬르곰이 전화 세 번 → 「한끼 위젯, 곧 만나요」
//   그림 = 앱에 있는 겨울 새 옷 친구들(새로 안 뽑음) · 위젯 화면은 본편에서 처음 보여준다 · 날짜는 약속하지 않는다(심사 중)
// 실행: node 릴스-세번온전화.mjs   (PREVIEW=1,5 면 그 초만)
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { DATA, 앱아이콘, 스토어, 폰트, 이즈JS, 그림파일 } from '../이번주한끼/12월/공통.mjs'
const 여기 = decodeURIComponent(new URL('.', import.meta.url).pathname), FPS = 24, 총 = 18.5, 작업 = '/tmp/claude-0/예고-작업'
mkdirSync(작업, { recursive: true })
const 친 = (k) => 그림파일(join(DATA, 'src/assets/sharepool', `win_${k}.png`))
// 톡 — [뜨는 초, 누구, 글, 사진]
const 톡 = [[-9, '펭펭', '올 때 대파, 계란, 우유', '', '목록'], [1.5, '뾰미', '얘들아 나 케이크 샀어!', 'ppyomi_03'], [1.95, '꼬비', '나도 케이크!!!', ''], [2.25, '카롱', '운동 끝. 라면 먹을 사람?', ''], [2.55, '꼬비', '난 만두!', 'kkobi_02'], [2.9, '뾰미', '이 사진 어때?', 'ppyomi_01'], [3.25, '카롱', '좋은데.', ''], [3.5, '꼬비', '만두 만두 만두', '']]
const 얼굴 = { 펭펭: 'peng_04', 뾰미: 'ppyomi_01', 꼬비: 'kkobi_01', 카롱: 'karong_03' }
// 전화 — [초, 몇 번째 글, 꼬르곰 초·말, 펭펭 초·말]
const 통 = [[4.7, '꼬르곰 전화', 5.3, '나 마트야.<br>뭐 사 오라고 했지?', 6.7, '대파.'], [7.7, '또 꼬르곰', 8.2, '대파 샀어.<br>그리고 또 뭐였지?', 9.5, '계란.'], [10.4, '또 또 꼬르곰', 99, '', 11.0, '우유.']]
const 여는초 = 1.5   // 첫 화면 「예고 · 한끼에 큰 거 온다」(창업자 13:28 「큰거 온다 예고 로 제목을 젤 첫화면에」) — 뒤 장면은 그만큼 밀린다
const 물초 = 12.2, 끝초 = 14.0   // 물 = 전화가 끝난 뒤 「장 볼 때마다 전화하는 집?」
const 끝친 = [['karong_02', 190, 415], ['ppyomi_04', 880, 385], ['gom_04', 530, 500], ['peng_04', 725, 325], ['kkobi_01', 350, 175]]
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${폰트}
*{box-sizing:border-box}html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#cfe6e4;font-family:'Jua';color:#4a382c}
.판{position:absolute;inset:0;overflow:hidden;opacity:0}
.제목{position:absolute;left:0;right:0;top:262px;text-align:center;font-size:92px;line-height:1.24;z-index:20;white-space:nowrap}.제목 b{font-weight:400;color:#a5364c}
#톡{background:#cfe6e4}#톡판{position:absolute;left:70px;right:70px;top:540px;bottom:230px;background:#ffffff;border-radius:56px;border:6px solid #5d4636;overflow:hidden;box-shadow:0 18px 0 rgba(93,70,54,.16)}
#톡머리{position:absolute;left:0;right:0;top:0;height:112px;background:#e6f2f1;border-bottom:4px solid #c3dcda;z-index:3;font-size:46px;line-height:108px;text-align:center}#톡머리 i{font-style:normal;color:#7f9c9a;font-size:38px;margin-left:10px}
#톡줄{position:absolute;left:34px;right:34px;top:146px}.톡{position:relative;padding-left:116px;margin-bottom:30px;min-height:96px;transform-origin:10% 50%}.톡 .얼{position:absolute;left:0;top:0;width:96px;height:96px;border-radius:50%;background-color:#dcecea;background-repeat:no-repeat;background-size:150%;background-position:50% 8%}
.톡 em{font-style:normal;font-size:32px;color:#7c8a8a;display:block;line-height:1.1;margin-bottom:8px}.톡 p{display:inline-block;margin:0;background:#edf2f2;border-radius:12px 34px 34px 34px;padding:20px 32px;font-size:50px;line-height:1.25}.톡 .사{display:block;margin-top:12px;height:230px;background:#dcebf5;border-radius:28px;padding:12px 40px}
.톡.목록 p{background:#f6c9cf;font-size:58px;box-shadow:0 0 0 5px #c9727f}.톡.나{padding:0;text-align:right;transform-origin:95% 50%}.톡.나 p{background:#f2b48f;border-radius:34px 12px 34px 34px;font-size:54px}
#전화{background:#b9d6ea}#마{position:absolute;left:0;right:0;top:0;height:970px;background:#b9d6ea}#집{position:absolute;left:0;right:0;top:970px;bottom:0;background:#efc9cf;border-top:8px solid #5d4636}
#마:after{content:'';position:absolute;left:0;right:0;bottom:0;height:80px;background:#a0c3dc}#집:after{content:'';position:absolute;left:0;right:0;bottom:0;height:330px;background:#e2b1b9}
#곰{position:absolute;left:30px;top:440px;height:520px;z-index:3}#펭{position:absolute;right:46px;top:1120px;height:510px;z-index:3}
.방{position:absolute;z-index:4;font-size:40px;background:#5d4636;color:#fff6e6;border-radius:40px;padding:10px 30px}
.말{position:absolute;z-index:6;background:#fff;border:6px solid #5d4636;border-radius:50px;padding:28px 36px;line-height:1.24;opacity:0;white-space:nowrap}.말:after{content:'';position:absolute;width:30px;height:30px;background:#fff;border:6px solid #5d4636;border-top:0;border-right:0}
#곰말{left:500px;top:500px;font-size:58px;transform-origin:0 70%}#곰말:after{left:-21px;bottom:70px;transform:rotate(45deg)}
#펭말{left:86px;top:1230px;font-size:140px;padding:26px 60px 34px;transform-origin:100% 60%}#펭말:after{right:-21px;bottom:90px;transform:rotate(225deg)}
#벨{position:absolute;left:50%;top:970px;z-index:8;display:flex;align-items:center;gap:24px;background:#3f8f5f;color:#fff;border:7px solid #fff;border-radius:90px;padding:20px 54px 20px 30px;font-size:60px;white-space:nowrap;box-shadow:0 12px 26px rgba(60,40,20,.35)}#벨 svg{width:76px}
#물{background:#efc9cf}#물 .크{position:absolute;left:0;right:0;top:420px;text-align:center;font-size:164px;line-height:1.22;white-space:nowrap}#물 p{margin:0}#물 p+p{color:#9c2f45}#물 img{position:absolute;left:220px;top:990px;width:640px}#물 .벨2{position:absolute;left:800px;top:960px;width:130px;height:130px;border-radius:50%;background:#3f8f5f;border:7px solid #fff;padding:22px;box-shadow:0 10px 22px rgba(60,40,20,.3)}
#첫{background:#cfe6e4}#첫 .딱지{position:absolute;left:50%;top:280px;transform:translateX(-50%) rotate(-4deg);background:#9c2f45;color:#fff;border-radius:24px;padding:10px 46px 14px;font-size:84px}#첫 .크{position:absolute;left:0;right:0;top:446px;text-align:center;white-space:nowrap}#첫 p{margin:0;font-size:120px;line-height:1.2}#첫 p+p{font-size:212px;line-height:1.15;color:#9c2f45;text-shadow:0 8px 0 #fff}#첫 img{position:absolute;left:255px;top:930px;width:570px;transform-origin:50% 100%}
#끝{background:#cfe6e4}#끝 .해{position:absolute;left:-460px;top:-300px;width:2000px;height:2000px;background:repeating-conic-gradient(#e0f1ef 0 9deg,#cfe6e4 9deg 18deg);border-radius:50%}
#끝 .작{position:absolute;left:0;right:0;top:272px;text-align:center;font-size:74px;line-height:1.28}#끝 .큰{position:absolute;left:0;right:0;top:482px;text-align:center;font-size:178px;line-height:1.1;color:#9c2f45;text-shadow:0 7px 0 #fff;white-space:nowrap}#끝 .곧{position:absolute;left:0;right:0;top:694px;text-align:center;font-size:96px}
#끝 .친{position:absolute}.알약{position:absolute;left:50%;top:1510px;transform:translateX(-50%);display:flex;align-items:center;gap:26px;background:#fff;border-radius:999px;padding:18px 52px 18px 18px;box-shadow:0 12px 28px rgba(90,50,20,.3);white-space:nowrap;font-size:44px;line-height:1.3}.알약 img{width:120px;border-radius:30px}
</style></head><body>
<div class="판" id="첫"><div class="딱지">예고</div><div class="크"><p>한끼에</p><p>큰 거 온다</p></div><img src="${친('kkobi_03')}"></div>
<div class="판" id="톡"><div class="제목">장보기 목록,<br><b>톡으로 보내는 집?</b></div><div id="톡판"><div id="톡머리">한끼 친구들<i>5</i></div><div id="톡줄">${톡.map(([, 누, 글, 사, 목], i) => `<div class="톡 ${목 || ''} ${누 === '나' ? '나' : ''}" id="t${i}">${누 === '나' ? '' : `<div class="얼" style="background-image:url(${친(얼굴[누])})${누 === '펭펭' ? ';background-position:50% 24%' : ''}"></div><em>${누}</em>`}<p>${글}</p>${사 ? `<img class="사" src="${친(사)}">` : ''}</div>`).join('')}</div></div></div>
<div class="판" id="전화"><div id="마"></div><div id="집"></div><img id="곰" src="${친('gom_04')}"><img id="펭" src="${친('peng_02')}"><div class="방" style="left:86px;top:1060px">집</div><div class="방" style="left:86px;top:330px">마트</div>
<div class="말" id="곰말"></div><div class="말" id="펭말"></div><div id="벨"><svg viewBox="0 0 24 24" fill="#fff"><path d="M6.500 3h3l1.600 5-2.100 1.600a12 12 0 0 0 5.400 5.400l1.600-2.100 5 1.600v3a2 2 0 0 1-2 2A16.500 16.500 0 0 1 4.500 5a2 2 0 0 1 2-2z"/></svg><span></span></div></div>
<div class="판" id="물"><div class="크"><p>장 볼 때마다</p><p>전화하는 집?</p></div><img src="${친('peng_02')}"><div class="벨2"><svg viewBox="0 0 24 24" fill="#fff"><path d="M6.500 3h3l1.600 5-2.100 1.600a12 12 0 0 0 5.400 5.400l1.600-2.100 5 1.600v3a2 2 0 0 1-2 2A16.500 16.500 0 0 1 4.500 5a2 2 0 0 1 2-2z"/></svg></div></div>
<div class="판" id="끝"><div class="해"></div><div class="작">장보기 목록,<br>이제 폰 첫 화면에서 보세요</div><div class="큰">한끼 위젯</div><div class="곧">곧 만나요</div>${끝친.map(([k, x, h]) => `<img class="친" src="${친(k)}" style="left:${x}px;top:${1440 - h}px;height:${h}px">`).join('')}<div class="알약"><img src="${앱아이콘}"><span>${스토어}<br>「한끼 레시피북」 검색</span></div></div>
<script>${이즈JS}
const 통통=(v)=>v<=0?0:v>=1?1:1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2)
const 톡초=${JSON.stringify(톡.map((x) => x[0]))},통=${JSON.stringify(통)},물초=${물초},끝초=${끝초},전초=통[0][0]
let 자리=null
window.render=(T)=>{const t=T-${여는초};$('첫').style.opacity=t<0?1:0;if(t<0){$('톡').style.opacity=$('전화').style.opacity=$('물').style.opacity=$('끝').style.opacity=0;document.querySelector('#첫 img').style.transform='scale('+(1+0.025*Math.sin(T*9))+','+(1-0.025*Math.sin(T*9))+') rotate('+Math.sin(T*18)*1.6+'deg)';return}
 $('톡').style.opacity=t<전초?1:0;$('전화').style.opacity=t>=전초&&t<물초?1:0;$('물').style.opacity=t>=물초&&t<끝초?1:0;$('끝').style.opacity=t>=끝초?1:0
 if(!자리)자리=톡초.map((_,i)=>{const e=$('t'+i);return e.offsetTop+e.offsetHeight})
 if(t<전초){let 밀=0;톡초.forEach((a,i)=>{const v=이즈((t-a)/0.16),e=$('t'+i);e.style.opacity=t>=a?1:0;e.style.transform='scale('+(0.7+0.3*통통((t-a)/0.24))+')';const 전=i?자리[i-1]:0;const 넘=(y)=>Math.max(0,y+146-($('톡판').clientHeight-40));밀+=(넘(자리[i])-넘(전))*v});$('톡줄').style.transform='translateY('+(-밀)+'px)'
  const m=$('t0').querySelector('p');m.style.transform='scale('+(1+0.03*Math.sin(t*7)*(t<1.4?1:0))+')'}
 else if(t<물초){const c=통.filter(x=>t>=x[0]).pop(),[a,이름,gt,g,pt,p]=c,받=Math.min(gt,pt),울=t<받-0.1,벨=$('벨')
  벨.querySelector('span').textContent=울?이름:'통화 중';벨.style.background=울?'#3f8f5f':'#8a7462'
  벨.style.transform='translate(-50%,-50%) scale('+(0.6+0.4*통통((t-a)/0.25))*(울?1:0.82)+') rotate('+(울?Math.sin(t*46)*3.4:0)+'deg)'
  const 말=(id,s,글)=>{const e=$(id);if(e.dataset.g!==글){e.innerHTML=글;e.dataset.g=글}e.style.opacity=t>=s?1:0;e.style.transform='scale('+(0.5+0.5*통통((t-s)/0.24))+')'}
  말('곰말',gt,g);말('펭말',pt,p)
  $('곰').style.transform='translateY('+(-Math.abs(Math.sin(t*6))*(t>=gt&&t<gt+1.1?18:5))+'px)';$('펭').style.transform=울?'translateX('+Math.sin(t*40)*3+'px)':t>=pt?'scale('+(1+0.03*(1-이즈((t-pt)/0.3)))+')':'none'}
 else if(t<끝초){const u=t-물초;[...document.querySelectorAll('#물 p')].forEach((e,i)=>{const v=u-i*0.22;e.style.opacity=이즈(v/0.1);e.style.transform='scale('+(0.5+0.5*통통(v/0.26))+')'});document.querySelector('.벨2').style.transform='rotate('+Math.sin(t*46)*9+'deg) scale('+통통((u-0.5)/0.25)+')'}
 else{const u=t-끝초,단=(s,o,d)=>{const e=document.querySelector(s);e.style.opacity=이즈((u-o)/0.12);e.style.transform='scale('+(d+(1-d)*통통((u-o)/0.3))+')'}
  단('#끝 .작',0,0.85);단('#끝 .큰',0.7,0.4);단('#끝 .곧',1.15,0.7);document.querySelector('.알약').style.opacity=이즈((u-1.5)/0.2);document.querySelector('.해').style.transform='rotate('+u*7+'deg)'
  document.querySelectorAll('#끝 .친').forEach((e,j)=>{const w=u-0.75-j*0.08;e.style.transform='translateX(-50%) translateY('+(900*(1-통통(w/0.34))-Math.abs(Math.sin((t+j*0.3)*4.6))*12*(w>0.34?1:0))+'px)'})}
}</script></body></html>`
const 판 = join(작업, '판.html'); writeFileSync(판, html); const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const 열기 = async () => { const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', (e) => { console.error('⛔', e.message); process.exitCode = 1 }); pg.on('requestfailed', (r) => { console.error('⛔ 그림', r.url().slice(0, 90)); process.exitCode = 1 }); await pg.goto('file://' + 판, { waitUntil: 'load' }); await pg.evaluate(async () => { await document.fonts.load("50px 'Jua'", '가나다'); await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); window.render(0) }); return pg }
const 이름 = join(여기, '위젯예고-세번온전화')
if (process.env.PREVIEW) { const pg = await 열기(); let n = 0; for (const 초 of process.env.PREVIEW.split(',').map(Number)) { await pg.evaluate((t) => window.render(t), 초); await pg.screenshot({ path: join(작업, `미리-${String(n++).padStart(2, '0')}.png`) }) } await b.close(); process.exit() }
{ const pg = await 열기(); await pg.evaluate(() => window.render(0)); await pg.screenshot({ path: 이름 + '-표지.png' }); await pg.close() }
const 방 = join(작업, 'frames'); rmSync(방, { recursive: true, force: true }); mkdirSync(방); const 수 = Math.round(총 * FPS), 손 = 4
await Promise.all([...Array(손)].map(async (_, k) => { const pg = await 열기(); for (let i = k; i < 수; i += 손) { await pg.evaluate((t) => window.render(t), i / FPS); await pg.screenshot({ path: join(방, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 93 }) } }))
await b.close()
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(방, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-movflags', '+faststart', 이름 + '.mp4']); rmSync(방, { recursive: true, force: true }); console.log('✅', 이름 + '.mp4')
