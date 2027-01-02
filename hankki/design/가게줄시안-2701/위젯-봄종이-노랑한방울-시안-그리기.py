import sys; sys.path.insert(0,'/home/user/dep/hankki/design/가게줄시안-2701'); sys.dont_write_bytecode=True
import importlib; m=importlib.import_module('위젯-봄종이-그리기'); from PIL import Image, ImageDraw
T={'a':('#FFFDEC','#FFFEF6','#FFED93'),'b':('#FFFEF4','#FFFFFF','#FFE87C'),'c':('#FFFDEC','#FFFEF6','#FFE87C')}
W,H=m.W,m.H
def 판(k,t):
    b,l,r=T[t]; n=Image.new('RGBA',(W*2,H*2),tuple(int(b[i:i+2],16) for i in (1,3,5))+(0,)); d=ImageDraw.Draw(n)
    d.ellipse((-600,H*2-400,1250,H*2+760),fill=l); d.ellipse((760,H*2-330,W*2+700,H*2+820),fill=r); o=n.resize((W,H),Image.LANCZOS)
    m.놓(o,m.벗(('btk01','btk02','btk03')[k]),(198,176,104)[k],W-(228,222,142)[k],H-(132,116,142)[k],(.9,.5,.6)[k])
    m.놓(o,m.벗('btk04'),64,W-(300,294,208)[k],H-(115,115,146)[k],(.85,.5,.55)[k]); return o
for t in T:
    for k in range(3): 판(k,t).save(f'톤/{t}{k}.webp',quality=90,method=6)
