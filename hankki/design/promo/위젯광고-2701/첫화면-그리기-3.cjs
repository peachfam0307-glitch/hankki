// node 첫화면-그리기-2.cjs <나갈 폴더> <폰 화면 낱장 png>
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs'),out=process.argv[2],폰=process.argv[3]
const A='/home/user/dep/hankki/src/assets/',b=p=>fs.readFileSync(p).toString('base64')
const ff=fs.readdirSync(A+'fonts').filter(f=>/^jua-(korean|latin)-400\.woff2$/.test(f)).map(f=>`@font-face{font-family:jua;src:url(data:font/woff2;base64,${b(A+'fonts/'+f)});${/latin/.test(f)?'unicode-range:U+0000-00FF;':''}}`).join('')
const raw=(p,s)=>`<img src="data:image/png;base64,${b(p)}" style="position:absolute;${s}">`
const 톡=(t,y)=>`<div style="position:absolute;right:70px;top:${y}px;background:#fff3c4;color:#3a2c18;font:88px/1 jua;padding:42px 56px 36px;border-radius:52px 52px 12px 52px;box-shadow:0 14px 28px rgba(0,0,0,.22)">${t}</div>`
const 폰그림=`<div style="position:absolute;left:150px;top:960px;width:780px;height:1540px;border-radius:110px;overflow:hidden;box-shadow:0 30px 60px rgba(0,0,0,.35)">${raw(폰,'left:-267px;top:-811px;width:1320px')}</div>`
const 판=[['#ff8a3d','장보기 메모<br>어디에 해요?',200,폰그림],['#e5533d','적어 놓고<br>또 까먹었죠?',195,폰그림],['#1f5f4a','폰 켜면<br>장보기가 딱!',210,폰그림]]
;(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:1080,height:1920}})
for(let i=0;i<판.length;i++){const[bg,t,z,x]=판[i];await p.setContent(`<style>${ff}*{margin:0}body{background:${bg};height:1920px;overflow:hidden;position:relative}h1{position:absolute;left:0;right:0;top:430px;text-align:center;font:400 ${z}px/1.14 jua;color:#fff;letter-spacing:-.02em;word-break:keep-all}</style>${x}<h1>${t}</h1>`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`${out}/셋${i+1}.png`})}
await br.close()})()
