import { chromium } from '/home/user/dep/hankki/node_modules/playwright/index.mjs'
import { writeFileSync } from 'node:fs'
const G='file:///home/user/hankki/hankki/design/promo/위젯릴스-2701', 위=(k)=>`${G}/화면/위젯-${k}.png`, 친=(k)=>`${G}/장면그림/${k}-투명.png`
const 장=[
 ['1','한끼 위젯이 생겼어요','장보기, 가계부, 레시피를 바탕화면에서','buy2','꼬르곰',122,'다음','첫 장'],
 ['2','요리를 고르면 재료가 쏙','살 것이 장보기에 저절로 담겨요','food','뾰미',112,'다음','둘째 장'],
 ['3','바탕화면에 붙여 볼까요?','단추가 안 되면 이렇게 붙여요','','꼬비',72,'바탕화면에 붙이기','마지막 장 · 갤럭시'],
 ['3','이렇게 붙여요','아이폰은 세 단계예요','','꼬비',72,'알겠어요','마지막 장 · 아이폰']]
const html=`<!doctype html><meta charset=utf-8><style>*{box-sizing:border-box;margin:0}body{width:850px;padding:30px 24px;background:#d9d4cb;font-family:Pretendard,'Noto Sans CJK KR','Noto Sans KR',sans-serif;color:#33302c;display:grid;grid-template-columns:repeat(2,1fr);gap:26px 18px}
.칸>b{display:block;text-align:center;font-size:17px;margin-bottom:8px;color:#5e584f}.시{position:relative;background:#fffdf8;border-radius:28px;padding:18px 18px 20px;text-align:center;height:580px}
.그{position:relative;height:326px;border-radius:22px;background:linear-gradient(#efe4d6,#dfd0be);overflow:hidden}.그 .위{position:absolute;left:14px;top:18px;width:254px}.그 .친{position:absolute;right:7px;bottom:9px;filter:drop-shadow(0 6px 8px rgba(80,50,40,.28))}
h2{font-size:24px;letter-spacing:-.035em;margin:20px 0 8px}p{font-size:15.5px;line-height:1.5;color:#6d675f;font-weight:500}.점{display:flex;gap:7px;justify-content:center;margin:14px 0}.점 i{width:7px;height:7px;border-radius:9px;background:#dcd5c9}.점 i.켬{width:20px;background:#4c7a66}
.단{background:#4c7a66;color:#fff;border-radius:16px;padding:16px;font-size:17px;font-weight:700}.닫{padding-top:14px;font-size:14.5px;font-weight:600;color:#8a847b}
ol{position:absolute;inset:34px 16px auto 16px;list-style:none;padding:0;text-align:left;font-size:18px;font-weight:700}li{display:flex;gap:11px;align-items:center;background:#fffdf8;border-radius:16px;padding:14px;margin-bottom:10px}li:last-child{margin:0}li b{flex:none;width:27px;height:27px;border-radius:50%;background:#4c7a66;color:#fff;display:grid;place-items:center;font-size:14px}</style>
${장.map(([n,제,설,w,c,h,버,이])=>`<div class=칸><b>${이||n+'번째 장'}</b><div class=시><div class=그>${w?`<img class=위 src="${위(w)}">`:`<ol><li><b>1</b>바탕화면을 꾹 눌러요</li>${이.includes('갤럭시')?'<li><b>2</b>아래쪽 「위젯」</li><li><b>3</b>「한끼」 → 「추가」</li>':'<li><b>2</b>왼쪽 위 「편집」</li><li><b>3</b>「위젯 추가」 → 「한끼」</li>'}</ol>`}<img class=친 src="${친(c)}" style="height:${h}px"></div><h2>${제}</h2><p>${설||'위젯을 꾹 누르면<br>크기와 자리를 바꿀 수 있어요'}</p><div class=점>${[1,2,3].map(i=>`<i class="${i==n?'켬':''}"></i>`).join('')}</div><div class=단>${버}</div>${이.includes('아이폰')?'':'<div class=닫>'+(n==='3'?'나중에 할게요':'그만 볼게요')+'</div>'}</div></div>`).join('')}`
writeFileSync('/tmp/claude-0/위젯-작업/넘김.html',html)
const b=await chromium.launch(),p=await b.newPage({viewport:{width:850,height:800},deviceScaleFactor:2});await p.goto('file:///tmp/claude-0/위젯-작업/넘김.html');await p.screenshot({path:'/home/user/hankki/hankki/design/가게줄시안-2612/위젯안내-넘기는카드시안-세장.png',fullPage:true});await b.close()
