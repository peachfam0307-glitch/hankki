# 첫 장면에서 꼬비만 작게 (창업자 2026-12-28 16:05 「저 작아야해.」 · 16:08 「깨끗하지않아 옆에 친구들 팔이랑 치마도 잘리고」)
#   ① 꼬비를 손으로 딴 테두리로 오린다 ② 뒤 눈밭을 메운다 ③ 꼬비에 가려졌던 꼬르곰 소매·손, 뾰미 치마를 «이어서» 그린다 ④ 줄인 꼬비를 붙인다
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
K=0.68; X,Y,S=430,990,6
o=Image.open('인사-원본.png').convert('RGB'); a=np.asarray(o).astype(np.float32); W,H=o.size
P=[(247,352),(250,270),(298,182),(340,150),(400,168),(452,240),(520,250),(600,234),(682,243),(694,320),(678,400),(658,440),(647,540),(692,575),(687,632),(634,670),(585,680),(580,720),(566,790),(600,872),(612,880),(618,800),(640,770),(690,760),(745,798),(762,880),(742,965),(682,1027),(580,1046),(552,1090),(547,1126),(500,1136),(440,1126),(434,1056),(362,1056),(356,1120),(290,1136),(232,1118),(238,1080),(213,985),(183,936),(208,862),(194,800),(222,732),(230,692),(200,640),(178,600),(172,530),(192,505),(208,425),(243,368)]
def 굽(p,n=30):
    q=[]; p=[p[0]]+p+[p[-1]]
    for i in range(1,len(p)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            q.append(tuple(.5*((2*p[i][k])+(-p[i-1][k]+p[i+1][k])*t+(2*p[i-1][k]-5*p[i][k]+4*p[i+1][k]-p[i+2][k])*t*t+(-p[i-1][k]+3*p[i][k]-3*p[i+1][k]+p[i+2][k])*t**3) for k in (0,1)))
    return q+[p[-1]]
def 판(pts,부풀=0,블=0):
    m=Image.new('L',(160*S,215*S),0); ImageDraw.Draw(m).polygon(pts,fill=255)
    if 부풀: m=m.filter(ImageFilter.MaxFilter(부풀))
    M=Image.new('L',(W,H),0); M.paste(m.resize((160,215),Image.LANCZOS),(X,Y))
    return np.asarray(M.filter(ImageFilter.GaussianBlur(블)) if 블 else M).astype(np.float32)[...,None]/255
al=판(P)
지움=판(P,17)                       # 꼬비 + 검은 테두리 = 없앨 자리
소매=굽([(238,338),(241,372),(238,430),(226,500),(206,560),(184,598)]); 소매면=소매+[(120,598),(150,460),(170,330)]
손=굽([(182,598),(208,620),(224,655),(219,692),(200,716),(178,728)]); 손면=손+[(140,700),(150,598)]
치마=굽([(774,822),(764,862),(749,928),(730,1003)]); 치마면=치마+[(900,1003),(900,822)]
소,손m,치=판(소매면),판(손면),판(치마면)
# 눈밭: 같은 줄 진짜 눈 색
밖=np.clip(1-지움[...,0],0,1); 눈=(a[...,2]>a[...,0]-6)&(a.min(2)>185)&(밖>.98)
색=np.zeros((H,3),np.float32); 전=a[985,500]
for y in range(975,1215):
    y2=y if not 1150<y<1190 else 1196
    c=[a[y2,x] for x in range(466,556) if 눈[y2,x]]
    if len(c)>6: 전=np.median(c,0)
    색[y]=전
색[975:1215]=np.stack([np.convolve(np.pad(색[975:1215,c],10,'edge'),np.ones(21)/21,'valid') for c in range(3)],1)
rng=np.random.default_rng(3); 결=np.asarray(Image.fromarray((rng.random((H//2,W//2))*255).astype(np.uint8)).resize((W,H),Image.BICUBIC)).astype(np.float32)[...,None]/255-.5
몸밖=(1-np.maximum(np.maximum(소,손m),치))
# 친구들 «원래 있던» 픽셀은 안 건드린다: 왼쪽 팔·오른쪽 치마 영역에선 지움 자리만, 눈밭은 넓게 부드럽게
넓=np.maximum(지움,판(P,75,3.5)); 갈색=(a.max(2)<150)|((a[...,0]-a[...,2])>28)          # 선·털·옷
남=np.asarray(Image.fromarray((갈색&(지움[...,0]<.02)).astype(np.uint8)*255).filter(ImageFilter.MaxFilter(3))).astype(np.float32)[...,None]/255
m=np.maximum(지움,넓*(1-남)*몸밖)
그=Image.new('L',(W,H),0); ImageDraw.Draw(그).ellipse((450,1164,551,1187),fill=255); 그=np.asarray(그.filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32)[...,None]/255; m=np.maximum(m,그*(1-남))
선=((a[...,0]-a[...,2]>10)&(a[...,0]>205)); q=np.zeros((H,W),bool); q[1002:1026,508:540]=1
선=np.asarray(Image.fromarray(((선&q)*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1))).astype(np.float32)[...,None]/255; m=np.maximum(m,선)
b=a*(1-m)+(색[:,None,:]+결*5)*m
# 가려졌던 몸: 같은 줄에서 남아 있는 옷 색을 이어 칠한다
def 잇(b,면,오른쪽,바탕):
    f=np.zeros_like(b); ys=np.where((면[...,0]*지움[...,0]).max(1)>.02)[0]
    for y in ys:
        xs=np.where((면[y,:,0]>.95)&(지움[y,:,0]<.01)&(a[y].min(1)>95))[0]
        if len(xs)<3: f[y]=f[y-1] if f[y-1].sum() else 바탕; continue
        k=xs[:6] if 오른쪽 else xs[-6:]; f[y]=np.median(a[y,k],0)
    f[ys]=np.stack([np.convolve(np.pad(f[ys,0,c],2,'edge'),np.ones(5)/5,'valid') for c in range(3)],1)[:,None,:]
    w=면*np.clip(지움*1.0,0,1); return b*(1-w)+f*w
점=np.zeros((H,W),bool); 점[1062:1080,452:470]=1; 지움=np.maximum(지움,(점&(a.min(2)<215))[...,None]*1.0); 지움=np.asarray(Image.fromarray((지움[...,0]*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))).astype(np.float32)[...,None]/255*np.maximum(np.maximum(소,손m),치)
b=잇(b,소,0,(249,239,229)); b=잇(b,손m,0,(238,160,90)); b=잇(b,치,1,(240,150,145))
큰=Image.fromarray(b.clip(0,255).astype(np.uint8)).crop((X,Y,X+160,Y+215)).resize((160*S,215*S),Image.LANCZOS); d=ImageDraw.Draw(큰); 갈=(58,36,28)
def 줄(p,w):
    d.line(p,fill=갈,width=w,joint='curve')
    for x,y in (p[0],p[-1]): d.ellipse((x-w/2,y-w/2,x+w/2,y+w/2),fill=갈)
줄(소매,10); 줄(손,10); 줄(굽([(146,594),(166,598),(184,598)]),8); 줄(치마,10)
작=np.asarray(큰.resize((160,215),Image.LANCZOS)).astype(np.float32); b[Y:Y+215,X:X+160]=작
cx,by=(430+183/6+430+762/6)/2+3,990+1136/6
Image.fromarray(b.clip(0,255).astype(np.uint8)).save('인사-빈자리.png')
G=Image.new('L',(W,H),0); ImageDraw.Draw(G).ellipse((cx-34,by-8,cx+34,by+4),fill=255); G=np.asarray(G.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)[...,None]/255*.8
b=b*(1-G)+np.array([184,188,225],np.float32)*G
상=(X-10,Y,X+170,Y+215); nw,nh=round(180*K),round(215*K)
색층=o.crop(상).resize((nw,nh),Image.LANCZOS); 알=Image.fromarray((al[...,0]*255).astype(np.uint8)).crop(상).resize((nw,nh),Image.LANCZOS)
r=Image.fromarray(b.clip(0,255).astype(np.uint8)); r.paste(색층,(round(cx-(cx-3-상[0])*K),round(by-(by-Y)*K)),알); r.save('인사.png')
# 영상(1080)용 꼬비 = 원본에서 «한 번만» 줄인다 — 줄였다 다시 키우면 얼굴이 흐려진다(창업자 16:11 「왜꼬비만 얼굴이 뭉개져?」)
s=1080/W; 큰알=Image.new('L',(160*S,215*S),0); ImageDraw.Draw(큰알).polygon(P,fill=255); n2=(round(160*K*s),round(215*K*s))
c2=o.crop((X,Y,X+160,Y+215)).resize(n2,Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,70,2)); c2.putalpha(큰알.resize(n2,Image.LANCZOS))
층=Image.new('RGBA',(1080,1920),(0,0,0,0)); 층.paste(c2,(round((cx-(cx-3-X)*K)*s),round((by-(by-Y)*K)*1920/H))); 층.save('꼬비만.png')
