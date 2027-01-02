// node 첫화면-그리기-2.cjs <나갈 폴더> <폰 화면 낱장 png>
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs'),out=process.argv[2],폰=process.argv[3]
const A='/home/user/dep/hankki/src/assets/',b=p=>fs.readFileSync(p).toString('base64')
const ff=fs.readdirSync(A+'fonts').filter(f=>/^jua-(korean|latin)-400\.woff2$/.test(f)).map(f=>`@font-face{font-family:jua;src:url(data:font/woff2;base64,${b(A+'fonts/'+f)});${/latin/.test(f)?'unicode-range:U+0000-00FF;':''}}`).join('')
const raw=(p,s)=>`<img src="data:image/png;base64,${b(p)}" style="position:absolute;${s}">`
const 톡=(t,y)=>`<div style="position:absolute;right:70px;top:${y}px;background:#fff3c4;color:#3a2c18;font:88px/1 jua;padding:42px 56px 36px;border-radius:52px 52px 12px 52px;box-shadow:0 14px 28px rgba(0,0,0,.22)">${t}</div>`
const 판=[
['#d9475f','이번 달 식비<br>얼마 썼어요?',195,raw(__dirname+'/../위젯릴스-2701/화면/위젯-money2.png','left:50px;top:960px;width:980px;transform:rotate(-3deg);filter:drop-shadow(0 24px 40px rgba(0,0,0,.3))')],
['#3b6fd1','나한테 톡으로<br>장보기 적는 사람?',150,['두부','우유랑 계란','아 콩나물!','또 뭐였지?'].map((t,i)=>톡(t,880+i*225)).join('')+raw(A+'sharepool/pjs_02.png','left:-60px;top:1060px;width:640px')],
['#ff8a3d','홈 화면에<br>이거 있어요?',215,`<div style="position:absolute;left:150px;top:960px;width:780px;height:1540px;border-radius:110px;overflow:hidden;box-shadow:0 30px 60px rgba(0,0,0,.35)">${raw(폰,'left:-267px;top:-811px;width:1320px')}</div>`]]
;(async()=>{const br=await chromium.launch(),p=await br.newPage({viewport:{width:1080,height:1920}})
for(let i=0;i<판.length;i++){const[bg,t,z,x]=판[i];await p.setContent(`<style>${ff}*{margin:0}body{background:${bg};height:1920px;overflow:hidden;position:relative}h1{position:absolute;left:0;right:0;top:430px;text-align:center;font:400 ${z}px/1.14 jua;color:#fff;letter-spacing:-.02em;word-break:keep-all}</style>${x}<h1>${t}</h1>`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`${out}/둘${i+1}.png`})}
await br.close()})()
