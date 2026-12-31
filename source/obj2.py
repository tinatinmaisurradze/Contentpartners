from lib import *
SILVER=lambda r=.13:mat('#dcdad9',1,r)
WINE='#4a1220'
def cam2(P):
    camera(P,'#1b1718')
def key2(P,tag=True):
    import lib
    B=lib.BRASS;G=lib.GOLD
    lib.BRASS=lambda:mat('#cfcac7',1,.2,bump=.05,bscale=9);lib.GOLD=lambda:mat('#d9cfc6',1,.22)
    key(P,tag,WINE);lib.BRASS=B;lib.GOLD=G
def lip2(P,**k):
    import lib
    G=lib.GOLD;lib.GOLD=lambda:mat('#d8d2cf',1,.12);lipstick(P,'#7a1526','#221013');lib.GOLD=G
def cap2(P):
    import lib
    G=lib.GOLD;lib.GOLD=lambda:mat('#d8d2cf',1,.12);cap(P,'#221013');lib.GOLD=G
def bell2(P):
    lathe(round_pr([(0.001,0),(1.0,0),(1.0,.12),(.9,.17),(0.001,.17)],.05),mat('#1d0a0e',0,.25,coat=1),P)
    pr=[(.88,.24)]+[(.88*math.cos(a),.27+.62*math.sin(a)) for a in [i*math.pi/2/24 for i in range(25)]];pr[-1]=(.001,.89);pr.insert(0,(.93,.22));lathe(pr,SILVER(.07),P)
    cyl(.10,.86,1.02,SILVER(),P);lathe(round_pr([(.001,1.0),(.17,1.0),(.17,1.09),(.001,1.12)],.04),SILVER(),P)
def shades2(P):
    shades(P)
    for o in P.children:
        for m in o.data.materials if o.data else []:
            n=m.node_tree;p=n.nodes['Principled BSDF'];r=[x for x in n.nodes if x.type=='VALTORGB']
            if r:r[0].color_ramp.elements[0].color=srgb('#6b4a45');r[0].color_ramp.elements[1].color=srgb('#120809')
            elif p.inputs['Metallic'].default_value<.5:p.inputs['Base Color'].default_value=srgb('#1a0f10')
def pearls(P,pts,r=.12,z=0):
    """strand along a closed catmull path"""
    n=len(pts);path=[]
    for i in range(n):
        p=[Vector(pts[(i+j-1)%n]+(0,)) for j in range(4)]
        for s in range(60):
            t=s/60;path.append(.5*((2*p[1])+(-p[0]+p[2])*t+(2*p[0]-5*p[1]+4*p[2]-p[3])*t*t+(-p[0]+3*p[1]-3*p[2]+p[3])*t**3))
    m=mat('#f3e9e4',0,.16,coat=.8,sss=.15);acc=0;last=None;put=[]
    for q in path:
        if last is None or (q-last).length>=r*2.02:
            zz=z+r
            for w in put[:-2]:
                if (w.xy-q.xy).length<r*1.7:zz=max(zz,w.z+r*1.5)
            o=lathe([(r*math.sin(a)+1e-4,-r*math.cos(a)) for a in [i*math.pi/16 for i in range(17)]],m,P,32);o.location=(q.x,q.y,zz);put.append(Vector((q.x,q.y,zz)));last=q
def strand(P):pearls(P,[(-1.7,.35),(-1.0,1.15),(-.1,.95),(.55,.35),(1.25,.55),(1.75,-.05),(1.3,-.8),(.4,-.75),(-.3,-.25),(-1.05,-.75)],.085)
def cup2(P):
    lib_tex=PORC('#f7f2ef')
    coffee(P)
    for o in P.children:
        if o.type=='MESH':
            for m in o.data.materials:
                for x in list(m.node_tree.nodes):
                    if x.type=='TEX_IMAGE' and 'latte' in x.image.name:
                        x.image=bpy.data.images.load(H+'/esp.png',check_existing=True)
def calla(P,h=3.6,lean=.25,rot=0,s=1):
    e=empty((0,0,0),(0,0,rot),s);e.parent=P
    top=Vector((lean*h*.32,0,h));tube([(0,0,-.2),(lean*.1,0,h*.35),(lean*h*.14,0,h*.72),tuple(top)],.07,mat('#7d9468',0,.35,coat=.3,sss=.1),e)
    N,M=120,50;v=[];f=[]
    for i in range(N+1):
        a=(i/N)*2*math.pi*1.12-.12*math.pi  # overlapping wrap
        for j in range(M+1):
            t=j/M;tip=max(0,math.cos(a-math.pi))**2
            r=.075+.62*t**1.7*(1+.10*i/N);hh=1.25*t*(1+.62*tip*t)
            flare=.20*max(0,t-.72)/.28
            r+=flare*(1+.9*tip);z=hh-.9*flare*flare*(1.6-tip)
            v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(N):
        for j in range(M):q=i*(M+1)+j;f.append((q,q+M+1,q+M+2,q+1))
    o=mesh(v,f,mat('#f8f2ea',0,.42,coat=.15,sss=.35),e);o.location=top-Vector((0,0,.1));o.rotation_euler=(0,.38+lean,math.pi)
    k=lathe([(.001,0)]+[(.075*math.sin(min(1,(1-x)*6)*math.pi/2),x*.95) for x in [i/14 for i in range(15)]],mat('#e2b552',0,.7,bump=1,bscale=40),e,32);k.location=top;k.rotation_euler=(0,.38+lean,math.pi)
