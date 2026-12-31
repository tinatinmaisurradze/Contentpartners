"""Turns the renders in out/ into the pictures of the site and measures where each one lies. Usage: pack.py [public folder] [scene-data.ts]"""
from PIL import Image,ImageFilter
import numpy as np,json,os,re,sys,glob
H_=os.path.dirname(os.path.abspath(__file__));D=H_+'/out/';PUB=sys.argv[1] if len(sys.argv)>1 else H_+'/../public';DATA=sys.argv[2] if len(sys.argv)>2 else H_+'/../src/lib/scene-data.ts';O=PUB+'/trunk/';W,H=1500,1200
for d in('trunk','things','lamp'):os.makedirs(f'{PUB}/{d}',exist_ok=True)
def L(n,w=W,h=H):
    im=Image.open(D+n+'.png').convert('RGBA');return im if im.size==(w,h) else im.resize((w,h),3)
def edge(a,w,h):  # the soft shadow fades out before the picture ends
    y,x=np.mgrid[0:h,0:w];f=np.clip(np.minimum.reduce([x/w/.2,(w-1-x)/w/.2,y/h/.1,(h-1-y)/h/.08]),0,1);f=f*f*(3-2*f)
    A=a[...,3].astype(float);g=np.clip((A-140)/90,0,1);k=f+(1-f)*g;a[...,3]=(np.clip(A-3,0,255)*k).astype('uint8');return a
def save(a,n,q=84,aq=90):Image.fromarray(a).save(f'{PUB}/{n}.webp',quality=q,method=6,alpha_quality=aq)
def diff(b,a,thr=9,grow=9):  # what changed, with a soft edge
    d=np.abs(b.astype(int)-a.astype(int)).max(-1);m=Image.fromarray(((d>thr)*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(grow)).filter(ImageFilter.GaussianBlur(3))
    m=np.asarray(m).astype(float)/255;o=b.copy();o[...,3]=(b[...,3]*m).astype('uint8');return o
def crop(a):
    ys,xs=np.where(a[...,3]>4);x0,x1,y0,y1=max(0,xs.min()-2),min(a.shape[1],xs.max()+3),max(0,ys.min()-2),min(a.shape[0],ys.max()+3);return a[y0:y1,x0:x1],[round(x0/a.shape[1]*100,3),round(y0/a.shape[0]*100,3),round((x1-x0)/a.shape[1]*100,3),round((y1-y0)/a.shape[0]*100,3)]
def over(n,base,b):
    a=np.array(L(base));x0,y0,x1,y1=[int(v*s) for v,s in zip(b,(W,H,W,H))];c=np.array(L(n));a[y0+2:y1-2,x0+2:x1-2]=c[y0+2:y1-2,x0+2:x1-2];return a
B={};has=lambda n:os.path.exists(D+n+'.png')
if all(has(x) for x in [f's{i}' for i in range(8)]+[f'i{i}' for i in range(1,8)]):
    S=[edge(np.array(L(f's{i}')) if i in(0,7) else over(f's{i}','s0',(.2,.46,.8,.86)),W,H) for i in range(8)];save(S[0],'trunk/s0',86)
    for i in range(1,7):
        c,b=crop(diff(S[i],S[i-1]));B[f'p{i}']=b;save(c,f'trunk/p{i}',88);c,b=crop(np.array(L(f'i{i}')));B[f'i{i}']=b;save(c,f'trunk/i{i}',88)
    # the two prints with the straps over them
    c,b=crop(diff(edge(np.array(L('s0p')),W,H),S[0]));B['p0']=b;save(c,'trunk/p0',90)
if has('f-none'):
    N=edge(np.array(L('f-none')),W,H);save(N,'trunk/shut',87)
    n0=np.array(L('f-none')).astype(float)
    for k in 'dental repair restaurant bar cafe cottage beauty'.split():
        if not(has('o-'+k) and has('h-'+k)):continue
        c,b=crop(np.array(L('o-'+k)));B['o-'+k]=b;save(c,'trunk/o-'+k,90,95)          # the object alone
        h=np.array(L('h-'+k)).astype(float);x0,y0,x1,y1=(int(v*s) for v,s in zip((.19,.11,.81,.85),(W,H,W,H)))  # its shadow: how much darker the case became, as plain dark with transparency
        d=np.zeros((H,W));l=lambda a:a[...,:3].mean(-1);d[y0:y1,x0:x1]=(1-(l(h)+6)/(l(n0)+6))[y0:y1,x0:x1];d[n0[...,3]<250]=0
        d=Image.fromarray((np.clip(d,0,1)*255).astype('uint8')).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(3));d=np.asarray(d).astype(float)/255
        s=np.zeros((H,W,4),'uint8');s[...,:3]=(22,3,10);s[...,3]=np.clip((d-.045)*1.6,0,.85)*255;c,b=crop(s);B['h-'+k]=b;save(c,'trunk/h-'+k,80,88)
for f in sorted(glob.glob(D+'m??.png')):
    if Image.open(f).size!=(960,768):continue
    save(edge(np.array(Image.open(f).convert('RGBA')),960,768),'trunk/'+os.path.basename(f)[:-4],74,80)
for f in glob.glob(D+'t-*.png'):  # the objects of each business, shadows fading out at the borders
    im=Image.open(f).convert('RGBA');w,h=im.size;a=np.array(im);y,x=np.mgrid[0:h,0:w];q=np.clip(np.minimum.reduce([x/w/.16,(w-1-x)/w/.16,y/h/.05,(h-1-y)/h/.14]),0,1);q=q*q*(3-2*q);A=a[...,3].astype(float);g=np.clip((A-150)/80,0,1);a[...,3]=(np.clip(A-3,0,255)*(q+(1-q)*g)).astype('uint8')
    k=os.path.basename(f)[2:-4];save(a,'things/'+k,86);s=Image.fromarray(a);c=np.array(s);ys,xs=np.where(c[...,3]>200);m=max(xs.max()-xs.min(),ys.max()-ys.min())//2+8;cx,cy=(xs.max()+xs.min())//2,(ys.max()+ys.min())//2;s.crop((cx-m,cy-m,cx+m,cy+m)).resize((120,120),Image.LANCZOS).save(f'{PUB}/things/{k}-s.webp',quality=86)
for k in('on','off'):
    if has('lamp-'+k):Image.open(f'{D}lamp-{k}.png').convert('RGBA').save(f'{PUB}/lamp/{k}.webp',quality=86,alpha_quality=92,method=6)
if B:
    t=open(DATA).read();old=json.loads(re.search(r'BOX: Record<string, number\[\]> = (\{.*?\});',t)[1]);old.update(B);old={k:v for k,v in old.items() if not k.startswith('f-')};t=re.sub(r'(BOX: Record<string, number\[\]> = )\{.*?\};',lambda m:m[1]+json.dumps(old)+';',t);open(DATA,'w').write(t)
print('ok',len(B))
