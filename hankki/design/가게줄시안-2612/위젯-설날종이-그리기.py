import sys
from PIL import Image,ImageDraw,ImageFilter
S=sys.argv[1]; D='/home/user/dep/hankki/src/assets/stickers/season/'
W,H=1032,690   # 폭 344dp 에 3배
def 언덕(o,색들):
    b=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); d=ImageDraw.Draw(b)
    d.ellipse((-600,H*2-400,1250,H*2+760),fill=색들[0]); d.ellipse((760,H*2-320,W*2+700,H*2+820),fill=색들[1])
    o.alpha_composite(b.resize((W,H),Image.LANCZOS))
def 놓(o,n,w,r,b,뒤=False,돌=0,a=1.0):
    i=Image.open(D+n+'.webp').convert('RGBA')
    if 뒤: i=i.transpose(Image.FLIP_LEFT_RIGHT)
    if 돌: i=i.rotate(돌,Image.BICUBIC,expand=True)
    i=i.resize((w,i.height*w//i.width),Image.LANCZOS)
    if a<1: i.putalpha(i.getchannel('A').point(lambda v:int(v*a)))
    x,y=W-r-w,H-b-i.height
    o.alpha_composite(i.crop((0,0,min(w,W-x),i.height)),(x,y))
def 판(n,k):
    t=[.72,.4][k]; o=Image.new('RGBA',(W,H),'#FBF4EA'); 언덕(o,('#F8EBDD','#FFFBF5'))
    if n=='c': 놓(o,'nyp05',215,34,150,a=t); 놓(o,'nyp02',230,-26,390,뒤=True,돌=0,a=t*.85)
    if n=='a': 놓(o,'nyp05',215,34,150,a=t); 놓(o,'nyp03',150,250,360,a=t*.8)
    if n=='b': 놓(o,'nyp05',215,34,150,a=t)
    return o
for n in 'cab':
    for k in (0,1): 판(n,k).convert('RGB').save(f'{S}/pp/{n}{k}.png')
