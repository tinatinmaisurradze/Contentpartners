# realistic studio gear and subjects, metres, z-up. Exported to GLB and also rendered offline.
import bpy,math,random,sys,os
from lib import *
import lib
from obj2 import *
MM={}
def M(name,col='#808080',metal=0,rough=.5,**k):
    if name in MM:
        try: MM[name].name;return MM[name]
        except ReferenceError: pass
    m=mat(col,metal,rough,**k);m.name=name;MM[name]=m;return m
blk=lambda:M('black_metal','#1a1a1b',.55,.42)
rub=lambda:M('rubber','#141414',0,.82)
alu=lambda:M('alu','#b9babb',1,.28)
ste=lambda:M('steel','#8f9092',1,.34)
pla=lambda:M('plastic','#1d1d1f',0,.5)
fab=lambda:M('fabric','#17171a',0,.95)
wod=lambda:M('wood','#a3764b',0,.55)
E_=lambda P,p=(0,0,0),r=(0,0,0),s=1:(lambda e:(setattr(e,'parent',P),e)[1])(empty(p,r,s))
def rod(P,a,b,r,m,n=16):
    a,b=Vector(a),Vector(b);d=b-a;o=cyl(r,0,d.length,m,P,min(.25*r,.002),n);o.location=a;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return o
def bx(P,sx,sy,sz,p,m,r=.008,b=.004,rot=(0,0,0)):
    o=prism(rrect(sx,sy,min(r,sx*.45,sy*.45),4),-sz/2,sz/2,m,P,bev=min(b,sz*.3,sx*.2,sy*.2));o.location=p;o.rotation_euler=[math.radians(a) for a in rot];o.data.bevel_resolution=2;return o
def knob(P,p,r,h,m,rot=(0,0,0),n=20):
    e=E_(P,p,rot);cyl(r,0,h,m,e,.0015,n)
    for i in range(10):
        a=i*math.pi/5;rod(e,(r*math.cos(a),r*math.sin(a),h*.15),(r*math.cos(a),r*math.sin(a),h*.85),r*.09,m,6)
    return e
def cstand(P,h,spread=.42):
    for i,a in enumerate((90,210,330)):
        q=math.radians(a);x,y=math.cos(q),math.sin(q);z=.10+.03*i
        rod(P,(0,0,z+.10),(x*spread*.55,y*spread*.55,z),.011,alu());rod(P,(x*spread*.55,y*spread*.55,z),(x*spread,y*spread,.012),.011,alu());cyl(.016,0,.022,rub(),P,.003,14).location=(x*spread,y*spread,0)
    rod(P,(0,0,.06),(0,0,h*.5),.0165,alu());rod(P,(0,0,h*.5),(0,0,h*.8),.0135,alu());rod(P,(0,0,h*.8),(0,0,h),.0105,alu())
    for z in(h*.5,h*.8):
        cyl(.021,z-.03,z+.02,blk(),P,.003,20);knob(P,(.018,0,z-.005),.014,.028,rub(),(0,90,0))
# ---- soft box
def softbox(P,H=1.62):
    cstand(P,H);hd=E_(P,(0,0,H),(0,0,0));hd.name='soft_head';e=E_(hd,(0,0,.0),(90,0,180));  # face looks to +Y -> set later
    w,h=.62,.86
    def rr(s,z,r=.03):return [(x*s,y*s,z) for x,y in rrect(w,h,r,3)]
    n=len(rrect(w,h,.03,3));R=[rr(1,.30),rr(.99,.24),rr(.66,.06),rr(.30,-.05),rr(.24,-.07)];v=sum(R,[]);f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(4) for j in range(n)]
    o=mesh(v,f,fab(),e,False)
    fc=mesh([(x*.965,y*.975,.285) for x,y in rrect(w,h,.03,3)],[tuple(range(n))],M('soft_face','#fff6e8',0,.9),e,False);fc.name='soft_face'
    prism(rrect(w,h,.03,3),.272,.306,fab(),e,[[(x*.955,y*.968) for x,y in rrect(w,h,.03,3)][::-1]],.004)
    for x in(-.12,.12):
        for y in(-1,1):rod(e,(x,y*.10,-.05),(x*2.5,y*h*.49,.28),.0035,alu(),6)
    cyl(.082,-.13,-.055,blk(),e,.006,36);bx(e,.13,.13,.24,(0,0,-.25),blk(),.02,.008)
    for i in range(7):bx(e,.134,.012,.006,(0,-.045+i*.015,-.372),rub(),.002,.001)
    bx(e,.05,.05,.09,(0,-.10,-.24),blk());knob(e,(.03,-.10,-.24),.018,.03,rub(),(0,90,0));cyl(.012,-.001,.004,M('led_red','#c23a2b',0,.3),e,.001,12).location=(.045,.045,-.372)
# ---- fresnel with barn doors
def fresnel(P,H=1.95):
    cstand(P,H);hd=E_(P,(0,0,H));hd.name='spot_head';e=E_(hd,(0,0,.11),(90,0,180))
    lathe(round_pr([(.0001,-.20),(.075,-.20),(.098,-.16),(.105,.10),(.118,.10),(.118,.135),(.098,.135)],.01),blk(),e,48)
    for z in(-.13,-.10,-.07,-.04,-.01,.02):lathe([(.103,z),(.112,z+.003),(.112,z+.012),(.103,z+.015)],blk(),e,48)
    pr=[(.0001,.118)]
    for i in range(1,8):r=.012*i;pr+=[(r-.0005,.118+.010*(1 if i%2 else .2)),(r,.112)]
    fc=lathe(pr+[(.098,.112)],M('spot_face','#fff3dc',0,.25),e,48);fc.name='spot_face'
    for a,w in((0,.21),(90,.17),(180,.21),(270,.17)):
        q=E_(e,(0,0,.138),(0,0,a));k=E_(q,(0,.115,0),(38,0,0));mesh([(-w/2,0,0),(w/2,0,0),(w*.36,.16,0),(-w*.36,.16,0)],[(0,1,2,3)],blk(),k,False);mesh([(-w/2,0,.003),(w/2,0,.003),(w*.36,.16,.003),(-w*.36,.16,.003)],[(0,1,2,3)],blk(),k,False);rod(k,(-w*.35,0,0),(w*.35,0,0),.005,ste(),8)
    y=[( .128,0,.0),(.128,-.10,0),(0,-.135,0),(-.128,-.10,0),(-.128,0,0)]
    for a,b in zip(y,y[1:]):rod(e,a,b,.008,ste(),10)
    knob(e,(.128,0,0),.02,.03,rub(),(0,90,0));knob(e,(-.128,0,0),.02,.03,rub(),(0,-90,0))
# ---- vertical LED tube
def tube_light(P):
    cstand(P,.34,.24);t=cyl(.021,.30,1.62,M('tube_face','#ffd9b0',0,.6),P,.004,28);t.name='tube_face';cyl(.024,.24,.33,blk(),P,.004,28);cyl(.024,1.60,1.68,blk(),P,.004,28)
# ---- camera on a tripod. 'rig' moves on the floor, 'head' pans and tilts. Lens looks to +Y
def legs(P,H=1.16):
    for a in(-90,30,150):
        q=math.radians(a);x,y=math.cos(q),math.sin(q);top=(x*.045,y*.045,H-.10);ft=(x*.47,y*.47,.02);T,F=Vector(top),Vector(ft);n=Vector((-y,x,0))
        for s in(-1,1):rod(P,T+n*.022*s,T.lerp(F,.52)+n*.022*s,.011,M('carbon','#232326',.1,.36))
        rod(P,T.lerp(F,.44),T.lerp(F,.80),.0125,M('carbon'));rod(P,T.lerp(F,.78),F,.009,alu())
        for k,w in((.50,.075),(.79,.045)):
            c=T.lerp(F,k);o=bx(P,w,.034,.04,c,blk(),.008,.004);o.rotation_euler=(F-T).to_track_quat('Z','X').to_euler();o.rotation_euler=((F-T).to_track_quat('Z','Y')).to_euler()
        cyl(.022,0,.02,rub(),P,.004,16).location=(ft[0],ft[1],0);bx(P,.05,.05,.05,top,blk(),.012,.006,(0,0,a))
        m=T.lerp(F,.62);rod(P,(0,0,H-.62),m,.006,blk(),10)
    cyl(.05,H-.10,H-.045,blk(),P,.006,36);rod(P,(0,0,H-.66),(0,0,H-.08),.013,alu());cyl(.02,H-.70,H-.60,blk(),P,.004,20)
def camera_rig(P,H=1.16):
    lg=E_(P);lg.name='legs';legs(lg,H)
    h=E_(P,(0,0,H-.045));h.name='head'
    cyl(.048,0,.045,blk(),h,.005,40);cyl(.040,.045,.062,ste(),h,.002,40);bx(h,.095,.10,.085,(0,0,.104),blk(),.018,.010);cyl(.044,-.064,.064,blk(),h,.005,40).rotation_euler=(0,math.pi/2,0);h.children[-1].location=(0,0,.112)
    knob(h,(.062,0,.112),.030,.022,rub(),(0,90,0));knob(h,(-.062,0,.112),.030,.022,rub(),(0,-90,0));bx(h,.062,.17,.016,(0,.01,.157),blk(),.006,.003)
    rod(h,(.055,-.03,.112),(.11,-.34,.03),.0075,blk());rod(h,(.096,-.26,.055),(.122,-.40,.012),.0135,rub())
    c=E_(h,(0,.02,.165));bx(c,.138,.062,.094,(0,0,.050),M('body','#1b1b1d',0,.62),.016,.008)       # body
    bx(c,.060,.056,.024,(0,0,.106),M('body'),.012,.007);bx(c,.034,.05,.09,(.066,.012,.049),rub(),.014,.010)
    cyl(.013,.097,.106,alu(),c,.002,28).location=(.050,.004,0);cyl(.010,.094,.106,blk(),c,.002,24).location=(-.045,0,0);bx(c,.05,.012,.02,(0,-.034,.108),rub(),.006,.004)
    L=E_(c,(0,.030,.050),(-90,0,0));g=pla()
    lathe(round_pr([(.0001,0),(.036,0),(.036,.02),(.039,.024),(.039,.052),(.0365,.055),(.0365,.066),(.041,.07),(.041,.108),(.038,.112),(.038,.118),(.0335,.118),(.030,.100),(.028,.094)],.0015),g,L,56)
    for z in range(8):lathe([(.0393,.027+z*.003),(.0402,.028+z*.003),(.0393,.029+z*.003)],rub(),L,48)
    for z in range(10):lathe([(.0412,.074+z*.0032),(.0421,.0752+z*.0032),(.0412,.0764+z*.0032)],rub(),L,48)
    lathe([(.0415,.1095),(.0418,.1105),(.0415,.1115)],M('ring_accent','#c98a4b',1,.3),L,48)
    lathe([(.0001,.106)]+[(.030*math.sin(t),.106-.012*(1-math.cos(t))) for t in [i*math.pi/2/8 for i in range(1,9)]],M('lens_glass','#0d0b1c',0,.03,coat=1),L,40)
    # on-camera monitor, turned to the viewer (behind the camera)
    rod(c,(0,-.01,.118),(0,-.03,.165),.006,ste());cyl(.012,-.012,.012,blk(),c,.002,18).location=(0,-.03,.170);mn=E_(c,(0,-.045,.262),(82,0,0));mn.name='monitor'
    bx(mn,.300,.178,.020,(0,0,0),blk(),.010,.005);s=mesh([(-.139,-.0785,.0108),(.139,-.0785,.0108),(.139,.0785,.0108),(-.139,.0785,.0108)],[(0,1,2,3)],M('feed','#111111',0,.4),mn,False,uv=lambda co:(.5+co.x/.278,.5+co.y/.157));s.name='feed'
    bx(c,.028,.09,.028,(.0,.055,.142),rub(),.012,.01);cyl(.010,-.055,.12,M('fur','#3a332e',0,1),c,.006,24).rotation_euler=(-math.pi/2,0,0);c.children[-1].location=(0,.02,.150)
# ---- slate
def slate(P):
    b=E_(P,(0,0,0),(0,0,0));b.name='board';w,h=.30,.235
    bx(b,w,.012,h,(0,0,h/2),M('slate_edge','#1b1a1a',0,.5),.004,.002)
    f=mesh([(-w/2+.004,-.0066,.004),(w/2-.004,-.0066,.004),(w/2-.004,-.0066,h-.004),(-w/2+.004,-.0066,h-.004)],[(0,1,2,3)],M('slate_face','#222222',0,.45),b,False,uv=lambda c:((c.x+w/2-.004)/(w-.008),(c.z-.004)/(h-.008)));f.name='slate_face'
    def stick(q,z):
        bx(q,w,.013,.034,(w/2,0,z+.017),M('slate_edge'),.003,.0015)
        for i in range(6):
            x=.004+i*.050;c=M('slate_white','#efe9dc',0,.5) if i%2==0 else None
            if c:mesh([(x,-.0072,z+.002),(x+.05,-.0072,z+.002),(x+.062,-.0072,z+.032),(x+.012,-.0072,z+.032)],[(0,1,2,3)],c,q,False)
    q=E_(b,(-w/2,0,h+.001));stick(q,0);t=E_(b,(-w/2,0,h+.036),(0,0,0));t.name='stick';stick(t,0);cyl(.007,-.010,.010,ste(),b,.001,16).rotation_euler=(math.pi/2,0,0);b.children[-1].location=(-w/2+.014,0,h+.030)
def applebox(P):
    m=wod();bx(P,.50,.30,.018,(0,0,.191),m,.004,.002);bx(P,.50,.30,.018,(0,0,.009),m,.004,.002);bx(P,.50,.016,.164,(0,-.142,.10),m,.003,.002);bx(P,.50,.016,.164,(0,.142,.10),m,.003,.002)
    for x in(-1,1):
        e=E_(P,(x*.242,0,.10),(0,90,0));prism(rrect(.164,.268,.003,2),-.008,.008,m,e,[rrect(.034,.11,.016,6)[::-1]],.0015)
def bars(P,w=2.9,H=2.62):
    for s in(-1,1):e=E_(P,(s*w/2,0,0));cstand(e,H,.40)
    o=cyl(.035,-w/2+.02,w/2-.02,M('core','#b99b78',0,.9),P,.004,28);o.rotation_euler=(0,math.pi/2,0);o.location=(0,0,H+.03)
def plinth(P):
    lathe(round_pr([(.0001,0),(.27,0),(.27,.42),(.0001,.42)],.006),M('stone','#e6ddcf',0,.72),P,96)
# ---- subjects, standing on z=0, about 0.3-0.4 tall
GL=lambda:M('glass','#ffffff',0,.02,trans=1,ior=1.45)
def s_dental(P):
    lathe(round_pr([(.0001,0),(.052,0),(.060,.17),(.0565,.17),(.049,.012),(.0001,.012)],.004),GL(),P,64);lathe([(.0001,.014),(.0485,.014),(.053,.085),(.0001,.085)],M('water','#dceaf0',0,.02,trans=1,ior=1.33),P,48)
    for x,r,c in((-.012,(6,-13,20),'#d08a4a'),(.014,(-5,15,-30),'#8fb0cd')):
        e=E_(P,(x,0,.016),r);n='brush_'+c[1:];m=M(n,c,0,.28,coat=.5);w=M('brush_white','#f4f1ea',0,.4)
        o=tube([(0,0,0),(0,.004,.07),(0,-.002,.14),(0,.001,.20),(0,0,.262)],.0052,m,e,radii=[.8,1.25,1,.62,.85]);o.data.bevel_resolution=3;o.data.resolution_u=8
        bx(e,.0125,.008,.036,(0,0,.272),m,.005,.003)
        for i in range(3):
            for j in range(7):bx(e,.0034,.011,.0036,(-.0038+i*.0038,-.0092,.258+j*.0046),w,.001,.0005)
def s_repair(P):
    r=M('box_red','#9c3b25',0,.36,coat=.6);d=blk();s=alu()
    bx(P,.42,.19,.13,(0,0,.066),r,.010,.005);bx(P,.40,.17,.035,(0,0,.147),d,.008,.004);e=E_(P,(0,.092,.138),(-102,0,0));bx(e,.42,.185,.045,(0,-.0925,.0),r,.010,.005)
    for x in(-.12,.12):bx(P,.038,.010,.044,(x,-.099,.112),s,.004,.002)
    bx(P,.15,.012,.012,(0,-.101,.060),s,.003,.002)
    def wr(p,rot,L=.25):
        q=E_(P,p,rot);m=M('chrome','#d6d7d8',1,.13);k=L/3.2
        o=[(-.17,-1.0),(.17,-1.0),(.19,.85)]+[(.56*math.cos(math.radians(a)),1.35+.54*math.sin(math.radians(a))) for a in range(-55,60,8)]+[(.24,1.86),(.22,1.36),(0,1.20),(-.22,1.36),(-.24,1.86)]+[(.56*math.cos(math.radians(a)),1.35+.54*math.sin(math.radians(a))) for a in range(121,236,8)]+[(-.19,.85)]
        a=prism([(x*k,y*k) for x,y in o],-.004,.004,m,q,bev=.0018);b=prism([(x*k,(y-1.25)*k) for x,y in ell(.46,.46,40)],-.005,.005,m,q,[[(.26*k*math.cos(i*math.pi/6),-1.25*k+.26*k*math.sin(i*math.pi/6)*1) for i in range(12)][::-1]],.0018)
    wr((-.08,-.02,.172),(8,0,72));wr((.07,.02,.176),(-4,6,58),.21);wr((.15,-.115,.105),(82,0,8),.24)
    for i,x in enumerate((-.16,-.135,-.11)):cyl(.0105,.165,.200+.006*i,M('chrome'),P,.001,20).location=(x,.045,0)
def s_restaurant(P):
    import lib as l
    e=E_(P,(0,0,0),(0,0,12),.105);pl=l.plate
    l.PORC=lambda c='#fbf7f2':M('porcelain','#f6f1e8',0,.2,coat=.5)
    def plate2(P,R=1.9,rim=None):
        lathe(round_pr([(.001,.0),(R*.55,0),(R*.62,.03),(R*.98,.17),(R,.20),(R*.97,.215),(R*.70,.10),(R*.62,.07),(.001,.065)],.04),M('porcelain','#f6f1e8',0,.2,coat=.5),P,96)
        z=lambda k:.10+(k-.70)/.27*.115+.004;lathe([(R*.93,z(.93)),(R*.945,z(.945))],M('rim','#4a1c18',0,.3),P,96)
    plate2(e)
    src=lib.khin
    for x,y,s,r in((-.42,.42,1.0,10),(.62,.12,.98,60),(-.18,-.68,1.02,33)):dumpl(e,x,y,s,r)
    f=E_(P,(-.165,-.10,.030),(-14,0,-62));m=M('chrome','#d6d7d8',1,.13);o=tube([(0,-.12,.002),(0,-.05,.006),(0,.03,.005),(0,.065,.003)],.0042,m,f,radii=[1.7,.9,.8,1.5])
    for x in(-.0105,-.0035,.0035,.0105):tube([(x*.7,.062,.003),(x,.085,0),(x,.125,.005)],.0019,m,f)
def dumpl(P,x,y,s,rot):
    e=E_(P,(x,y,.07),(0,0,rot),s);n=19;pr=[];K=40
    for i in range(K):
        t=i/(K-1)
        if t<.80:
            q=t/.80;r=.62*math.cos(q*math.pi/2*.86)**.72;z=.02+.44*math.sin(q*math.pi/2)**.95
            if q<.12:r*=.86+.14*math.sqrt(q/.12)
        else:q=(t-.8)/.2;r=.15+.04*math.sin(q*2.6) if q<.55 else .19*math.sqrt(max(0,1-((q-.55)/.45)**2));z=.46+.24*q
        pr.append((max(r,.001),z))
    def fn(r,a,z,t):
        am=.11*min(1,max(0,(t-.12)/.55))**1.2
        if t>.8:am=.09*(1-(t-.8)/.2)**1.5
        tw=1.8*max(0,t-.45)**1.5;sh=(1-abs(math.sin(n*a/2)))**1.3;wob=.03*math.sin(3*a+1)+.02*math.sin(5*a)
        return r*(1-am*1.1+am*2.2*sh+wob*(1-t)),a+tw,z+am*.32*sh
    lathe(pr,M('dough','#ead6b8',0,.42,coat=.2,sss=.3),e,n=190,fn=fn)
def s_bar(P):
    g=GL();lathe(round_pr([(.0001,0),(.050,0),(.050,.003),(.007,.008),(.0036,.016),(.0034,.115),(.009,.126),(.075,.205),(.0735,.206),(.006,.131),(.0001,.129)],.0015),g,P,72)
    lathe([(.0001,.132),(.007,.133),(.0605,.190),(.0001,.190)],M('drink','#c4611f',0,.03,trans=.75,ior=1.34),P,64)
    e=E_(P,(.006,-.010,.186),(0,40,0));rod(e,(0,0,-.055),(0,0,.075),.0011,ste(),8)
    for z in(.004,.027):lathe([(.0105*math.sin(t)+1e-5,-.0125*math.cos(t)) for t in [i*math.pi/14 for i in range(15)]],M('olive','#6f7a2c',0,.28,coat=.5),e,28).location=(0,0,z)
def s_cafe(P):
    e=E_(P,(0,0,0),(0,0,-32),.072);s=M('porcelain','#f6f1e8',0,.2,coat=.5)
    lathe(round_pr([(.001,0),(.8,0),(.9,.03),(1.5,.17),(1.52,.195),(1.48,.205),(.86,.09),(.62,.075),(.001,.075)],.03),s,e,96)
    def cr(p,n=7):
        o=[]
        for i in range(len(p)-1):
            a,b,c,d=p[max(0,i-1)],p[i],p[i+1],p[min(len(p)-1,i+2)]
            for k in range(n):
                t=k/n;o.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
        return o+[p[-1]]
    lathe([(.001,.08),(.44,.08),(.46,.10),(.45,.135)]+cr([(.47,.16),(.70,.27),(.86,.48),(.945,.76),(.985,1.0)])+[(.982,1.012),(.965,1.016),(.95,1.008)]+cr([(.945,1.0),(.905,.76),(.82,.50),(.66,.31),(.42,.22)])+[(.001,.21)],s,e,112)
    c=lathe([(.001,.80),(.45,.80),(.872,.80),(.885,.815)],M('coffee','#7a4a28',0,.35,coat=.3),e,72);c.name='coffee_top';d=c.data;u=d.uv_layers.new()
    for l in d.loops:co=d.vertices[l.vertex_index].co;u.data[l.index].uv=(.5+co.x/1.8,.5+co.y/1.8)
    tube([(.90,0,.80),(1.16,0,.86),(1.34,0,.68),(1.20,0,.46),(.82,0,.42)],.070,s,e)
    m=M('chrome','#d6d7d8',1,.13);q=E_(e,(-.2,-1.12,.20),(0,-3,8));o=lathe([(.001+.21*math.sin(t),-.05*math.cos(t)) for t in [i*math.pi/2/8 for i in range(9)]]+[(.19,.01),(.17,-.02),(.10,-.033),(.001,-.035)],m,q,32);o.scale=(1.55,1,1);o.location=(-.75,0,.03);tube([(-.46,0,.03),(-.2,0,.09),(.4,0,.08),(.95,0,.05)],.035,m,q,radii=[1,.8,.95,1.9])
def s_cottage(P):   # storm lantern
    b=M('lantern','#2c3a33',.35,.42);lathe(round_pr([(.0001,0),(.068,0),(.072,.012),(.070,.050),(.052,.060),(.030,.066),(.026,.082),(.040,.088),(.040,.096),(.0001,.096)],.004),b,P,56)
    lathe([(.034,.096),(.045,.125),(.047,.150),(.040,.180),(.030,.205),(.0285,.205),(.0385,.180),(.0455,.150),(.0435,.125),(.0325,.096)],GL(),P,56)
    lathe(round_pr([(.0001,.203),(.036,.203),(.038,.215),(.026,.225),(.030,.232),(.048,.240),(.044,.252),(.022,.262),(.016,.275),(.0001,.277)],.003),b,P,56)
    for s in(-1,1):tube([(s*.060,0,.055),(s*.074,0,.09),(s*.074,0,.17),(s*.060,0,.225),(s*.028,0,.238)],.0048,b,P)
    tube([(-.070,0,.20),(-.062,0,.28),(-.030,0,.325),(0,0,.335),(.030,0,.325),(.062,0,.28),(.070,0,.20)],.0016,ste(),P)
    f=lathe([(.0001,.100),(.006,.108),(.0085,.118),(.006,.134),(.002,.150),(.0001,.156)],M('flame','#ffb55e',0,.6),P,20);f.name='flame';rod(P,(0,0,.094),(0,0,.106),.0035,ste(),10)
def s_beauty(P):
    e=E_(P,(-.03,0,0),(0,0,20),.115);g=M('gold','#d8b27a',1,.2);k=M('case','#241614',0,.14,coat=1)
    lathe(round_pr([(.001,0),(.33,0),(.33,.95),(.001,.95)],.025),k,e,64);lathe(round_pr([(.325,.90),(.338,.90),(.338,1.0),(.25,1.0)],.012),g,e,64);lathe(round_pr([(.27,.95),(.27,1.42),(.225,1.42),(.21,1.36)],.015),g,e,64)
    b=bullet(e,'#8f2a22',1.2,.80);b.data.materials.clear();b.data.materials.append(M('bullet','#93291f',0,.34,coat=.3))
    q=E_(P,(.075,-.045,.0385),(0,0,28),.115);c=E_(q,(0,0,0),(90,0,0));lathe(round_pr([(.001,0),(.335,0),(.335,1.15),(.30,1.15),(.30,1.0)],.03),k,c,56);lathe(round_pr([(.330,1.05),(.342,1.05),(.342,1.13),(.330,1.13)],.008),g,c,56)
SUB=dict(dental=(s_dental,1.35),repair=(s_repair,.95),restaurant=(s_restaurant,1.15),bar=(s_bar,1.75),cafe=(s_cafe,1.75),cottage=(s_cottage,1.2),beauty=(s_beauty,1.45))
