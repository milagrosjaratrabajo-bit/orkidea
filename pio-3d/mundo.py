"""Mundo 3D de Pio (Blender / bpy): modelos y materiales. Todo se dibuja por codigo."""
import bpy, math, random
from mathutils import Vector, Matrix, Euler
C = lambda h: tuple(((int(h[i:i+2],16)/255+0.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in (1,3,5))+(1,)

def mat(name, col, rough=.45, sss=.15, spots=None, coat=0):
    """spots: lista de (centro, radio, suavidad, color) en coordenadas del objeto"""
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']
    b.inputs['Roughness'].default_value=rough; b.inputs['Subsurface Weight'].default_value=0; b.inputs['Subsurface Radius'].default_value=(.3,.15,.08); b.inputs['Subsurface Scale'].default_value=.3; b.inputs['Coat Weight'].default_value=coat
    b.inputs['Base Color'].default_value=C(col)
    if spots:
        tc=N.new('ShaderNodeTexCoord'); prev=None
        for ctr,r,soft,sc in spots:
            d=N.new('ShaderNodeVectorMath'); d.operation='DISTANCE'; L.new(tc.outputs['Object'],d.inputs[0]); d.inputs[1].default_value=ctr
            mr=N.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs['From Min'].default_value=r; mr.inputs['From Max'].default_value=r+soft; mr.inputs['To Min'].default_value=1; mr.inputs['To Max'].default_value=0; L.new(d.outputs['Value'],mr.inputs['Value'])
            mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(mr.outputs['Result'],mx.inputs['Factor'])
            if prev: L.new(prev,mx.inputs[6])
            else: mx.inputs[6].default_value=C(col)
            mx.inputs[7].default_value=C(sc); prev=mx.outputs[2]
        L.new(prev,b.inputs['Base Color'])
    return m

def obj(name, me, parent=None, m=None, loc=(0,0,0), rot=(0,0,0), sc=(1,1,1)):
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); o.parent=parent; o.location=loc; o.rotation_euler=rot; o.scale=sc
    if m and me: me.materials.append(m)
    return o
def empty(name,parent=None,loc=(0,0,0)): return obj(name,None,parent,None,loc)
def revolve(f, nu=48, nv=24, v0=0, v1=1):
    """malla de revolucion: f(u,v)->(x,y,z)"""
    me=bpy.data.meshes.new('r'); V=[f(i/nu*2*math.pi, v0+(v1-v0)*j/nv) for j in range(nv+1) for i in range(nu)]
    F=[(j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i) for j in range(nv) for i in range(nu)]
    me.from_pydata(V,[],F); me.validate(); me.shade_smooth(); return me
def ball(parent,m,loc,sc,rot=(0,0,0),name='b',nu=48,nv=24): return obj(name,revolve(lambda u,v:(math.sin(math.pi*v)*math.cos(u),math.sin(math.pi*v)*math.sin(u),-math.cos(math.pi*v)),nu,nv),parent,m,loc,rot,sc)
def tube(parent,m,pts,r,name='t',caps=True):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=5; cu.use_fill_caps=caps; s=cu.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for p,q in zip(s.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
    return obj(name,cu,parent,m)

class Ojo:
    """ojo con pupila que mira y dos parpados"""
    def __init__(s,parent,loc,r,skin,big=1):
        s.g=empty('ojo',parent,loc); s.r=r; ball(s.g,M['blanco'],(0,0,0),(r,)*3); s.p=empty('pup',s.g)
        ball(s.p,M['negro'],(0,-r*.80,0),(r*.56*big,r*.28,r*.62*big)); ball(s.p,M['brillo'],(r*.2,-r*1.04,r*.24),(r*.15,r*.06,r*.17))
        half=lambda u,v:(1.07*r*math.sin(math.pi/2*v)*math.cos(u),1.07*r*math.sin(math.pi/2*v)*math.sin(u),1.07*r*math.cos(math.pi/2*v))
        s.up=obj('pu',revolve(half,40,14),s.g,skin); s.lo=obj('pl',revolve(lambda u,v:tuple(k*.985 for k in half(u,v)),40,14),s.g,skin)
    def set(s,look=(0,0),up=0,lo=0,tilt=0,size=1):
        # up: 0 abierto .. 1 cerrado;  lo: 0..1 sonrisa
        s.g.scale=(size,)*3; s.p.rotation_euler=(-look[1]*.6,0,look[0]*.6)
        s.up.rotation_euler=Euler((math.radians(-75+up*95),tilt,0)); s.lo.rotation_euler=Euler((math.radians(180+72-lo*100),0,0))

M={}
def materiales():
    M.update(blanco=mat('blanco','#ffffff',.18,0,coat=.6),negro=mat('negro','#0d0a10',.12,0,coat=1),naranja=mat('naranja','#ff7a1a',.42,.12),boca=mat('boca','#8c1420',.5,.1),lengua=mat('lengua','#ff6f86',.4,.2),rojo=mat('rojo','#e3202f',.7,.05),cresta=mat('cresta','#ffb300',.5,.15),parpado=mat('parpado','#ffc414',.5,.15),
      pio=mat('pio','#ffcc1c',.5,.2,[((0,-1.0,-.62),.42,.45,'#ffe884'),((.70,-.66,-.06),.13,.14,'#ff9a5c'),((-.70,-.66,-.06),.13,.14,'#ff9a5c')]),
      rana=mat('rana','#46c24a',.4,.2,[((0,-.9,-.5),.5,.35,'#c9f29a'),((.62,-.72,-.02),.12,.13,'#ff9aa8'),((-.62,-.72,-.02),.12,.13,'#ff9aa8')]),ranap=mat('ranap','#3bb142',.4,.2),
      dentro=mat('dentro','#fff3d6',.7,.1))
    b=M['brillo']=bpy.data.materials.new('brillo'); b.use_nodes=True; p=b.node_tree.nodes['Principled BSDF']; p.inputs['Emission Color'].default_value=(1,1,1,1); p.inputs['Emission Strength'].default_value=1.2

class Pio:
    def __init__(s):
        s.root=empty('pio'); s.b=empty('cuerpo',s.root,(0,0,1.32)); P=s.b
        ball(P,M['pio'],(0,0,0),(1,.95,.97),nu=96,nv=48)
        s.eyes=[Ojo(P,(x*.34,-.80,.30),.325,M['parpado']) for x in (-1,1)]
        s.beak=empty('pico',P,(0,-.93,-.08)); ball(s.beak,M['naranja'],(0,-.13,.03),(.25,.30,.115)); s.jaw=empty('mand',s.beak,(0,.06,-.02)); ball(s.jaw,M['naranja'],(0,-.17,-.035),(.20,.25,.075)); ball(s.jaw,M['lengua'],(0,-.16,.025),(.12,.18,.035)); s.mouth=ball(s.beak,M['boca'],(0,-.02,-.05),(.18,.16,.02))
        s.crest=[]
        for a,l in ((-.42,.30),(0,.42),(.42,.30)):
            e=empty('cr',P,(a*.28,.02,.90)); ball(e,M['cresta'],(0,0,l*.72),(.105,.09,l)); s.crest.append((e,a))
        s.wing=[]
        for x in (-1,1):
            e=empty('ala',P,(x*.90,-.05,.10)); ball(e,M['cresta'],(x*.05,0,-.36),(.13,.27,.46)); s.wing.append(e)
        # bufanda roja: lo que distingue a Pio
        n=48; tor=lambda u,v:((.955+.10*math.cos(2*math.pi*v))*math.cos(u)*.99,(.955+.10*math.cos(2*math.pi*v))*math.sin(u)*.95,-.44+.12*math.sin(2*math.pi*v)-.05*math.sin(u)*-1)
        obj('buf',revolve(tor,72,16),P,M['rojo']); k=empty('nudo',P,(.55,-.80,-.46)); ball(k,M['rojo'],(0,-.03,0),(.15,.12,.14)); s.tail=empty('cola',k,(0,-.03,-.04)); ball(s.tail,M['rojo'],(.07,-.02,-.24),(.11,.055,.27),(0,-.25,0)); ball(s.tail,M['rojo'],(-.09,-.01,-.19),(.10,.05,.22),(0,.3,0))
        s.legs=[]
        for x in (-1,1):
            leg=obj('pierna',revolve(lambda u,v:(.075*math.cos(u),.075*math.sin(u),v),16,2),s.root,M['naranja']); f=empty('pie',s.root)
            for a in (-.5,0,.5): ball(f,M['naranja'],(math.sin(a)*.17,-math.cos(a)*.17,.055),(.085,.20,.055),(0,0,a),nu=24,nv=12)
            s.legs.append((x,leg,f))
    def pose(s,loc=(0,0,0),yaw=0,pitch=0,roll=0,sq=1,look=(0,0),up=0,lo=0,tilt=0,eye=1,mouth=0,wl=.25,wr=.25,wf=0,feet=None,crest=0,hip=0,sit=0,cs=1):
        """sq: aplastar/estirar; wl/wr: alas (0 abajo, 2.6 arriba); feet: [(dx,dy,dz,giro),(..)]; sit 0..1"""
        s.root.location=loc; s.root.rotation_euler=(0,0,yaw); w=1/math.sqrt(sq); z=(1.32+hip)*(1-sit)+.93*sit; s.b.location=(0,0,z*sq if not sit else z-(1-sq)*.9); s.b.scale=(w,w,sq); s.b.rotation_euler=(pitch,roll,0)
        for i,e in enumerate(s.eyes): e.set(look,up,lo,tilt*(1 if i else -1),eye)
        s.jaw.rotation_euler=(mouth*.75,0,0); s.mouth.scale=(.18,.16,.02+.09*mouth); s.mouth.location.z=-.05-.05*mouth
        for e,a in s.crest: e.scale=(1,1,cs); e.rotation_euler=(crest*.5,a+crest*.35,0)
        s.wing[0].rotation_euler=(wf,wl,0); s.wing[1].rotation_euler=(wf,-wr,0); s.tail.rotation_euler=(-crest*.4-pitch*.5,crest*.5,0)
        for i,(x,leg,f) in enumerate(s.legs):
            dx,dy,dz,fa=(feet or [(0,0,0,0)]*2)[i]; hipp=s.b.matrix_basis@Vector((x*.36,0,-.80)); fp=Vector((x*.40+dx,dy,dz)); up_=Vector((fp.x,fp.y+.02,fp.z+.06))
            if sit: fp=fp.lerp(Vector((x*.55,-1.15,.22)),sit); up_=fp+Vector((0,.05,.05)); fa=fa-1.25*sit
            f.location=fp; f.rotation_euler=(fa,0,x*.25); d=up_-hipp; leg.location=hipp; leg.rotation_mode='QUATERNION'; leg.rotation_quaternion=d.to_track_quat('Z','Y'); leg.scale=(1,1,max(.02,d.length))

HUEVO=[((math.cos(a)*r,math.sin(a)*r,z),s,.03,c) for a,r,z,s,c in ((-1.9,.95,.75,.26,'#ff5d8f'),(-1.0,.95,1.35,.24,'#2fb5f0'),(-2.35,.85,1.75,.20,'#ffb21a'),(-1.45,.62,2.25,.22,'#7ad13c'),(-.55,.98,.62,.20,'#ffb21a'),(-1.6,1.02,1.45,.11,'#a673f0'),(.1,.95,1.7,.24,'#ff5d8f'),(-2.95,.98,1.05,.25,'#7ad13c'),(1.5,.95,1.2,.4,'#2fb5f0'),(2.4,.9,1.9,.3,'#ff5d8f'))]
class Huevo:
    H=2.6
    def __init__(s,base='#fff6e6',spots=HUEVO):
        m=mat('huevo',base,.28,.1,spots,coat=.4); s.root=empty('huevo'); s.g=empty('hg',s.root)
        R=lambda v:math.sin(math.pi*v)*(1.02-.16*math.cos(math.pi*(1-v))*1)
        P=lambda u,v:(R(v)*math.cos(u),R(v)*math.sin(u),s.H*(1-math.cos(math.pi*v))/2)
        zz=lambda u:.60+.035*(abs(((u/(2*math.pi)*11)%1)*2-1)*2-1)
        s.full=obj('entero',revolve(P,96,48),s.g,m); s.bot=obj('abajo',revolve(lambda u,v:P(u,v*zz(u)),154,30),s.g,m); s.cap=empty('capg',s.g,(0,0,1.75)); top=obj('tapa',revolve(lambda u,v:P(u,zz(u)+v*(1-zz(u))),154,24),s.cap,m,(0,0,-1.75))
        for o in (s.bot,top): o.data.materials.append(M['dentro']); k=o.modifiers.new('s','SOLIDIFY'); k.thickness=.06; k.offset=-1; k.material_offset=1
    def pose(s,loc=(0,0,0),rx=0,ry=0,rz=0,sq=1,open=False,cap=None,vis=True):
        w=1/math.sqrt(sq); s.root.location=loc; s.root.rotation_euler=(0,0,rz); s.g.rotation_euler=(rx,ry,0); s.g.scale=(w,w,sq)
        s.full.hide_render=open or not vis; s.bot.hide_render=not open or not vis; s.cap.children[0].hide_render=not open or not vis
        if cap: s.cap.location,s.cap.rotation_euler=cap[0],cap[1]
        else: s.cap.location,s.cap.rotation_euler=(0,0,1.75),(0,0,0)

class Rana:
    def __init__(s):
        s.root=empty('rana'); s.b=empty('rb',s.root,(0,0,.85)); P=s.b; ball(P,M['rana'],(0,0,0),(.98,.86,.80),nu=80,nv=40)
        s.eyes=[]
        for x in (-1,1): ball(P,M['ranap'],(x*.48,-.16,.70),(.36,.32,.36)); s.eyes.append(Ojo(P,(x*.48,-.32,.76),.27,M['ranap']))
        s.mouth=ball(P,M['boca'],(0,-.80,.02),(.34,.09,.03)); s.tong=ball(P,M['lengua'],(0,-.85,-.06),(.17,.05,.05)); s.smile=tube(P,M['negro'],[(-.40,-.76,.14),(-.2,-.855,.03),(0,-.88,0),(.2,-.855,.03),(.40,-.76,.14)],.022); s.arm=[]; s.leg=[]
        for x in (-1,1):
            e=empty('br',P,(x*.86,-.1,-.05)); ball(e,M['ranap'],(x*.03,0,-.27),(.13,.14,.32)); ball(e,M['ranap'],(x*.04,-.04,-.58),(.17,.17,.13)); s.arm.append(e)
            ball(s.root,M['ranap'],(x*.62,-.05,.30),(.36,.46,.32)); ball(s.root,M['ranap'],(x*.72,-.45,.09),(.26,.36,.09),(0,0,x*.35))
    def pose(s,loc=(0,0,0),yaw=0,sc=.5,sq=1,look=(0,0),up=0,lo=0,mouth=0,al=.3,ar=.3,pitch=0,roll=0,vis=True):
        w=1/math.sqrt(sq); s.root.location=loc; s.root.scale=(sc*w,sc*w,sc*sq); s.root.rotation_euler=(pitch,roll,yaw)
        for e in s.eyes: e.set(look,up,lo)
        s.mouth.scale=(.34,.10,.02+.24*mouth); s.mouth.location.z=.02-.12*mouth; s.tong.location.z=-.20*mouth; s.tong.scale=(.18,.06,.02+.08*mouth); s.smile.hide_render=mouth>.12 or not vis; s.arm[0].rotation_euler=(0,al,0); s.arm[1].rotation_euler=(0,-ar,0)
        for o in s.root.children_recursive:
            if o.data and o is not s.smile: o.hide_render=not vis

def escena(w=720,h=1280,spp=6,fondo='#bfe9ff'):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; materiales()
    r=sc.render; r.engine='CYCLES'; r.resolution_x=w; r.resolution_y=h; r.fps=24; r.use_persistent_data=True; r.image_settings.file_format='PNG'; r.image_settings.compression=15; r.threads_mode='AUTO'
    c=sc.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.15; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_quality='FAST'; c.denoising_prefilter='FAST'; c.use_light_tree=False; c.max_bounces=2; c.diffuse_bounces=1; c.glossy_bounces=2; c.transmission_bounces=0; c.caustics_reflective=False; c.caustics_refractive=False; c.seed=3
    sc.view_settings.view_transform='Standard'
    wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; wd.node_tree.nodes['Background'].inputs[0].default_value=(.93,.96,1,1); wd.node_tree.nodes['Background'].inputs[1].default_value=.62
    def luz(loc,power,size,col=(1,1,1)):
        l=bpy.data.lights.new('l','AREA'); l.energy=power; l.size=size; l.color=col; o=obj('l',l,None,None,loc); o.rotation_euler=(Vector((0,0,1))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    luz((-5,-7,10),900,5,(1,.96,.9)); luz((7,-5,5),200,6,(.9,.95,1)); luz((3,7,8),350,4)
    # suelo y pared continuos (como un estudio)
    prof=[(-30,0),(6,0)]+[(6+6*math.sin(a),6-6*math.cos(a)) for a in [i/12*math.pi/2 for i in range(1,13)]]+[(12,60)]
    me=bpy.data.meshes.new('suelo'); me.from_pydata([(x,y,z) for y,z in prof for x in (-60,60)],[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]); me.shade_smooth(); obj('suelo',me,None,mat('suelo',fondo,.95,0))
    cam=bpy.data.cameras.new('c'); cam.lens=50; cam.sensor_fit='VERTICAL'; cam.sensor_height=36; o=obj('cam',cam); sc.camera=o; return sc
def camara(pos,mira,lens=50):
    o=bpy.context.scene.camera; o.location=pos; o.rotation_euler=(Vector(mira)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); o.data.lens=lens
