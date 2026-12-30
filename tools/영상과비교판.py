from PIL import Image,ImageDraw,ImageFont
import glob,os
def font(z):
    for f in sorted(glob.glob('/home/user/dep/hankki/src/**/*.ttf',recursive=True)+glob.glob('/usr/share/fonts/**/*.tt[fc]',recursive=True)):
        try:
            t=ImageFont.truetype(f,z)
            if bytes(t.getmask('한'))!=bytes(t.getmask('글')): return t
        except Exception: pass
G='/tmp/그림뽑기/';F='/tmp/claude-0/fr/'
def 표(k):return G+k+'/완성-maxresdefault.jpg'
R=[('계란새우덮밥','계란새우덮밥',표('IZOw9BpwByw'),(0,.28,1,1),'새우·계란·양파·마늘·굴소스','다시','고기 같은 갈색 조각이 있음(레시피에 없음)','양파가 영상보다 너무 큼'),
('닭다리살크림덮밥','닭다리살 크림덮밥',F+'6pPdtGBOoiM_3.jpg',(0,.1,1,.82),'닭다리살·양파·버터·우유·마늘','맞음','노릇한 닭, 채 썬 양파, 묽은 우유 소스','영상은 밥에 올리기 전 장면'),
('오이참치김밥','오이참치김밥',표('07-p7w4SaVk'),(0,.22,1,.8),'김·밥·오이·참치·마요네즈','맞음','짧은 꼬마김밥, 끝에 참치와 오이가 보임','깨는 우리 규칙대로 뺐어'),
('깻잎쌈밥','깻잎쌈밥',표('7dLaPvRKdV4'),(0,.33,1,.78),'깻잎·닭가슴살·양배추·파프리카·오이·옥수수','맞음','재료가 다 보이고 깻잎으로 감쌌음','영상보다 깻잎이 동그랗게 말림'),
('소보로덮밥','소보로덮밥',F+'SXKnAG87GGE_3.jpg',(0,.1,1,.85),'다진 닭·부추·계란·볶음김치','다시','닭이 구슬처럼 뭉침(영상은 보슬보슬)','토핑이 너무 가지런해서 인위적'),
('치즈치밥','치즈 치밥',표('eCv94UkIKjg'),(0,.12,1,.68),'닭가슴살·양파·양배추·고추장 소스·치즈','맞음','빨간 소스 위에 치즈가 녹음','닭 크기도 영상과 비슷'),
('치킨부리또','치킨 부리또',표('4Wb8yy8iKcE'),(.05,.25,.95,.75),'닭가슴살·계란·파프리카·요거트 소스','맞음','겉은 구운 자국, 속에 닭·계란·파프리카','닭 색이 영상보다 조금 하얌'),
('삼각김밥','묵은지 삼각김밥',표('IqqE6ogzczc'),(0,.36,1,.84),'소고기·묵은지·부추·밥','아쉬움','재료는 다 맞음','묵은지가 큼(레시피는 아주 잘게 다짐)'),
('밥전','참치마요 밥전',F+'FvWVJSooEZ0_3.jpg',(0,.25,1,.85),'계란·쪽파·밥·참치·마요네즈','맞음','반 접은 계란 밥전 사이에 참치마요','영상 완성 장면과 모양이 같음'),
('캔참치덮밥','캔참치 덮밥',F+'MWJumz6syok_3.jpg',(0,.35,1,.92),'참치·간장·다진마늘·청양고추·참기름','다시','다진마늘이 네모난 조각으로 나옴','밥이 죽처럼 질어 보임'),
('달걀덮밥','아이 달걀덮밥',F+'sHtiTaRhkgo_3.jpg',(0,.45,1,1),'달걀·양파·대파·간장','다시','대파가 완두콩처럼 동글동글함','밥알이 구슬 같음'),
('양배추피자','양배추 계란 피자',F+'QImEUqLDFs4_3.jpg',(0,.1,1,.78),'양배추·계란·케찹·치즈·닭가슴살','맞음','양배추 계란 위에 케찹·치즈·닭','영상 완성 장면과 구성이 같음')]
f1,f2,f3=font(38),font(29),font(34);C={'맞음':'#3f7a52','다시':'#c0392b','아쉬움':'#b9770e'}
for p in range(2):
    m=Image.new('RGB',(1800,70+6*440),'white');d=ImageDraw.Draw(m)
    for x,t in((220,'실제 영상'),(670,'우리 그림'),(1350,'내가 맞춰 본 결과')):d.text((x,36),t,font=f3,fill='#666',anchor='mm')
    for r in range(6):
        k,t,v,c,재,판,a,b=R[p*6+r];y=70+r*440;i=Image.open(v).convert('RGB');w,h=i.size;cw=h*9/16;i=i.crop((int(w/2-cw/2),0,int(w/2+cw/2),h));w,h=i.size
        i=i.crop((int(c[0]*w),int(c[1]*h),int(c[2]*w),int(c[3]*h)));s=min(i.size);i=i.crop(((i.width-s)//2,(i.height-s)//2,(i.width+s)//2,(i.height+s)//2)).resize((420,420));m.paste(i,(10,y+5))
        q=f'{k}-고른색.png';q=q if os.path.exists(q) else f'{k}-진한.png';m.paste(Image.open(q).convert('RGB').crop((40,60,1004,1024)).resize((420,420)),(460,y+5))
        X=920;d.text((X,y+60),f'{p*6+r+1}. {t}',font=f1,fill='#333',anchor='lm');d.rounded_rectangle((1630,y+34,1780,y+88),27,fill=C[판]);d.text((1705,y+61),판,font=f2,fill='white',anchor='mm')
        d.text((X,y+140),'재료: '+재,font=f2,fill='#777',anchor='lm');d.text((X,y+215),'· '+a,font=f2,fill='#333',anchor='lm');d.text((X,y+270),'· '+b,font=f2,fill='#333',anchor='lm');d.line((0,y+437,1800,y+437),fill='#e5e5e5',width=2)
    m.save(f'영상과비교-{p+1}.png')
