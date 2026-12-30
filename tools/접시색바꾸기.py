# 청자색(민트) 접시 → 다른 색으로 (크레딧 0) — 창업자 2026-12-30 11:46 「초록은 괜찮은데 청자색이 싫어」
# 쓰기: python3 tools/접시색바꾸기.py <들어갈-진한.png> <나올.png> <연두|크림|분홍>   (딸기·잎·음식은 안 건드린다 · 금테는 먼저 연하게)
import sys,subprocess,tempfile,os
import numpy as np
from PIL import Image,ImageFilter
a,b,색=sys.argv[1:4]
목표={'연두':(.80,.90,.62),'크림':(.985,.955,.885),'분홍':(.975,.86,.865)}[색]
t=tempfile.mktemp('.png')
subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'그릇색연하게.py'),a,t,'민트','1','0.6'],check=True)
x=np.asarray(Image.open(t).convert('RGB'),float)/255;os.remove(t)
mx,mn=x.max(2),x.min(2);d=mx-mn+1e-6;s=d/(mx+1e-6);r,g,bl=x[...,0],x[...,1],x[...,2]
h=np.where(mx==r,((g-bl)/d)%6,np.where(mx==g,(bl-r)/d+2,(r-g)/d+4))*60
L0=lambda v,a0,a1,b1,b0:np.clip(np.minimum((v-a0)/(a1-a0),(b0-v)/(b0-b1)),0,1)
m=L0(h,62,72,165,180)*L0(s,.02,.045,.26,.33)*L0(mx,.36,.48,1.1,1.2)
m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1.4)),float)/255
L=(x*[.299,.587,.114]).sum(2)
# 음식 옆 그늘 = 색이 누런 쪽으로 밀려 위 잣대에 안 걸린다 → 접시에서 «매끈하게 이어진» 자리만 더 칠한다(음식은 결이 거칠어서 끊긴다)
from scipy import ndimage as N
G=N.gaussian_filter(L,1);결=np.hypot(N.sobel(G,0),N.sobel(G,1))
for 넓힘 in (0,1):
    후보=(h>43)&(h<175)&(s<.36)&(mx>.18)&(결<(.09 if 넓힘 else .16))
    이름,수=N.label(후보|(m>.6))
    닿=np.unique(이름[m>.6]);길=np.isin(이름,닿[닿>0])&후보
    m=np.maximum(m,N.gaussian_filter(N.binary_closing(길,iterations=2).astype(float),1.2))
ref=np.median(L[m>.9]);T=np.array(목표);k=(L/ref)[...,None]
# 기준 밝기 = 목표색 · 어두우면 곱해서 그늘 · 밝으면 흰색으로 섞어 광택
y=np.where(k<=1,T*k**1.05,T+(1-T)*np.clip((L[...,None]-ref)/(1-ref),0,1))
z=x*(1-m[...,None])+y*m[...,None]
# 음식에 바짝 붙은 «짙은 그늘»의 초록기 = 같은 밝기의 따뜻한 갈색 그늘로 (연두 접시는 그대로 둬도 어울려서 건너뛴다)
if 색!='연두':
    Y,X=np.where(m>.9);qy=np.percentile(Y,[.2,99.8]);qx=np.percentile(X,[.2,99.8])
    yy,xx=np.mgrid[:L.shape[0],:L.shape[1]];R=np.hypot((xx-qx.mean())/(np.ptp(qx)/2),(yy-qy.mean())/(np.ptp(qy)/2))
    잎=N.binary_opening((((h>76)&(s>.27))|((h>54)&(s>.37)))&(h<150)&(L<.66)&(R>.60),iterations=2)
    이,_=N.label(잎);밖=np.unique(이[(R>.84)&잎]);잎=N.binary_dilation(np.isin(이,밖[밖>0]),iterations=7);잎=N.binary_fill_holes(잎)
    그늘=(h>46)&(h<160)&((L<.55)|((L<.78)&(결<.10)))&(R<.90)&~잎&N.binary_dilation(m>.5,iterations=22)
    w=N.gaussian_filter(그늘.astype(float),1.3)[...,None]*(1-m[...,None])
    따뜻=T/(T*[.299,.587,.114]).sum()*L[...,None]*np.array([1.05,.985,.93])
    z=z*(1-w)+따뜻*w
Image.fromarray((np.clip(z,0,1)*255).round().astype('uint8')).save(b)
