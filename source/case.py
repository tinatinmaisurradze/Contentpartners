import os,sys;ROOT=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,ROOT)
from gear import *
from mathutils import Vector
import bmesh
HERE=ROOT
OUT=HERE+'/out';os.makedirs(OUT,exist_ok=True)
W,D,HB,HL=.92,.66,.150,.095
IW,ID=.85,.59
FT=.135  # foam top
R=math.radians
shell=lambda:M('shell','#4A1029',0,.34,coat=.25,bump=.10,bscale=420)
lin=lambda:M('lining','#A9C4E0',0,.95,bump=.25,bscale=300)
foam=lambda:M('foam','#E6DDCB',0,1,bump=.35,bscale=520)
lea=lambda:M('leather','#2E0A1B',0,.5,bump=.25,bscale=160)
def layer(o,n):
    o.name='L%d_root'%n
# cutouts (outline points) -------------------------------------------------
def rr(cx,cy,w,h,r):return rrect(w,h,r,8,cx,cy)
def cc(cx,cy,r):return ell(r,r,56,cx,cy)
P_={'tube':(0,.238),'tripod':(-.01,.148),'panel':(-.322,-.095),'camera':(-.095,-.095),'phone':(.086,-.095),'mic':(.178,-.095),'lens':(.272,-.020),'kit':(.368,-.022),'bat':(.266,-.165),'cards':(.368,-.165)}
HOLES=[rr(0,.238,.80,.056,.027),rr(-.01,.148,.79,.092,.04),rr(-.322,-.095,.194,.194,.012),rr(-.095,-.095,.232,.206,.035),rr(.086,-.095,.096,.194,.013),rr(.178,-.095,.062,.286,.03),cc(.272,-.020,.050),rr(.368,-.022,.090,.080,.012),rr(.266,-.165,.100,.082,.008),rr(.368,-.165,.084,.082,.008)]
def base(P):
    m=shell()
    prism(rrect(W,D,.118,18),0,.03,m,P,bev=.014)
    prism(rrect(W,D,.118,18),.016,HB-.004,m,P,holes=[rrect(W-.05,D-.05,.05,18)],bev=.003)
    for z in(.045,.075,.105):prism(rrect(W+.010,D+.010,.123,18),z-.006,z+.006,m,P,holes=[rrect(W-.03,D-.03,.075,18)],bev=.005)
    prism(rrect(W+.006,D+.006,.121,18),HB-.012,HB,alu(),P,holes=[rrect(IW+.012,ID+.012,.045,14)],bev=.002)
    prism(rrect(IW+.02,ID+.02,.05,14),.02,.045,foam(),P,bev=.004)
    prism(rrect(IW+.02,ID+.02,.05,14),.040,FT,foam(),P,holes=HOLES,bev=.0035)
    # handle and latches
    y=-D/2-.004
    tube([(-.085,y,.085),(-.08,y-.030,.085),(-.04,y-.040,.085),(.04,y-.040,.085),(.08,y-.030,.085),(.085,y,.085)],.0105,lea(),P)
    for s in(-1,1):
        bx(P,.026,.016,.040,(s*.090,y-.002,.085),alu(),.004,.002)
        bx(P,.060,.008,.050,(s*.27,y-.002,HB-.030),alu(),.006,.002);bx(P,.040,.008,.026,(s*.27,y-.008,HB-.034),ste(),.004,.002)
def lid(P):   # local: hinge at origin, body toward -y, closed = resting on the base
    m=shell();e=E_(P,(0,-D/2,0))
    prism(rrect(W,D,.118,18),HL-.03,HL,m,e,bev=.014)
    prism(rrect(W,D,.118,18),.004,HL-.016,m,e,holes=[rrect(W-.05,D-.05,.05,18)],bev=.003)
    for z in(.035,.063):prism(rrect(W+.010,D+.010,.123,18),z-.006,z+.006,m,e,holes=[rrect(W-.03,D-.03,.075,18)],bev=.005)
    for i in range(21):bx(e,.017,D-.135,.010,((i-10)*.0345,0,HL+.0005),m,.008,.0042)
    prism(rrect(W+.006,D+.006,.121,18),0,.012,alu(),e,holes=[rrect(IW+.012,ID+.012,.045,14)],bev=.002)
    prism(rrect(IW+.02,ID+.02,.05,14),.040,HL-.02,lin(),e,bev=.006)
    # quilted seams and a leather tag
    for s in(-1,1):
        bx(e,.018,ID-.02,.004,(s*.215,0,.0375),lea(),.002,.0012)
        bx(e,.030,.022,.006,(s*.215,-.0,.034),alu(),.004,.0015)
    for s in(-1,1):
        bx(e,.055,.010,.040,(s*.27,-D/2-.004,.020),alu(),.006,.002)
    # luggage tag on the outside
    bx(e,.17,.085,.006,(.265,-.18,HL+.008),lea(),.012,.002)
    bx(e,.140,.057,.004,(.265,-.18,HL+.0115),M('tag','#F1E8D4',0,.8),.004,.001)
    t=text('Content',.021,M('ink','#3A0D22',0,.7),e,.0004);t.location=(.265,-.170,HL+.0138);t.data.font=F;t=text('Partners',.021,M('ink'),e,.0004);t.location=(.265,-.192,HL+.0138);t.data.font=F
# gear ----------------------------------------------------------------------
def camera_l(P):
    e=E_(P,(*P_['camera'],-.026),(0,0,0),1.34);b=M('cambody','#1b1b1d',.1,.55,bump=.12,bscale=600);g=M('camgrip','#101011',0,.85,bump=.6,bscale=500);s=M('camtop','#2a2a2d',.7,.36)
    bx(e,.150,.088,.052,(0,-.006,.088),b,.016,.006);bx(e,.150,.020,.046,(0,.043,.087),s,.008,.004);bx(e,.056,.034,.050,(.004,.052,.089),s,.010,.005)
    bx(e,.036,.092,.070,(-.060,-.004,.094),g,.014,.010);bx(e,.090,.060,.004,(.022,-.010,.114),g,.012,.0015)
    q=E_(e,(-.062,.052,.100),(-90,0,0));cyl(.0085,0,.010,alu(),q,.002,28);q=E_(e,(.048,.052,.090),(-90,0,0));cyl(.013,0,.010,s,q,.002,36);q=E_(e,(-.034,.050,.082),(-90,0,0));cyl(.010,0,.009,s,q,.002,36)
    l=E_(e,(.018,-.010,.112));k=M('lensbar','#141415',.25,.42);r=M('ribs','#0e0e0f',0,.75)
    cyl(.0385,0,.010,alu(),l,.0015,96);cyl(.0375,.009,.040,k,l,.002,96)
    lathe([(.0378,.014)]+[(.0378+(.0012 if (i//2)%2 else 0),.014+i*.0011) for i in range(16)]+[(.0378,.033)],r,l,96,lambda R_,a,z,t:(R_+(.0008 if math.sin(a*48)>0 else 0),a,z))
    cyl(.0381,.0405,.0425,M('ring','#8DB6E3',.3,.4),l,.0004,96)
    lathe([(.0375,.040),(.0400,.050),(.0405,.074),(.0385,.0765),(.0365,.0760),(.0345,.068),(.0310,.060),(.0290,.056),(.0001,.056)],k,l,120)
    gl=M('lensglass','#0a0f18',.0,.02,coat=1);lathe([(.0315,.0600),(.028,.0635),(.020,.0668),(.010,.0683),(.0001,.0688)],gl,l,96)
    gl2=M('coating','#3a2a6a',.6,.05,coat=1);lathe([(.017,.0672),(.012,.0686),(.0001,.0697)],gl2,l,64)
    bx(e,.013,.007,.004,(.060,.030,.1145),M('dot','#8DB6E3',0,.4),.002,.001)
def tripod_l(P):
    e=E_(P,(*P_['tripod'],.088));c=M('carbon','#17181a',.2,.38,coat=.4)
    for i,(y,z) in enumerate(((-.024,-.006),(.024,-.006),(0,.030))):
        rod(e,(-.345,y,z),(.18,y,z),.0105,c,24);rod(e,(-.12,y,z),(.20,y,z),.0135,c,24);rod(e,(.02,y,z),(.215,y,z),.0165,M('grip','#121213',0,.9,bump=.6,bscale=300),24)
        for x in(-.125,.012):
            q=E_(e,(x-.018,y,z),(0,90,0));cyl(.0178,0,.034,blk(),q,.003,28)
            bx(e,.030,.010,.009,(x,y+(.013 if y>=0 else -.013),z+.013),alu(),.003,.001)
        q=E_(e,(-.375,y,z),(0,90,0));cyl(.0135,0,.034,rub(),q,.006,24)
    q=E_(e,(.205,0,.006),(0,90,0));cyl(.036,0,.030,blk(),q,.005,48);cyl(.018,.028,.055,alu(),q,.003,36)
    lathe([(.0001,.050),(.014,.052),(.0225,.062),(.024,.074),(.020,.086),(.0001,.094)],alu(),q,48)
    cyl(.026,.080,.108,blk(),q,.004,48);bx(q,.054,.070,.013,(0,0,.116),blk(),.006,.002);bx(q,.040,.052,.007,(0,0,.126),alu(),.004,.0015)
    knob(q,(-.026,0,.094),.013,.026,rub(),(0,-90,0));cyl(.0265,.0835,.0855,M('ring','#8DB6E3',.3,.4),q,.0004,64)
def lights_l(P):
    e=E_(P,(*P_['tube'],.112));q=E_(e,(-.37,0,0),(0,90,0));lathe([(.0185,.03),(.0185,.71)],M('tubeglow','#FFD9A8',0,.5,emit=4.2),q,48);cyl(.0215,0,.045,blk(),q,.003,48);cyl(.0215,.695,.74,blk(),q,.003,48);bx(e,.020,.004,.010,(-.352,0,.0205),M('ring'),.001,.001)
    e=E_(P,(*P_['panel'],.012),(0,0,0),.88);bx(e,.200,.200,.050,(0,0,.105),blk(),.014,.005);prism(rrect(.196,.196,.012),.128,.146,blk(),e,holes=[rrect(.168,.168,.006)],bev=.002)
    bx(e,.170,.170,.004,(0,0,.134),M('panelglow','#FFE7C6',0,.6,emit=3.4),.005,.001)
    for i in range(1,8):
        x=-.084+i*.021;bx(e,.0012,.168,.006,(x,0,.139),blk(),.0005,.0003);bx(e,.168,.0012,.006,(0,x,.139),blk(),.0005,.0003)
    for sx in(-1,1):knob(e,(sx*.098,.0,.118),.012,.008,rub(),(0,sx*90,0))
def mic_l(P):
    e=E_(P,(*P_['mic'],.112));q=E_(e,(0,-.125,0),(-90,0,0));f=M('windfoam','#232225',0,1,bump=1,bscale=260)
    lathe([(.0001,0),(.010,.001),(.018,.006),(.0225,.016),(.0235,.030),(.0235,.120),(.0215,.134),(.016,.140),(.012,.141)],f,q,96,lambda r,a,z,t:(r+.0007*math.sin(a*31+z*900)*math.sin(z*1400+a*17),a,z))
    cyl(.0112,.135,.232,M('micbody','#2b2b2e',.8,.32),q,.002,48);cyl(.0118,.150,.153,M('ring'),q,.0004,48);cyl(.0102,.230,.250,ste(),q,.002,40);bx(e,.006,.016,.003,(0,.070,.0112),alu(),.002,.001)
    e=E_(P,(*P_['kit'],.0));bx(e,.080,.070,.046,(0,0,.112),M('kitcase','#1d1d20',.1,.45),.014,.006)
    for s in(-1,1):
        bx(e,.029,.046,.010,(s*.0185,-.002,.137),M('kitmod','#303036',.2,.35),.006,.003);cyl(.0062,.141,.1445,M('mesh','#0d0d0e',.6,.6),e,.001,28).location=(s*.0185,.010,0);bx(e,.004,.004,.002,(s*.0185,-.016,.1425),M('led','#7CFFB0',0,.4,emit=5),.0015,.0005)
def phone_l(P):
    e=E_(P,(*P_['phone'],.128),(0,0,0),1.09);w,h=.078,.163
    bx(e,w,h,.0085,(0,0,0),M('phoneframe','#8d8a86',1,.25),.013,.0025);bx(e,w-.004,h-.004,.002,(0,0,.0040),M('phoneblack','#050506',0,.06,coat=1),.012,.0006)
    s=mesh([(-w/2+.0045,-h/2+.0045,.0053),(w/2-.0045,-h/2+.0045,.0053),(w/2-.0045,h/2-.0045,.0053),(-w/2+.0045,h/2-.0045,.0053)],[(0,1,2,3)],scr(),e,False,uv=lambda c:((c.x+w/2-.0045)/(w-.009),(c.y+h/2-.0045)/(h-.009)))
    bx(e,.020,.0055,.0006,(0,h/2-.011,.0056),M('phoneblack'),.0027,.0002)
def scr():
    if 'screen' in MM:
        try:MM['screen'].name;return MM['screen']
        except ReferenceError:pass
    m=M('screen','#000000',0,.08,coat=1);n=m.node_tree;t=n.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(HERE+'/tex/screen.png',check_existing=True);p=n.nodes['Principled BSDF'];n.links.new(t.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=1.0;return m
def acc_l(P):
    l=E_(P,(*P_['lens'],.055));k=M('lensbar','#141415',.25,.42)
    cyl(.0405,0,.050,k,l,.003,96);lathe([(.0415,.050)]+[(.0415+(.0012 if (i//2)%2 else 0),.052+i*.0012) for i in range(18)]+[(.0415,.075)],M('ribs'),l,96,lambda R_,a,z,t:(R_+(.0008 if math.sin(a*48)>0 else 0),a,z));cyl(.0412,.078,.0800,M('ring'),l,.0004,96)
    lathe([(.0405,.075),(.0430,.088),(.0430,.102),(.0410,.104),(.0385,.1030),(.0365,.095),(.0325,.088),(.0001,.086)],k,l,120);lathe([(.0330,.0885),(.026,.0935),(.015,.0965),(.0001,.0975)],M('lensglass'),l,96);lathe([(.018,.0957),(.010,.0973),(.0001,.0985)],M('coating2','#1f5a58',.6,.05,coat=1),l,64)
    e=E_(P,(*P_['bat'],0))
    for s in(-1,1):
        bx(e,.040,.066,.030,(s*.0225,0,.124),M('battery','#26262a',0,.5),.004,.002);bx(e,.036,.024,.001,(s*.0225,.012,.1392),M('ring'),.002,.0003)
        for i in range(3):bx(e,.005,.010,.001,(s*.0225+(i-1)*.009,-.024,.1392),GOLDM(),.001,.0003)
    e=E_(P,(*P_['cards'],0));bx(e,.074,.072,.020,(0,0,.118),M('cardcase','#9FBEDF',0,.45),.008,.003)
    for i in range(2):
        for j in range(2):bx(e,.026,.028,.003,((i-.5)*.033,(j-.5)*.033,.1290),M('card','#1a1a1c',0,.4),.002,.0008);bx(e,.020,.012,.0006,((i-.5)*.033,(j-.5)*.033+.004,.1308),M('cardlab',['#C6D5E2','#F1E8D4'][0],0,.6),.001,.0002)
GOLDM=lambda:M('goldc','#e8b765',1,.25)
def slate_l(P):  # lives in the lid
    e=E_(P,(0,-D/2,.026));q=E_(e,(0,.135,0),(90,0,0),1.22);slate(q)
    im=bpy.data.images.load(HERE+'/tex/slate.png',check_existing=True);nt=MM['slate_face'].node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=im;nt.links.new(t.outputs[0],[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0].inputs['Base Color'])
    for o in q.children_recursive:
        if o.type=='MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.split('.')[0] in('slate_face','slate_white'):o.location.y-=.003
    for o in q.children_recursive:
        if o.name.startswith('stick'):o.rotation_euler=(0,R(-9),0)
PR=(.262,.3275)
def prints_l(P):  # their two photos, tucked under the lid straps
    e=E_(P,(0,-D/2,.0385));w,h=PR
    for i,(n,x,y,a,z) in enumerate((('ani',-.122,.008,4,0),('megi',.122,-.010,-4,-.0014))):
        q=E_(e,(x,y,z),(0,0,a));q.name='print_'+n
        bx(q,w,h,.0010,(0,0,0),M('photopaper','#FFFDF7',0,.45),.002,.0002)
        m=M('photo_'+n,'#ffffff',0,.32,coat=.15);nt=m.node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(HERE+f'/tex/{n}-print.png',check_existing=True);nt.links.new(t.outputs[0],[k for k in nt.nodes if k.type=='BSDF_PRINCIPLED'][0].inputs['Base Color'])
        b=.0075;X,Y=w/2-b,h/2-b
        # seen from below the lid, so left and right stay as they are and up points to the front edge
        mesh([(-X,Y,-.0009),(X,Y,-.0009),(X,-Y,-.0009),(-X,-Y,-.0009)],[(3,2,1,0)],m,q,False,uv=lambda c:((c.x+X)/(2*X),(-c.y+Y)/(2*Y)))
ITEMS=[camera_l,tripod_l,lights_l,mic_l,phone_l,acc_l,prints_l]
def build(w,h,s):
    global F,LID,BASE,IT
    reset(w,h,s,True);MM.clear();sc=bpy.context.scene;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.25;world('#fff3e2',.42)
    F=bpy.data.fonts.load(FONT)
    BASE=empty();base(BASE);LID=empty((0,D/2+.004,HB+.002));lid(LID);IT=[]
    for i,f in enumerate(ITEMS):
        g=empty();
        if f is prints_l:g.parent=LID
        f(g);IT.append(g)
    fl=plane(9,mat('#C6D5E2',0,.9));fl.is_shadow_catcher=True;fl.name='floor'
    area((-1.5,-.7,2.1),(0,0,.1),1.1,52,'#fff0dd');area((1.6,.9,1.2),(0,0,.15),.5,17,'#ffd2a6');area((.2,-2.2,1.5),(0,0,.1),.9,9,'#dfe9ff')
    el=R(47);d=2.98;tg=(0,.205,.24);cam((0,tg[1]-d*math.cos(el),tg[2]+d*math.sin(el)),tg,62)
    sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.image_settings.color_depth='8'
def fam(o):return [o]+list(o.children_recursive)
def vis(objs,on):
    for r in objs:
        for o in fam(r):o.hide_render=not on
def ang(a):LID.rotation_euler=(R(-a),0,0)
def bord(b):  # left, top, right, bottom of the part that changes
    r=bpy.context.scene.render;r.use_border=bool(b);r.use_crop_to_border=False
    if b:r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=b[0],b[2],1-b[3],1-b[1]
def shot(n):
    bpy.context.scene.render.filepath=f'{OUT}/{n}.png';bpy.ops.render.render(write_still=True);print('DONE',n,flush=True)
FONT=HERE+'/tex/mona.ttf'
OPEN=104
FS=dict(dental=1.15,repair=.75,restaurant=1.0,bar=1.05,cafe=1.05,cottage=1.0,beauty=1.1)
if __name__=='__main__':
    a=sys.argv[1:];lo='-lo' in a;a=[x for x in a if x!='-lo'];S=(500,400,20) if lo else (1500,1200,52)
    build(*S);bpy.context.scene.cycles.adaptive_threshold=.06;fl=bpy.data.objects['floor']
    for x in a:
        k,n=x.split(':');rng=[int(v) for v in n.split(',')] if n else []
        if k=='stage':
            for i in rng:ang(OPEN);vis([BASE,LID],True);vis(IT,False);vis(IT[:i],True);fl.hide_render=False;bord((.2,.46,.8,.86) if 0<i<7 else None);shot(f's{i}');bord(None)
        if k=='lid':
            ang(OPEN);vis([BASE,LID],True);vis(IT,False);vis([IT[6]],True);fl.hide_render=False;bpy.context.view_layer.update()
            from bpy_extras.object_utils import world_to_camera_view as wc
            import json;R_={}
            for o in IT[6].children_recursive:
                if o.name.startswith('print_'):
                    w,h=PR;R_[o.name[6:]]=[(lambda v:(round(v.x,4),round(1-v.y,4)))(wc(bpy.context.scene,bpy.context.scene.camera,o.matrix_world@Vector(p))) for p in((-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0))]
            print('QUAD',json.dumps(R_),flush=True);shot('s0p')
        if k=='item':
            for i in rng:
                ang(OPEN);vis([BASE],False);vis(IT,False);fl.hide_render=True
                for o in fam(LID):o.hide_render=True
                vis([IT[i-1]],True);shot(f'i{i}')
        if k=='close':
            if not lo:bpy.context.scene.render.resolution_percentage=74;bpy.context.scene.cycles.samples=32
            vis(IT,True);vis([BASE,LID],True);fl.hide_render=False
            for i in rng:t=i/26;ang(OPEN*(1-t));shot(f'c{i}h')
            bpy.context.scene.render.resolution_percentage=100;bpy.context.scene.cycles.samples=S[2]
        if k=='play':
            N=72;f=lambda t:t*t*t*(t*(6*t-15)+10);sc=bpy.context.scene
            if not lo:sc.render.resolution_percentage=64;sc.cycles.samples=26
            vis(IT,True);vis([BASE,LID],True);fl.hide_render=False
            for i in range(-1,N+2):ang(OPEN*(1-f(min(1,max(0,i/N)))));LID.keyframe_insert('rotation_euler',frame=i+10)
            sc.render.use_motion_blur=True;sc.render.motion_blur_shutter=.7
            for i in rng:sc.frame_set(i+10);shot(f'm{i:02}')
            LID.animation_data_clear();sc.render.use_motion_blur=False;sc.render.resolution_percentage=100;sc.cycles.samples=S[2]
        if k=='mid':
            bpy.context.scene.render.resolution_percentage=74;bpy.context.scene.cycles.samples=32
            vis(IT,True);vis([BASE,LID],True);fl.hide_render=False
            for i in rng:t=(i+.5)/26;ang(OPEN*(1-t));shot(f'd{i}h')
        if k=='field':
            ang(0);vis([BASE,LID],True);vis(IT,False);fl.hide_render=False
            KS=['dental','repair','restaurant','bar','cafe','cottage','beauty','none']
            for i in rng:
                f=KS[i]
                if f=='none':shot('f-none');continue
                pre=set(bpy.data.objects);g=empty((-.06 if f=='restaurant' else -.10,-D/2+.33,HB+HL+.010));SUB[f][0](g);g.scale=(SUB[f][1]*FS[f],)*3;g.rotation_euler=(0,0,R(-14))
                for o in g.children_recursive:
                    if o.type=='MESH' and o.data.materials and o.data.materials[0] and any(q in o.data.materials[0].name for q in('glass','water')):o.visible_shadow=False
                # two pictures: "o-" is the object alone, lit where it stands but with the case invisible, also through glass; "h-" is the case with only the shadow of the object
                case=[o for r in(BASE,LID) for o in fam(r)]
                def see(objs,camera,through):
                    for o in objs:o.visible_camera=camera;o.visible_transmission=through
                cy=bpy.context.scene.cycles;own=fam(g)
                see(own,False,True);bord((.18,.10,.82,.86));shot('h-'+f);see(own,True,True)
                L0=[]
                if f in('bar','dental'):
                    for x,y in((-.42,-.30),(.30,-.34)):L0.append(area((x,y,HB+HL+.22),(-.10,.0,HB+HL+.16),.05,1.5 if f=='bar' else .9,'#fff4e4',.5))
                see(case,False,False);fl.hide_render=True;cy.film_transparent_glass=True;cy.film_transparent_roughness=.3;b0=cy.transmission_bounces,cy.max_bounces,cy.samples,cy.use_adaptive_sampling;cy.samples=24 if lo else 420;cy.use_adaptive_sampling=False;cy.transmission_bounces=16;cy.max_bounces=18
                shot('o-'+f);bord(None);see(case,True,True);fl.hide_render=False;cy.film_transparent_glass=False;cy.transmission_bounces,cy.max_bounces,cy.samples,cy.use_adaptive_sampling=b0
                for l in L0:bpy.data.objects.remove(l)
                for o in set(bpy.data.objects)-pre:bpy.data.objects.remove(o)
