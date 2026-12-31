"""The beam of the film lamp: a soft cone with haze, warm, transparent. The lens sits at 94% / 22% of the picture."""
import numpy as np,sys,os
from PIL import Image
from scipy.ndimage import gaussian_filter as G,map_coordinates as mc
W,H=960,640;cx,cy=.94*W,.22*H;r=np.random.default_rng(4);y,x=np.mgrid[0:H,0:W].astype(np.float32);dx,dy=cx-x,y-cy;d=np.hypot(dx,dy);a=np.degrees(np.arctan2(dy,dx))-17
w=19+0*d;edge=1/(1+np.exp((np.abs(a)-w)/2.1));core=np.exp(-(a/11)**2)
n=G(r.normal(size=(220,360)),(5,9));n=(n-n.min())/(n.max()-n.min());hz=mc(n,[np.clip(y/H*200+d*.012,0,219),np.clip(x/W*340,0,359)],order=1)
s=G(r.normal(size=720),1.3);s=(s-s.min())/(s.max()-s.min());ray=np.interp(a,np.linspace(-45,45,720),s)
f=np.exp(-d/585)*(1-np.exp(-d/50));A=f*edge*(.40+.42*core)*(.72+.42*hz)*(.86+.26*ray)*np.clip(x/60,0,1)**1.3*np.clip((H-y)/110,0,1)
A=np.clip(A*1.35,0,1)*255+r.uniform(-.35,.35,(H,W));t=np.clip(d/576,0,1)[...,None];C=np.array([255,214,150])*(1-t)+np.array([255,150,96])*t
o=np.dstack([C,np.clip(A,0,255)]).round().astype(np.uint8);Image.fromarray(o).save(sys.argv[1] if len(sys.argv)>1 else os.path.dirname(os.path.abspath(__file__))+'/../public/lamp/beam.webp',quality=72,alpha_quality=96,method=6)
