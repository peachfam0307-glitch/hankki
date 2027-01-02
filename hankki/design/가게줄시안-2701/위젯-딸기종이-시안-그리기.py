import math,random
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
W,H,Z=1032,690,2
B=Image.open('/home/user/dep/hankki/docs/stickers/보너스-음식도구-2507/낱개/fruit_strawberry.png').convert('RGBA')
def 순한(i,s=.72,m=.18):   # 채도를 빼고 크림을 섞는다
    a=i.getchannel('A'); r=ImageEnhance.Color(i.convert('RGB')).enhance(s); r=Image.blend(r,Image.new('RGB',i.size,'#FBF1EA'),m); r.putalpha(a); return r
B=순한(B)
def 놓(o,w,x,y,ang=0,a=1.0,아래=None):
    i=B.resize((w,B.height*w//B.width),Image.LANCZOS).rotate(ang,Image.BICUBIC,expand=True)
    if 아래: i=i.crop((0,0,i.width,아래))
    i.putalpha(i.getchannel('A').point(lambda v:int(v*a))); o.alpha_composite(i,(int(x),int(y)))
def 꽃(o,x,y,r,a=1.0,ang=0):
    t=Image.new('RGBA',(r*8,r*8),(0,0,0,0)); d=ImageDraw.Draw(t); c=r*4
    for k in range(5):
        q=math.radians(ang+k*72); px,py=c+math.cos(q)*r*1.25,c+math.sin(q)*r*1.25
        d.ellipse((px-r,py-r,px+r,py+r),fill=(255,255,255,255),outline=(226,196,186,255),width=max(2,r//6))
    d.ellipse((c-r*.7,c-r*.7,c+r*.7,c+r*.7),fill=(240,214,150,255)); t=t.resize((r*4,r*4),Image.LANCZOS)
    t.putalpha(t.getchannel('A').point(lambda v:int(v*a))); o.alpha_composite(t,(int(x-r*2),int(y-r*2)))
def 새(b): return Image.new('RGBA',(W*Z,H*Z),tuple(int(b[i:i+2],16) for i in (1,3,5))+(0,))
def 체크(k,진=95):     # 1 — 연한 깅엄 식탁보 · 물결 레이스 끝
    n=새('#FBF8F2'); g=Image.new('RGBA',n.size,(254,250,246,255)); d=ImageDraw.Draw(g,'RGBA'); s=36*Z
    t=Image.new('RGBA',n.size,(0,0,0,0)); dt=ImageDraw.Draw(t)
    for x in range(0,W*Z,s*2): dt.rectangle((x,0,x+s-1,H*Z),fill=(240,206,198,진))
    g.alpha_composite(t); t=Image.new('RGBA',n.size,(0,0,0,0)); dt=ImageDraw.Draw(t)
    for y in range(0,H*Z,s*2): dt.rectangle((0,y,W*Z,y+s-1),fill=(240,206,198,진))
    g.alpha_composite(t); m=Image.new('L',n.size,0); dm=ImageDraw.Draw(m); top=(H-176)*Z; r=43*Z
    dm.rectangle((0,top,W*Z,H*Z),fill=255)
    for x in range(0,W*Z+r,r*2): dm.ellipse((x-r,top-r*.62,x+r,top+r*.9),fill=255)
    lace=m.filter(ImageFilter.MaxFilter(13)); n.paste((255,255,255,255),(0,0),lace); ImageDraw.Draw(n)
    e=lace.filter(ImageFilter.MaxFilter(5)); base=Image.new('RGBA',n.size,(238,222,213,255)); o2=새('#FBF8F2'); o2.paste(base,(0,0),e); o2.paste((255,255,255,255),(0,0),lace); o2.paste(g,(0,0),m)
    o=o2.resize((W,H),Image.LANCZOS); a=(.95,.5,.5)[k]
    놓(o,54,W-176,H-210,14,a); 놓(o,66,W-126,H-220,-10,a); 꽃(o,W-192,H-148,9,a); return o
def 콩콩(k):     # 2 — 작은 딸기와 꽃이 흩어진 무늬 · 위로 갈수록 옅게
    n=새('#FCFAF6').resize((W,H)); random.seed(4); 행=0
    for r,y in enumerate(range(24,H-10,92)):
        for c,x in enumerate(range(20 if r%2 else 76,W-20,112)):
            f=min(1,(y/H)**1.1+.08)*(.62,.42,.42)[k]
            if (r+c)%2: 놓(n,30,x,y,random.choice((-22,-10,12,24)),f)
            else: 꽃(n,x+16,y+18,8,f*1.25,random.randrange(72))
    return n
def 우유(k):     # 3 — 딸기우유에 동동 뜬 딸기
    n=새('#FAF6EF'); d=ImageDraw.Draw(n)
    def 물(y0,am,ph,c,per=W*Z/2.2):
        p=[(x,y0*Z+math.sin(x/per*2*math.pi+ph)*am*Z) for x in range(0,W*Z+8,8)]; d.polygon(p+[(W*Z,H*Z),(0,H*Z)],fill=c)
    물(H-176,15,.6,'#FCF3EE'); o=n.resize((W,H),Image.LANCZOS); a=(.95,.5,.5)[k]
    놓(o,84,W-150,H-226,-14,a); 놓(o,68,W-256,H-204,20,a); 놓(o,46,W-330,H-176,-8,a*.9)
    f=Image.new('RGBA',(W*Z,H*Z),(0,0,0,0)); d=ImageDraw.Draw(f); 물(H-148,12,2.3,'#F9ECE6'); 
    for x,y,r in ((W-384,H-120,5),(W-60,H-112,7),(W-96,H-96,4),(W-300,H-104,6)): d.ellipse(((x-r)*Z,(y-r)*Z,(x+r)*Z,(y+r)*Z),fill='#FDF6F2')
    o.alpha_composite(f.resize((W,H),Image.LANCZOS)); return o
for t,진 in zip('abc',(95,62,36)):
    for k in range(3): 체크(k,진).save(f'톤/{t}{k}.webp',quality=90,method=6)
