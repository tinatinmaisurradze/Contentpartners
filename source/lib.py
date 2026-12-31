import bpy,math,random,os,sys
from mathutils import Vector
H=os.path.dirname(os.path.abspath(__file__))
def srgb(h):
    h=h.lstrip('#');v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in v)+(1,)
def reset(w,h,s=64,transparent=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene;sc.render.engine='CYCLES';c=sc.cycles;c.samples=s;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=8;c.transparent_max_bounces=8;c.caustics_reflective=False;c.caustics_refractive=False;c.use_adaptive_sampling=True;c.adaptive_threshold=.03
    sc.render.resolution_x=w;sc.render.resolution_y=h;sc.render.film_transparent=transparent;sc.render.use_persistent_data=True
    sc.view_settings.view_transform='AgX' if not transparent else 'Standard'
    if not transparent:
        try: sc.view_settings.look='AgX - Medium High Contrast'
        except Exception as e: print(e)
    wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True
    return sc
def world(col,st):
    b=bpy.context.scene.world.node_tree.nodes['Background'];b.inputs[0].default_value=srgb(col);b.inputs[1].default_value=st
def studio(st=1.0,rampcols=(('#4a0f20',0),('#8a3a4e',.46),('#f7c9d6',.53),('#ffffff',.60),('#c98a9b',.70),('#5a1a2c',.78),('#fff6f0',.86),('#ffffff',1))):
    n=bpy.context.scene.world.node_tree;b=n.nodes['Background'];b.inputs[1].default_value=st
    tc=n.nodes.new('ShaderNodeTexCoord');sp=n.nodes.new('ShaderNodeSeparateXYZ');mr=n.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1
    r=n.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements
    while len(e)<len(rampcols):e.new(.5)
    for i,(c,p) in enumerate(rampcols):e[i].position=p;e[i].color=srgb(c)
    n.links.new(tc.outputs['Generated'],sp.inputs[0]);n.links.new(sp.outputs[2],mr.inputs[0]);n.links.new(mr.outputs[0],r.inputs[0]);n.links.new(r.outputs[0],b.inputs[0])
def mat(col='#ffffff',metal=0,rough=.4,coat=0,trans=0,sss=0,emit=0,tex=None,bump=0,bscale=40,ior=1.45,alpha=1):
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree;p=n.nodes['Principled BSDF'];I=p.inputs
    I['Base Color'].default_value=srgb(col);I['Metallic'].default_value=metal;I['Roughness'].default_value=rough;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.04
    I['Transmission Weight'].default_value=trans;I['IOR'].default_value=ior;I['Subsurface Weight'].default_value=sss;I['Subsurface Radius'].default_value=(.12,.07,.04);I['Alpha'].default_value=alpha
    if emit: I['Emission Color'].default_value=srgb(col);I['Emission Strength'].default_value=emit
    if tex:
        t=n.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.join(H,tex),check_existing=True);n.links.new(t.outputs[0],I['Base Color'])
    if bump:
        q=n.nodes.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=bscale;q.inputs['Detail'].default_value=6
        tc=n.nodes.new('ShaderNodeTexCoord');n.links.new(tc.outputs['Object'],q.inputs['Vector'])
        b=n.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.02;n.links.new(q.outputs[0],b.inputs['Height']);n.links.new(b.outputs[0],I['Normal'])
    return m
def obj(me,m=None,parent=None,name='o'):
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    if m: o.data.materials.append(m)
    if parent: o.parent=parent
    return o
def empty(p=(0,0,0),r=(0,0,0),s=1):
    o=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(o);o.location=p;o.rotation_euler=[math.radians(a) for a in r];o.scale=(s,)*3;return o
def mesh(v,f,m,parent=None,smooth=True,uv=None):
    me=bpy.data.meshes.new('m');me.from_pydata(v,[],f);me.update()
    if smooth: me.shade_smooth()
    if uv:
        l=me.uv_layers.new()
        for lp in me.loops: l.data[lp.index].uv=uv(me.vertices[lp.vertex_index].co)
    return obj(me,m,parent)
def lathe(pr,m,parent=None,n=96,fn=None):
    v=[];f=[];k=len(pr)
    for i in range(n):
        a=2*math.pi*i/n
        for j,(r,z) in enumerate(pr):
            if fn: rr,aa,zz=fn(r,a,z,j/(k-1))
            else: rr,aa,zz=r,a,z
            v.append((rr*math.cos(aa),rr*math.sin(aa),zz))
    for i in range(n):
        for j in range(k-1):
            b=(i+1)%n;f.append((i*k+j,b*k+j,b*k+j+1,i*k+j+1))
    return mesh(v,f,m,parent)
def round_pr(pts,rad=.04,seg=5):
    """round corners of an open profile"""
    out=[pts[0]]
    for i in range(1,len(pts)-1):
        a,b,c=map(Vector,(pts[i-1],pts[i],pts[i+1]));u=(a-b);w=(c-b);r=min(rad,u.length*.45,w.length*.45);p=b+u.normalized()*r;q=b+w.normalized()*r
        for s in range(seg+1):
            t=s/seg;out.append(tuple((1-t)**2*p+2*t*(1-t)*b+t*t*q))
    out.append(pts[-1]);return out
def prism(outline,z0,z1,m,parent=None,holes=(),bev=.02):
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=(z1-z0)/2-bev;cu.bevel_depth=bev;cu.bevel_resolution=4
    for pts in (outline,)+tuple(holes):
        s=cu.splines.new('POLY');s.points.add(len(pts)-1);s.use_cyclic_u=True
        for i,p in enumerate(pts): s.points[i].co=(p[0],p[1],0,1)
    o=obj(cu,m,parent);o.location.z=(z0+z1)/2;return o
def rrect(w,h,r,n=12,cx=0,cy=0):
    o=[]
    for qx,qy,a in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(n+1):
            t=math.radians(a+90*i/n);o.append((cx+qx*(w/2-r)+r*math.cos(t),cy+qy*(h/2-r)+r*math.sin(t)))
    return o
def ell(a,b,n=64,cx=0,cy=0,p=2):
    o=[]
    for i in range(n):
        t=2*math.pi*i/n;c,s=math.cos(t),math.sin(t);o.append((cx+a*math.copysign(abs(c)**(2/p),c),cy+b*math.copysign(abs(s)**(2/p),s)))
    return o
def tube(pts,r,m,parent=None,cyc=False,radii=None):
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=6;cu.resolution_u=16;cu.use_fill_caps=True
    s=cu.splines.new('BEZIER');s.bezier_points.add(len(pts)-1);s.use_cyclic_u=cyc
    for i,p in enumerate(pts):
        b=s.bezier_points[i];b.co=p;b.handle_left_type=b.handle_right_type='AUTO'
        if radii:b.radius=radii[i]
    return obj(cu,m,parent)
def cyl(r,z0,z1,m,parent=None,b=.015,n=64): return lathe(round_pr([(0.0001,z0),(r,z0),(r,z1),(0.0001,z1)],b),m,parent,n)
def text(s,size,m,parent=None,ex=.006):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.size=size;c.align_x='CENTER';c.align_y='CENTER';c.extrude=ex;c.font=bpy.data.fonts.load(os.path.join(H,'serif.ttf'),check_existing=True);return obj(c,m,parent)
def area(p,t,size,e,col='#ffffff',sy=None):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=size;l.color=srgb(col)[:3]
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('l',l);bpy.context.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();return o
def sun(d,e,ang=2,col='#fff1dc'):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.angle=math.radians(ang);l.color=srgb(col)[:3];o=bpy.data.objects.new('s',l);bpy.context.collection.objects.link(o);o.rotation_euler=Vector(d).to_track_quat('-Z','Y').to_euler();return o
def cam(p,t,lens=50,ortho=None,f=None,fd=None):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=p
    if ortho:c.type='ORTHO';c.ortho_scale=ortho;o.rotation_euler=(0,0,0)
    else:
        c.lens=lens;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
        if f:c.dof.use_dof=True;c.dof.aperture_fstop=f;c.dof.focus_distance=fd or (Vector(t)-Vector(p)).length
    bpy.context.scene.camera=o;return o
def plane(sz,m,p=(0,0,0),r=(0,0,0)):
    s=sz/2;o=mesh([(-s,-s,0),(s,-s,0),(s,s,0),(-s,s,0)],[(0,1,2,3)],m,None,False);o.location=p;o.rotation_euler=[math.radians(a) for a in r];return o
CHROME=lambda:mat('#e9e6e4',1,.09)
GOLD=lambda:mat('#e8b765',1,.2)
BRASS=lambda:mat('#d9a441',1,.24,bump=.05,bscale=9)
PORC=lambda c='#fbf7f2':mat(c,0,.18,coat=.6)
# ---- objects (z up, resting on z=0)
def bell(P):
    lathe(round_pr([(0.001,0),(1.0,0),(1.0,.12),(.9,.17),(0.001,.17)],.05),mat('#3a0a16',0,.25,coat=1),P)
    pr=[(.88,.24)]+[(.88*math.cos(a),.27+.62*math.sin(a)) for a in [i*math.pi/2/24 for i in range(25)]]
    pr[-1]=(.001,.89);pr.insert(0,(.93,.22));lathe(pr,mat('#eec06a',1,.07),P)
    cyl(.10,.86,1.02,GOLD(),P);lathe(round_pr([(.001,1.0),(.17,1.0),(.17,1.09),(.001,1.12)],.04),mat('#eec06a',1,.08),P)
def khin(P,x=0,y=0,s=1,rot=0,tilt=0):
    e=empty((x,y,.0),(tilt,0,rot),s);e.parent=P;n=19
    pr=[]
    for i in range(70):
        t=i/69
        if t<.80:
            q=t/.80;r=.62*math.cos(q*math.pi/2*.86)**.72+ .0; z=.02+.44*math.sin(q*math.pi/2)**.95
            if q<.12: r*=.86+.14*math.sqrt(q/.12)
        else:
            q=(t-.80)/.20;z=.46+.20*math.sin(q*math.pi/2);r=.215*(1-q)**.5+.0 if q>.45 else .17+ .0*q
            r=.15+.04*math.sin(q*2.6) if q<.55 else .19*math.sqrt(max(0,1-((q-.55)/.45)**2));z=.46+.24*q
        pr.append((max(r,.001),z))
    def fn(r,a,z,t):
        am=.11*min(1,max(0,(t-.12)/.55))**1.2
        if t>.8: am=.09*(1-(t-.8)/.2)**1.5
        tw=.9*max(0,t-.45)**1.5*2
        c=math.cos(n*a);sh=(1-abs(math.sin(n*a/2)))**1.3   # sharp fold crests
        wob=.03*math.sin(3*a+1)+.02*math.sin(5*a)
        return r*(1-am*1.1+am*2.2*sh+wob*(1-t)),a+tw,z+am*.32*sh
    lathe(pr,mat('#f1dfc4',0,.36,coat=.25,sss=.35,bump=.25,bscale=7),e,n=380,fn=fn)
def plate(P,R=1.9,rim='#c8324a'):
    lathe(round_pr([(.001,.0),(R*.55,0),(R*.62,.03),(R*.98,.17),(R,.20),(R*.97,.215),(R*.70,.10),(R*.62,.07),(.001,.065)],.04),PORC(),P,160)
    for a,b in((.93,.955),(.885,.893)):
        z=lambda k:.10+(k-.70)/.27*.115+.004
        lathe([(R*a,z(a)),(R*b,z(b))],mat(rim,0,.2,coat=.8),P,160)
def pepper(P,n=70,R=1.2,z=.6):
    random.seed(3);m=mat('#1c1210',0,.7)
    for i in range(n):
        a=random.uniform(0,6.28);r=R*math.sqrt(random.random());s=random.uniform(.008,.02)
        o=mesh([(s,0,0),(-s,.6*s,0),(-.3*s,-s,0),(0,0,s)],[(0,1,3),(1,2,3),(2,0,3),(0,2,1)],m,P,False);x,y=r*math.cos(a),r*math.sin(a)
        o.rotation_euler=(a,r*9,0)
        hit=None;o.location=(x,y,z);yield o
def drop(objs,targets_excl=()):
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
    for o in objs:o.hide_viewport=True
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
    for o in objs:
        w=o.matrix_world.translation;ok,l,*_=bpy.context.scene.ray_cast(dg,Vector((w.x,w.y,5)),Vector((0,0,-1)))
        if ok:o.location.z=o.parent.matrix_world.inverted()@l and (o.parent.matrix_world.inverted()@l).z+.004
        o.hide_viewport=False
def khinkali(P):
    plate(P);khin(P,-.42,.42,1.0,10);khin(P,.62,.12,.98,60);khin(P,-.18,-.68,1.02,33)
    for c in P.children:
        if c.type=='EMPTY':c.location.z=.07
    drop(list(pepper(P,80,1.25)))
def coffee(P,spoon=True):
    s=PORC('#fdfaf6')
    lathe(round_pr([(.001,0),(.8,0),(.9,.03),(1.5,.17),(1.52,.195),(1.48,.205),(.86,.09),(.62,.075),(.001,.075)],.03),s,P,128)
    lathe(round_pr([(.001,.08),(.5,.08),(.56,.14),(.86,.55),(.95,.92),(.97,.95),(.92,.95),(.88,.85),(.80,.55),(.4,.2),(.001,.2)],.03),s,P,128)
    lathe([(.001,.80),(.45,.80),(.872,.80),(.885,.815)],mat(tex='latte.png',rough=.32,coat=.25),P,128).data.uv_layers.new()
    d=P.children[-1].data;u=d.uv_layers[0]
    for l in d.loops:
        c=d.vertices[l.vertex_index].co;u.data[l.index].uv=(.5+c.x/1.80,.5+c.y/1.80)
    tube([(.86,0,.80),(1.12,0,.84),(1.30,0,.66),(1.18,0,.42),(.80,0,.36)],.075,s,P)
    if spoon:
        e=empty((-.2,-1.12,.20),(0,-3,8));e.parent=P;m=CHROME()
        o=lathe([(.001+.21*math.sin(t),-.05*math.cos(t)) for t in [i*math.pi/2/14 for i in range(15)]]+[(.19,.01)]+[(.17*math.cos(t),-.02-.0*t) for t in [i*math.pi/2/10 for i in range(10)]]+[(.001,-.035)],m,e,64);o.scale=(1.55,1,1);o.location=(-.75,0,.03)
        tube([(-.46,0,.03),(-.2,0,.09),(.4,0,.08),(.95,0,.05)],.035,m,e,radii=[1,.8,.95,1.9]).scale=(1,1,.7)
def key(P,tag=True,col='#b81f3c'):
    m=BRASS()
    o=tube([(.0+.42*math.cos(a),.36*math.sin(a),.09) for a in [i*math.pi/4 for i in range(8)]],.085,m,P,True)
    cy=[];tube([(.42,0,.09),(1.0,0,.09),(2.0,0,.09)],.075,m,P)
    for x in(.55,.68,1.92):
        t=lathe(round_pr([(.001,-.04),(.115,-.04),(.115,.04),(.001,.04)],.02),m,P,40);t.rotation_euler=(0,math.pi/2,0);t.location=(x,0,.115)
    prism([(1.45,-.02),(1.45,-.44),(1.55,-.44),(1.55,-.30),(1.62,-.30),(1.62,-.50),(1.74,-.50),(1.74,-.34),(1.80,-.34),(1.80,-.46),(1.87,-.46),(1.87,-.02)],.05,.14,m,P,bev=.012)
    if tag:
        s=CHROME();tube([(-.52+.30*math.cos(a),.02+.30*math.sin(a),.12+.05*math.sin(a+1)) for a in [i*math.pi/4 for i in range(8)]],.022,s,P,True)
        e=empty((-1.42,-.42,0),(0,0,32));e.parent=P
        prism(ell(1.0,.56,96,p=2.5),.02,.16,mat(col,0,.16,coat=1),e,[ell(.085,.085,24,.80,0)],.035)
        prism(ell(.90,.46,96,p=2.5),.150,.166,GOLD(),e,[ell(.878,.438,96,p=2.5)],.003)
        t=text('ROOM 14',.40,GOLD(),e,.004);t.location=(-.06,0,.166)
def phone(P):
    prism(rrect(1.5,3.1,.24),0,.17,mat('#d9d3d6',1,.28),P,bev=.045)
    prism(rrect(1.43,3.03,.215),.12,.178,mat('#050506',0,.05,coat=1),P,bev=.006)
    for y,h in((.7,.34),(.28,.34)):
        o=prism(rrect(.05,h,.02,4),.05,.12,mat('#c9c3c6',1,.3),P,bev=.01);o.location.x=-.755;o.location.y=y
def camera(P,lea='#7fb4de'):
    s=mat('#d8d6d4',1,.26)
    prism(rrect(3.0,1.85,.30),0,.62,mat(lea,0,.55,bump=.9,bscale=26),P,bev=.09)
    prism(rrect(3.02,.52,.22,cy=.68),.0,.66,s,P,bev=.07);prism(rrect(3.02,.20,.09,cy=-.86),.0,.64,s,P,bev=.05)
    b=mat('#0b0b0d',0,.3,coat=.4)
    pr=[(.80,.60),(.80,.80),(.74,.84),(.74,1.02),(.70,1.05),(.56,1.05),(.50,.98),(.42,.86),(.40,.84)]
    lathe(round_pr([(.86,.6),(.86,.74),(.78,.76)],.02),s,P,128);lathe(round_pr(pr,.025),b,P,128,)
    lathe([(.745,.90),(.752,.93),(.745,.96)],s,P,128);lathe(round_pr([(.60,1.052),(.62,1.062),(.68,1.062),(.70,1.05)],.01),s,P,128)
    lathe([(.42*math.sin(t),.80+.13*math.cos(t)) for t in [i*math.pi/2/16 for i in range(17)]][0:] ,mat('#140a26',0,.02,coat=1),P,96)
    prism(rrect(.62,.30,.06,cx=.95,cy=.68),.6,.70,b,P,bev=.02);prism(rrect(.50,.19,.03,cx=.95,cy=.68),.69,.712,mat('#b9c7e6',.6,.05,coat=1),P,bev=.004)
    prism(rrect(.40,.26,.05,cx=.0,cy=.70),.6,.69,b,P,bev=.02);o=lathe([(.07*math.sin(t),.69+.03*math.cos(t)) for t in [i*math.pi/16 for i in range(9)]],mat('#2a2350',0,.03,coat=1),P,32);o.location=(0,.70,0)
    prism(rrect(.66,.30,.06,cx=-.95,cy=.68),.6,.70,mat('#fffdf5',0,.25,coat=.7,bump=.6,bscale=30),P,bev=.02)
    for x,r in((1.05,.17),(.55,.10)):
        o=cyl(r,0,.16,s,P);o.rotation_euler=(-math.pi/2,0,0);o.location=(x,.90,.32)
def bullet(P,col,z0,L=.75,r=.21):
    n=48;v=[];f=[];K=10
    for j in range(K+1):
        for i in range(n):
            a=2*math.pi*i/n;x,y=math.cos(a),math.sin(a);t=j/K
            if j==0:v.append((r*x,r*y,z0));continue
            q=(j-1)/(K-1);rr=r*math.cos(q*math.pi/2)**.45 if q<1 else 0.001
            top=z0+L-.42*(y*.5+.5)*r*2.0
            v.append((rr*x,rr*y,top- .06*(1-math.sin(q*math.pi/2)) -(.42*r*2*(.5-(y*.5+.5)))*(1-rr/r)*-1*0 if q==0 else z0+L-.42*r*2*((rr/r)*y*.5+.5)-.06*(1-math.sin(q*math.pi/2))))
    for j in range(K):
        for i in range(n):
            b=(i+1)%n;f.append((j*n+i,j*n+b,(j+1)*n+b,(j+1)*n+i))
    return mesh(v,f,mat(col,0,.3,coat=.35,sss=.05),P)
def lipstick(P,col='#c0142f',case='#f3b7c9',up=1.0,cap=False):
    lathe(round_pr([(.001,0),(.33,0),(.33,.95),(.001,.95)],.025),mat(case,0,.12,coat=1),P)
    lathe(round_pr([(.325,.90),(.338,.90),(.338,1.0),(.25,1.0)],.012),GOLD(),P)
    lathe(round_pr([(.27,.95),(.27,1.42),(.225,1.42),(.21,1.36)],.015),GOLD(),P);bullet(P,col,1.2,.62+.2*up)
def lying(P,fn,x=0,y=0,rot=0,h=.33,**k):
    e=empty((x,y,h),(0,0,0));e.parent=P;e.rotation_euler=(math.radians(90),0,math.radians(rot));fn(e,**k);return e
def cap(P,case='#f3b7c9'):
    lathe(round_pr([(.001,0),(.335,0),(.335,1.15),(.30,1.15),(.30,1.0)],.03),mat(case,0,.12,coat=1),P)
    lathe(round_pr([(.330,1.05),(.342,1.05),(.342,1.13),(.330,1.13)],.008),GOLD(),P)
def shades(P):
    m=mat('#5e0c20',0,.10,coat=1)
    def eye(k,sx):
        o=[]
        for i in range(96):
            t=2*math.pi*i/96;c,s=math.cos(t),math.sin(t);x=.74*math.copysign(abs(c)**.80,c);y=.56*math.copysign(abs(s)**.84,s);y+=.17*max(0,x)**1.6
            o.append((sx*(x*k+1.0),y*k+.02))
        return o if sx>0 else o[::-1]
    for sx in(1,-1):
        prism(eye(1.27,sx),.30,.48,m,P,[eye(1,sx)],.05)
        lens=mat('#ff9db4',0,.03,coat=1);n=lens.node_tree;p=n.nodes['Principled BSDF'];tc=n.nodes.new('ShaderNodeTexCoord');sp=n.nodes.new('ShaderNodeSeparateXYZ');mr=n.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-.5;mr.inputs[2].default_value=.65
        r=n.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=srgb('#d9607f');r.color_ramp.elements[1].color=srgb('#2b0510')
        n.links.new(tc.outputs['Object'],sp.inputs[0]);n.links.new(sp.outputs[1],mr.inputs[0]);n.links.new(mr.outputs[0],r.inputs[0]);n.links.new(r.outputs[0],p.inputs['Base Color'])
        prism(eye(1.04,sx),.36,.385,lens,P,bev=.006)
        prism(rrect(.10,.035,.016,6,sx*1.80,.40),.47,.488,GOLD(),P,bev=.004)
        tube([(sx*1.90,.40,.33),(sx*1.86,.42,.12),(sx*.6,.42,.08),(-sx*.9,.36 if sx>0 else .20,.07),(-sx*1.35,.05,.05)],.06,m,P)
    prism([(-.24,.30),(-.10,.36),(.10,.36),(.24,.30),(.22,.08),(.08,.17),(-.08,.17),(-.22,.08)],.31,.47,m,P,bev=.04)
def lemon(P,x=0,y=0,s=1,rot=0):
    e=empty((x,y,.62*s),(0,0,rot),s);e.parent=P
    def pr():
        o=[]
        for i in range(60):
            t=i/59*math.pi;r=.66*math.sin(t)**.92;z=-.82*math.cos(t)
            o.append((max(r,.001),z+(-.14 if i<1 else .16*max(0,-math.cos(t)-.93)/.07*-1 if t<.4 else .16*max(0,(-math.cos(t))-.93)/.07 if False else .15*max(0,(math.cos(math.pi-t))-.94)/.06)))
        return o
    o=lathe(pr(),mat('#f6c915',0,.34,coat=.3,sss=.12,bump=.7,bscale=16),e,96);o.rotation_euler=(0,math.pi/2,0)
def lemonhalf(P,x=0,y=0,s=1,rot=0):
    e=empty((x,y,.0),(0,0,rot),s);e.parent=P
    lathe([(.001,0)]+[(.68*math.sin(t),.50-.50*math.cos(t)) for t in [i*math.pi/2/20 for i in range(1,21)]]+[(.675,.515)],mat('#f6c915',0,.34,coat=.3,bump=.7,bscale=16),e,96)
    o=lathe([(.001,.505),(.3,.505),(.6,.51),(.676,.513)],mat(tex='lemon.png',rough=.22,coat=.7,sss=.1),e,96);d=o.data;u=d.uv_layers.new()
    for l in d.loops:
        c=d.vertices[l.vertex_index].co;u.data[l.index].uv=(.5+c.x/1.36,.5+c.y/1.36)
def leaf(P,x,y,rot,s=1):
    v=[];f=[];N=16;M=8
    for i in range(N+1):
        t=i/N;w=.26*math.sin(math.pi*t)**.8*(1-.25*t)
        for j in range(M+1):
            q=j/M*2-1;v.append((t*1.1,w*q,.10+.10*math.sin(t*3)+.07*abs(q)+.012*math.sin(t*40)*abs(q)))
    for i in range(N):
        for j in range(M):f.append((i*(M+1)+j,(i+1)*(M+1)+j,(i+1)*(M+1)+j+1,i*(M+1)+j+1))
    o=mesh(v,f,mat('#2f6b35',0,.35,coat=.4),P);o.location=(x,y,0);o.rotation_euler[2]=math.radians(rot);o.scale=(s,)*3;return o
def lemons(P):
    lemon(P,.42,.42,1.0,28);lemonhalf(P,-.72,-.42,1.02,12);leaf(P,1.02,.78,48,1.0)
def render(path,frame=None):
    bpy.context.scene.render.filepath=path;bpy.ops.render.render(write_still=True)
