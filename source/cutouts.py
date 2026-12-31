"""Paper cutouts and framed portraits. Input: photos/, masks/ (from two segmentation models). Output: ../public/duo when run inside the project."""
import cv2,json,os,sys,numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));O=sys.argv[1] if len(sys.argv)>1 else H+'/../public/duo';os.makedirs(O,exist_ok=True)
PRINT=dict(ani=(12,83,756,945),megi=(44,20,756,945))  # the part of each photo that is shown as a print
def poly(sh,p,soft=1.2):
    m=np.zeros(sh,np.uint8);cv2.fillPoly(m,[np.array(p,np.int32)],255,cv2.LINE_AA);return cv2.GaussianBlur(m,(0,0),soft).astype(np.float32)/255
G=lambda n:np.asarray(Image.open(f'{H}/masks/{n}.png').convert('L'),np.float32)/255
def load(n):
    f=[x for x in os.listdir(H+'/photos') if x.startswith(n)][0];im=np.asarray(Image.open(f'{H}/photos/{f}').convert('RGB'));sh=im.shape[:2]
    if n=='megi':
        a=np.maximum(G('megi-isnet'),G('megi-u2'))
        outer=[(20,1019),(4,960),(-4,860),(0,752),(14,728),(48,665),(100,618),(160,592),(212,594),(244,570),(260,535),(268,492),(267,440),(276,370),(298,300),(322,235),(345,185),(372,140),(410,112),(470,100),(540,108),(600,132),(636,170),(664,225),(686,290),(702,360),(713,430),(722,480),(733,530),(745,575),(770,608),(806,640),(828,668),(828,1019)]
        gap=[(143,800),(122,838),(98,888),(62,955),(28,1019),(159,1019),(162,960),(160,905),(154,850)]
        torso=[(162,955),(160,1019),(702,1019),(694,930),(640,850),(575,735),(520,735),(420,850),(300,935)]
        a=np.maximum(a,poly(sh,torso))*poly(sh,outer,1.6)*(1-poly(sh,gap))
    else:
        a=G('ani2-u2').copy();a[430:505,480:545]=np.maximum(a,G('ani2-isnet'))[430:505,480:545]
        gap=[(588,1040),(588,940),(597,905),(612,870),(624,893),(634,980),(638,1040)]
        a=a*(1-poly(sh,gap))*poly(sh,[(-9,-9),(790,-9),(790,900),(778,985),(752,1050),(-9,1050)],1)
    a=np.clip((a-.25)/.6,0,1);k,l,s,_=cv2.connectedComponentsWithStats((a>.35).astype(np.uint8));a*=cv2.dilate((l==1+s[1:,4].argmax()).astype(np.uint8),np.ones((5,5)))
    k,l,s,_=cv2.connectedComponentsWithStats((a<.5).astype(np.uint8))
    for i in range(1,k):
        if s[i,4]<900:a[l==i]=1
    return im,a
def sticker(n,up,pad,fill):
    im,a=load(n);h0,w0=a.shape;p=44;I=np.pad(im,((p,p),(p,p),(0,0)),mode='edge');A=np.pad(a,p)
    h,w=A.shape;I=cv2.resize(I,(round(w*up),round(h*up)),interpolation=cv2.INTER_LANCZOS4).astype(np.float32);A=cv2.resize(A,(I.shape[1],I.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1)
    if up>1:I=(I+.35*(I-cv2.GaussianBlur(I,(0,0),1.6))).clip(0,255)
    r=round(pad*up);el=lambda q:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*q+1,2*q+1));D=cv2.morphologyEx(cv2.dilate((A>.45).astype(np.uint8)*255,el(r)),cv2.MORPH_CLOSE,el(2*r))
    for f in fill:cv2.fillPoly(D,[np.round((np.array(f)+p)*up).astype(np.int32)],255)
    c,_=cv2.findContours(D,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(c,key=cv2.contourArea)[:,0].astype(np.float32);k=round(22*up)
    C=np.stack([np.convolve(np.r_[c[-k:,j],c[:,j],c[:k,j]],np.ones(2*k+1)/(2*k+1),'valid') for j in(0,1)],1);B=np.zeros(A.shape,np.uint8);cv2.fillPoly(B,[np.round(C*16).astype(np.int32)],255,cv2.LINE_AA,4);B=np.maximum(B/255.,A)
    R=I*A[...,None]+np.array([252,247,235],np.float32)*(1-A[...,None]);o=np.dstack([R,B*255]).clip(0,255).astype(np.uint8)
    x0,x1,y1=round((p-13)*up),round((p+w0+(0 if n=='megi' else 13))*up),round((p+h0-3)*up);o=o[:y1,x0:x1];ys,xs=np.where(o[...,3]>8);t,l,rr=ys.min(),xs.min(),xs.max()+1;o=o[t:,l:rr];i=Image.fromarray(o);i.save(f'{O}/{n}-cut.webp',quality=90,alpha_quality=95,method=6)
    X,Y,PW,PH=PRINT[n];box=[(l+x0)/up-p-X,t/up-p-Y,o.shape[1]/up,o.shape[0]/up];return i,[round(v/q,4) for v,q in zip(box,(PW,PH,PW,PH))]
cut={};L=[]
for n,up,pad,fill in(('ani',1.3,12,[[(560,1090),(575,1000),(600,880),(640,858),(700,960),(770,1090)]]),('megi',1,15,[[(-5,1090),(180,1090),(180,780),(120,780),(40,960)]])):
    i,cut[n]=sticker(n,up,pad,fill);L.append(i)
    x,y,w,h=PRINT[n];im=np.asarray(Image.open([f'{H}/photos/{f}' for f in os.listdir(H+'/photos') if f.startswith(n)][0]).convert('RGB').crop((x,y,x+w,y+h)).resize((1120,1400),Image.LANCZOS),np.float32)
    im=(im+.4*(im-cv2.GaussianBlur(im,(0,0),1.8))).clip(0,255).astype(np.uint8);Image.fromarray(im).save(f'{O}/{n}.webp',quality=88,method=6)
    # small round face for the studio
    fx,fy,fs=dict(ani=(255,205,345),megi=(280,190,330))[n];q=Image.open([f'{H}/photos/{f}' for f in os.listdir(H+'/photos') if f.startswith(n)][0]).convert('RGB').crop((fx,fy,fx+fs,fy+fs)).resize((160,160),Image.LANCZOS);q.save(f'{O}/{n}-face.webp',quality=86)
print('CUT',json.dumps(cut),[i.size for i in L])
if '-look' in sys.argv:
    c=Image.new('RGB',(L[0].width+L[1].width+60,1400),(198,213,226));c.paste(L[0],(0,1400-L[0].height),L[0]);c.paste(L[1],(L[0].width+60,1400-L[1].height),L[1]);c.save('/tmp/cA.png')
