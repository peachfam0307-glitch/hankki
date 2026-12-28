# 큰절 장면에서 «옷 없는» 꼬비를 빼고 눈밭·돗자리를 옆에서 가져와 메운다 — 구르는 꼬비는 한복 입은 꼬비만.png 로 따로 움직인다
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
o=Image.open('큰절.png').convert('RGB'); W,H=o.size
x0,x1,y0,y1=380,585,1118,1262; 원=x0-205-3
최=None
for dy in range(-12,13):
    a=np.asarray(o.crop((x0-8,y0,x0,y1))).astype(float); b=np.asarray(o.crop((원-8,y0+dy,원,y1+dy))).astype(float); e=((a-b)**2).mean()
    if 최 is None or e<최[0]: 최=(e,dy)
dy=최[1]; 조각=o.crop((원,y0+dy,원+x1-x0,y1+dy))
m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m); d.ellipse((384,1150,580,1256),fill=255); d.polygon([(446,1134),(474,1134),(484,1114),(520,1114),(532,1150),(540,1180),(430,1180)],fill=255)
m=m.filter(ImageFilter.GaussianBlur(2.5)); r=o.copy(); t=o.copy(); t.paste(조각,(x0,y0)); r=Image.composite(t,o,m); r.save('큰절-빈자리.png'); print(최)
r.crop((280,1050,752,1280)).resize((1416,690)).save('/tmp/claude-0/비교.png')
import cv2
a=cv2.imread('큰절-빈자리.png'); m=np.zeros(a.shape[:2],np.uint8); m[1113:1125,474:518]=255; cv2.line(m,(518,1124),(530,1156),255,5); m[1132:1142,460:474]=255; cv2.ellipse(m,(396,1177),(10,9),0,0,360,255,-1); cv2.ellipse(m,(410,1166),(10,9),0,0,360,255,-1)
a=cv2.inpaint(a,m,4,cv2.INPAINT_TELEA)
m[:]=0
for x,y,r in ((476,1121,8),(478,1115,5),(526,1136,8),(529,1146,5),(410,1160,8)): cv2.circle(m,(x,y),r,255,-1)
a=cv2.inpaint(a,m,3,cv2.INPAINT_NS); cv2.imwrite('큰절-빈자리.png',a); cv2.imwrite('/tmp/claude-0/비교.png',cv2.resize(a[1050:1200,280:600],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC))
