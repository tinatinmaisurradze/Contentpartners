import os,sys;ROOT=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,ROOT)
from gear import *
from mathutils import Vector
P0=dict(dental='#B9CCDD',repair='#C98A55',restaurant='#D8B36A',bar='#7C3B2E',cafe='#BDBB92',cottage='#66785F',beauty='#DDB3A2',other='#DCD3BE')
AIM=dict(dental=(.15,.62),repair=(.10,.80),restaurant=(.06,.72),bar=(.12,.44),cafe=(.05,.42),cottage=(.165,.62),beauty=(.09,.44),other=(.13,.62))
def go(k,w=880,h=1100,s=110):
    reset(w,h,s,True);MM.clear();sc=bpy.context.scene;world('#fff4e6',.32)
    fl=plane(9,mat('#d9d2c8',0,.95));fl.is_shadow_catcher=True
    P=empty()
    if k=='other':slate(P);P.rotation_euler=(math.radians(-9),0,math.radians(-14));P.location=(0,0,.004);[setattr(o,'rotation_euler',(0,math.radians(-24),0)) for o in P.children_recursive if o.name.startswith('stick')]
    else:SUB[k][0](P);P.rotation_euler=(0,0,math.radians(-14))
    for o in bpy.data.objects:
        if o.type=='MESH' and o.data.materials and o.data.materials[0] and any(x in o.data.materials[0].name for x in('glass','water')):o.visible_shadow=False
    c0=bpy.context.scene.cycles;c0.transmission_bounces=16;c0.max_bounces=18
    if k=='other':
        for o in P.children_recursive:
            if o.type=='MESH' and o.data.materials[0].name.split('.')[0] in('slate_face','slate_white'):o.location.y-=.0035
        nt=MM['slate_face'].node_tree;im=nt.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(ROOT+'/tex/slate.png');b=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0];nt.links.new(im.outputs[0],b.inputs['Base Color'])
    z,d=AIM[k];hot=k in('bar','cottage')
    a=area((-1.1,-.25,1.15),(0,0,z),.55,26 if not hot else 15,'#fff2e2');b=area((.95,.55,.75),(0,0,z),.18,9 if not hot else 13,'#ffd9b0' if k!='bar' else '#ff9a7a');g=area((0,1.0,2.2),(0,1.4,.5),1.2,14,'#ffffff')
    if k in('bar','dental'):
        for x,y in((-.62,-.30),(.66,-.35)):
            q=area((x,y,.32),(0,0,.16),.07,2.0 if k=='bar' else 1.2,'#fff4e4',.7)
    if k=='cottage':
        l=bpy.data.lights.new('p','POINT');l.energy=2.2;l.color=srgb('#ff9a3d')[:3];l.shadow_soft_size=.01;o=bpy.data.objects.new('p',l);bpy.context.collection.objects.link(o);o.location=(0,-.0,.135)
        fm=MM.get('flame')
        if fm:
            for n in fm.node_tree.nodes:
                if n.type=='BSDF_PRINCIPLED':n.inputs['Emission Color'].default_value=srgb('#ffb04a');n.inputs['Emission Strength'].default_value=14
    el=math.radians(20 if k!='restaurant' else 34);D=d*2.95;p=(0,-D*math.cos(el),z+D*math.sin(el));cam(p,(0,0,z-.005 if k!='other' else z),88 if k=='restaurant' else 112)
    sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.15
    sc.render.image_settings.color_mode='RGBA';sc.render.image_settings.file_format='PNG';sc.render.filepath=f'{ROOT}/out/t-{k}.png';bpy.ops.render.render(write_still=True);print('DONE',k,flush=True)
os.makedirs(ROOT+'/out',exist_ok=True)
q=[x for x in sys.argv[1:] if not x.startswith('-')];lo='-lo' in sys.argv
for k in q or P0:go(k,*((330,412,24) if lo else (1000,1250,120)))
