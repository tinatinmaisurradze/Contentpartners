"""The film lamp of the last section, on and off, on a transparent background. Usage: lamp.py [-lo]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from gear import *
from mathutils import Vector
R=math.radians;HERE=os.path.dirname(os.path.abspath(__file__));lo='-lo' in sys.argv
def lens():
    m=M('lens_glow','#ffb868',0,.18);n=m.node_tree;L=n.links;b=[k for k in n.nodes if k.type=='BSDF_PRINCIPLED'][0]
    tc=n.nodes.new('ShaderNodeTexCoord');ln=n.nodes.new('ShaderNodeVectorMath');ln.operation='LENGTH';L.new(tc.outputs['Object'],ln.inputs[0])
    # distance from the middle of the glass, without the depth
    sp=n.nodes.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Object'],sp.inputs[0]);cb=n.nodes.new('ShaderNodeCombineXYZ');L.new(sp.outputs[0],cb.inputs[0]);L.new(sp.outputs[1],cb.inputs[1]);L.new(cb.outputs[0],ln.inputs[0])
    r=n.nodes.new('ShaderNodeValToRGB');mp=n.nodes.new('ShaderNodeMapRange');mp.inputs[2].default_value=.105;L.new(ln.outputs['Value'],mp.inputs[0]);L.new(mp.outputs[0],r.inputs[0])
    e=r.color_ramp.elements;e[0].position=0;e[0].color=(1,.86,.62,1);e[1].position=1;e[1].color=(.42,.085,.012,1);k=e.new(.30);k.color=(1,.62,.26,1);k=e.new(.68);k.color=(.86,.30,.07,1)
    # the rings of the glass, light and dark
    a=n.nodes.new('ShaderNodeMath');a.operation='MULTIPLY';a.inputs[1].default_value=760;L.new(ln.outputs['Value'],a.inputs[0]);q=n.nodes.new('ShaderNodeMath');q.operation='SINE';L.new(a.outputs[0],q.inputs[0])
    z=n.nodes.new('ShaderNodeMapRange');z.inputs[1].default_value=-1;z.inputs[3].default_value=.42;L.new(q.outputs[0],z.inputs[0]);x=n.nodes.new('ShaderNodeVectorMath');x.operation='SCALE';L.new(r.outputs[0],x.inputs[0]);L.new(z.outputs[0],x.inputs['Scale'])
    L.new(x.outputs[0],b.inputs['Emission Color']);return m,b
def build(on):
    reset(*((560,800,40) if lo else (1120,1600,150)),True);MM.clear();sc=bpy.context.scene;world('#5b2a44',.10)
    P=empty();H=1.95;body=M('lampbody','#17131a',.55,.36,coat=.3);door=M('door','#141116',.5,.42)
    cyl(.0125,0,H-.15,ste(),P,.002,40);cyl(.020,1.18,1.26,blk(),P,.004,40);knob(P,(.02,0,1.22),.016,.03,rub(),(0,90,0));cyl(.017,H-.19,H-.118,blk(),P,.004,40)
    hd=empty((0,0,H));hd.parent=P;e=E_(hd,(0,0,.06),(90,0,180))
    lathe(round_pr([(.0001,-.225),(.070,-.225),(.104,-.180),(.112,.085),(.128,.092),(.128,.136),(.110,.136)],.012),body,e,128)
    for z in(-.150,-.118,-.086,-.054,-.022,.010):lathe(round_pr([(.106,z),(.122,z+.003),(.122,z+.011),(.106,z+.014)],.0015),body,e,128)
    for a in range(0,360,30):bx(e,.012,.007,.030,(.089*math.cos(R(a)),.089*math.sin(R(a)),-.200),blk(),.003,.002)
    # fresnel glass: fine steps, as on a real one
    pr=[(.0001,.119)]
    for i in range(1,22):q=.0050*i;pr+=[(q-.0006,.119-.0004*i+.0052),(q,.114-.0004*i)]
    g,b=lens();fc=lathe(pr+[(.110,.108)],g,e,160);b.inputs['Emission Strength'].default_value=2.5 if on else 0
    b.inputs['Base Color'].default_value=srgb('#d9c3a6' if not on else '#ffb868')
    lathe(round_pr([(.1105,.110),(.1185,.110),(.1185,.146),(.1105,.146)],.002),ste(),e,128)
    for a,w,t in((0,.215,34),(90,.175,30),(180,.215,34),(270,.175,30)):
        q=E_(e,(0,0,.140),(0,0,a));k=E_(q,(0,.126,0),(t,0,0))
        # thin folded metal with a rolled edge
        for z in(0,.0022):mesh([(-w/2,0,z),(w/2,0,z),(w*.40,.170,z),(-w*.40,.170,z)],[(0,1,2,3)],door,k,False)
        rod(k,(-w*.40,.170,.001),(w*.40,.170,.001),.0024,ste(),12);rod(k,(-w/2,0,.001),(-w*.40,.170,.001),.0016,ste(),10);rod(k,(w/2,0,.001),(w*.40,.170,.001),.0016,ste(),10);rod(k,(-w*.38,0,0),(w*.38,0,0),.0055,ste(),16)
    y=[(.140,0,.0),(.140,-.12,0),(.10,-.158,0),(0,-.168,0),(-.10,-.158,0),(-.140,-.12,0),(-.140,0,0)];tube([Vector(v) for v in y],.0085,ste(),e)
    knob(e,(.140,0,0),.024,.034,rub(),(0,90,0));knob(e,(-.140,0,0),.024,.034,rub(),(0,-90,0))
    hd.rotation_euler=(R(-17),0,R(122));bpy.context.view_layer.update();w=hd.matrix_world.translation;d=hd.matrix_world.to_quaternion()@Vector((0,1,0))
    area((1.25,.30,2.85),tuple(w),.5,105,'#8fbdf2',1.1);area((.9,-1.4,1.5),tuple(w),.8,30,'#a03a66',.9);area((-1.3,-1.5,2.8),tuple(w),.8,16 if on else 16,'#ffd2a0' if on else '#9db7dc',.8)
    if on:
        # the glow that falls back onto the doors
        l=bpy.data.lights.new('g','POINT');l.energy=5.5;l.color=srgb('#ffa550')[:3];l.shadow_soft_size=.07;o=bpy.data.objects.new('g',l);bpy.context.collection.objects.link(o);o.location=w+d*.26+Vector((0,0,.06))
    cam((-.10,-2.5,1.70),(-.10,0,1.66),66);sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.25;sc.render.image_settings.color_mode='RGBA'
    from bpy_extras.object_utils import world_to_camera_view as wc
    bpy.context.view_layer.update();f=lambda v:(lambda q:(round(q.x,4),round(1-q.y,4)))(wc(sc,sc.camera,v));mw=e.matrix_world
    print('POINTS lens',f(mw@Vector((0,0,.12))),'back',f(mw@Vector((0,-.11,-.15))),flush=True)
    sc.render.filepath=f'{HERE}/out/lamp-{"on" if on else "off"}.png';bpy.ops.render.render(write_still=True);print('DONE',on,flush=True)
os.makedirs(HERE+'/out',exist_ok=True)
for i in(1,0):build(i)
