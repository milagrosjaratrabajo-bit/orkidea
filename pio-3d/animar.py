"""EL HUEVO. Uso: python animar.py f0 f1 [paso]  -> cuadros/00000.png ; python animar.py -s t1 t2 ... -> out/s_*.png"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from mundo import *
os.chdir(os.path.dirname(os.path.abspath(__file__))); FPS=24; DUR=30; pi=math.pi; sin,cos=math.sin,math.cos
cl=lambda x,a=0,b=1:max(a,min(b,x)); seg=lambda t,a,d:cl((t-a)/d); io=lambda x:x*x*(3-2*x)
def K(t,ks):
    """claves [(tiempo, valor[, 'l' lineal | 'h' fijo | 'b' rebote])] con entrada y salida suaves"""
    if t<=ks[0][0]: return ks[0][1]
    for a,b in zip(ks,ks[1:]):
        if t<b[0]:
            x=(t-a[0])/(b[0]-a[0]); m=b[2] if len(b)>2 else 's'
            x=x if m=='l' else 0 if m=='h' else (1+2.7*(x-1)**3+1.7*(x-1)**2) if m=='b' else io(x); return a[1]+(b[1]-a[1])*x
    return ks[-1][1]
arc=lambda t,a,d,h:h*4*seg(t,a,d)*(1-seg(t,a,d))
def imp(t,t0,amp=.3,f=16,d=6): # aplaste elastico tras un golpe
    a=t-t0; return -amp*math.exp(-d*a)*cos(f*a) if a>=0 else 0
beat=lambda t:(t/.5)%1
X=[(3,-1.35),(4.5,-.95),(8.5,-.95),(8.95,-1.6),(9.5,-1.6),(10.75,-4.3,'l'),(11.25,-4.3),(11.75,-.92,'l'),(12.15,-1.55),(14.9,-1.45),(15.5,1.3,'l'),(17,1.3),(17.5,-1.35,'l'),(26,-1.35)]
def pz(t): # altura de los pies
    z=arc(t,.52,.55,1.5)+arc(t,8.5,.45,1.0)+arc(t,11.75,.4,.7)+arc(t,22,.4,.5)
    if 14.95<=t<15.5: x=seg(t,14.95,.55); z+=x*2.5+4*1.5*x*(1-x)
    elif 15.5<=t<17: z+=2.5+arc(t,16,.4,.55)+arc(t,16.5,.4,.75)
    elif 17<=t<17.5: x=seg(t,17,.5); z+=2.5*(1-x*x)+.5*4*x*(1-x)
    if 26<=t<29: z+=.42*sin(pi*beat(t))
    return z
def pio(t):
    d={}; x=K(t,X); v=(K(t+.02,X)-K(t-.02,X))/.04; z=pz(t); walk=(3<=t<4.5) or (9.5<=t<10.75) or (11.25<=t<11.75); fast=11.25<=t<11.75; ph=t*(8 if fast else 4)*pi
    d['loc']=(x,-.15 if t<15 else K(t,[(15,-.15),(15.5,.2),(17,.2),(17.5,-.3)]),z)
    d['yaw']=K(t,[(0,.1),(.6,.55),(1.9,.45),(2.0,.0),(2.9,0),(3.05,1.15),(4.5,1.1),(6.3,1.1),(6.5,.35),(7.9,.35),(8.05,.9),(9.3,.9),(9.5,-1.3),(10.9,-1.3),(11.2,1.45,'h'),(11.75,1.45),(12.2,.25),(14,.25),(14.5,.75),(15.5,.5),(16,0),(17,0),(17.5,.12),(21,.12),(21.2,.7),(24.3,.7),(24.9,.25),(26,.25),(26.4,.12)])
    d['pitch']=K(t,[(3,0),(3.2,.12),(4.5,.08),(6.3,.05),(6.6,0),(11.2,0),(11.3,.4),(11.72,.4),(11.8,-.5),(12.2,0),(14.6,0),(14.9,.28),(15.05,-.1),(15.5,0)])+(.14*sin(pi*seg(t,5,.2))+.14*sin(pi*seg(t,5.5,.2))+.14*sin(pi*seg(t,6,.2)))
    d['roll']=K(t,[(6.3,0),(6.6,.32),(7.9,.32),(8.1,0)])+(.07*sin(ph) if walk else 0)+(.12*sin(pi*(t/.5)) if 26<=t<29 else 0)+(.1*sin(t*5) if 12.4<t<13.9 else 0)
    d['sq']=1+.03*sin(t*4)+imp(t,1.07,.22)*(t<3)+imp(t,8.95,.15)*(t<9.5)+(imp(t,11.75,.3,20,7)+imp(t,12.15,.2) if t<14 else 0)-.28*sin(pi*seg(t,14.55,.45))+(imp(t,15.5,.28) if t<16 else 0)+(imp(t,16.4,.22,18,9) if 16.4<=t<16.5 else 0)+(imp(t,16.9,.25) if 16.9<=t<17 else 0)+(imp(t,17.5,.3) if t<19 else 0)+(.10*sin(2*pi*beat(t)-1.2) if 26<=t<29 else 0)-.09*sin(pi*seg(t,19,1))-(.12*sin(pi*seg(t,23,.35)))
    look=lambda ks:K(t,ks)
    d['look']=(look([(0,.3),(1,.6),(1.9,.6),(2,0),(2.9,0),(3.1,.2),(6.4,.2),(6.6,.9),(7.8,.9),(8,.4),(9.2,.4),(9.6,0),(12.3,0),(14,0),(14.2,.7),(15.2,.7),(16,0),(17.5,0),(18,0),(18.6,-.7),(19.4,.7),(20,0),(20.6,.9),(21,.8),(24,.5),(26,0)]),look([(0,.9),(.5,.5),(1,.1),(1.9,.1),(2,0),(9.2,0),(14,0),(14.2,.5),(15,.5),(15.5,0),(17.6,0),(18.2,-.5),(20.4,-.5),(20.6,.1),(22,.7),(23,.8),(23.4,.1),(24.5,.2),(26,0),(29,0),(29.2,1)]))
    if 12.2<t<13.8: d['look']=(.7*cos(t*12),.7*sin(t*12))
    blink=max([sin(pi*seg(t,b,.18)) for b in (1.6,2.6,4.7,9.2,10.5,14.1,18.4,19.9,23.9,25.4)]) if t<26 else 0
    d['up']=max(blink,K(t,[(2,0),(5,0),(6.5,0),(6.7,.35),(7.9,.35),(8,0),(11.7,0),(11.76,1),(12.1,1),(12.25,.1),(14.2,0),(14.4,.35),(15.4,.3),(15.6,0),(17.5,0),(17.9,.45),(20.5,.45),(20.6,0)]))
    d['lo']=K(t,[(25.8,0),(26,1),(28.9,1),(29,0)]); d['tilt']=K(t,[(14.2,0),(14.4,-.3),(15.4,-.3),(15.6,0),(17.6,0),(18,.36),(20.5,.36),(20.6,0)])
    d['eye']=1+.14*(sin(pi*seg(t,.5,.8))+sin(pi*seg(t,8.5,.8))+sin(pi*seg(t,22,1)))
    d['wl']=d['wr']=K(t,[(0,.2),(.5,.2),(.62,2.2),(1.1,.3),(8.5,.25),(8.6,2.3),(9,.25),(11.7,.6),(11.8,2.4),(12.3,.3),(14.9,.1),(15.1,2.2),(15.5,.5),(16.0,.5),(16.2,1.9),(16.4,.6),(16.7,2.1),(16.95,.6),(17.2,2.5),(17.6,.3),(18.2,.08),(20.6,.08),(22,.2),(22.15,2.1),(23,1.4),(24,.3),(26,.6)])
    if 26<=t<29: d['wl']=1.7+.7*sin(t*4*pi); d['wr']=1.7-.7*sin(t*4*pi)
    if walk: d['wl']=.5+.3*sin(ph); d['wr']=.5-.3*sin(ph)
    kn=sum(sin(pi*seg(t,a-.17,.34)) for a in (5,5.5,6)); d['wf']=-1.5*io(seg(t,4.6,.25))*(1-io(seg(t,6.25,.25)))-.45*kn+(-1.2*seg(t,11.25,.1) if fast else 0)
    d['mouth']=max(voz(t,'pio'),K(t,[(.5,0),(.6,.9),(1.2,0),(8.5,0),(8.6,1),(9,0),(11.7,0),(11.8,1),(12.2,.3),(12.4,0),(15,0),(15.1,.7),(15.6,.2),(17,.2),(17.15,1),(17.6,0),(22,0),(22.1,1),(23,.6),(23.4,.1),(25.9,.1),(26,.55),(28.9,.55),(29.2,.8)]))
    d['sit']=K(t,[(11.95,0),(12.15,1),(13.9,1),(14.3,0),(17.35,0),(17.5,1),(25.4,1),(25.8,0)])
    vz=(pz(t-.05)-pz(t-.13))/.08; d['crest']=cl(-vz*.12-v*.06*(1 if t<10.8 else 1),-1,1)+.05*sin(t*5); d['cs']=1-.35*seg(t,22.95,.08)
    if walk: A=.34 if not fast else .42; fx=lambda p:(0,-A*cos(p),max(0,sin(p))*(.28 if not fast else .4),.5*max(0,sin(p))); d['feet']=[fx(ph),fx(ph+pi)]
    elif z>.05: k=.12*sin(t*30); d['feet']=[(0,k,.02,.7),(0,-k,.02,.7)]
    return d
VOZ=[]
def voz(t,who):
    for a,e,w in VOZ:
        if w==who and a<=t<a+len(e)/30: return min(1,e[int((t-a)*30)]*1.15)
    return 0
def huevo(t):
    z=K(t,[(0,6.5),(.5,0)]) if t<.5 else 0
    if t<.5: z=6.5*(1-(t/.5)**2)
    sh=lambda a,A:A*math.exp(-7*(t-a))*sin(38*(t-a)) if t>=a else 0
    ry=sh(5,.03)+sh(5.5,.03)+sh(6,.04)+sh(8,.09)+sh(8.5,.13)+(.30*math.exp(-3*(t-11.75))*sin(12*(t-11.75)) if t>=11.75 else 0)+(.1*sin((t-15.5)*9) if 15.5<=t<17 else .12*math.exp(-3*(t-17))*sin(-12*(t-17)) if t>=17 else 0)+sh(20.5,.1)+sh(21,.14)+sh(21.5,.2)+sh(22,.12)
    return dict(loc=(1.3,.2,z),ry=ry,sq=1+(imp(t,.5,.26) if t<4 else 0)+(imp(t,15.5,.10,20,8)+imp(t,16.4,.08,20,8)+imp(t,16.9,.1,20,8) if 15<t<18.5 else 0)+(imp(t,22,-.12) if t>=22 else 0),open=t>=22)
P=H=R=None; EST=[]; CAS=[]
def montar(sc):
    global P,H,R; P,H,R=Pio(),Huevo(),Rana(); st=mat('estrella','#ffd21f',.3,0)
    pts=[((.16 if i%2==0 else .07)*sin(i*pi/5),(.16 if i%2==0 else .07)*cos(i*pi/5)) for i in range(10)]
    for i in range(5):
        me=bpy.data.meshes.new('e'); me.from_pydata([(x,y0,z) for y0 in (-.03,.03) for x,z in pts],[],[tuple(range(10)),tuple(range(19,9,-1))]+[(k,k+10,(k+1)%10+10,(k+1)%10) for k in range(10)]); EST.append(obj('est',me,None,st))
    random.seed(4); cols=[mat('c%d'%i,c,.4,0) for i,c in enumerate(('#fff6e6','#ff5d8f','#2fb5f0','#ffb21a','#7ad13c'))]
    for i in range(26): CAS.append((ball(None,cols[i%5],(0,0,0),(.09,.03,.07),nu=8,nv=4),random.uniform(0,6.28),random.uniform(1.2,3.6),random.uniform(3.5,7.5)))
    import json; q=json.loads(os.popen("node -e \"console.log(JSON.stringify(require('./score').vo))\"").read()); VOZ.extend((v['t'],v['env'],v['who']) for v in q)
def cuadro(t):
    d=pio(t); hat=t>=23; P.pose(**d); h=huevo(t)
    if h['open']:
        x,y,z=d['loc']; bz=P.b.location.z; r=d['roll']; tgt=Vector((x-1.3+.72*sin(r),y-.2,z+bz+.70*P.b.scale[2])); u=seg(t,22,1.0)
        if hat: h['cap']=(tgt,(d['pitch'],r+.10,.6))
        else: s0=Vector((0,0,1.75)); q=s0.lerp(tgt,io(u)); q.z=s0.z+(tgt.z-s0.z)*u+4*2.5*u*(1-u); h['cap']=(q,(0,-2*pi*u+.1*u,.6*u))
        h['ry']*=.5
    H.pose(**h); bpy.context.view_layer.update()
    vis=t>=22; f=dict(vis=vis)
    if vis:
        j=seg(t,24.5,.5); land=t>=25; z=K(t,[(22,.35),(22.35,1.35,'b'),(24.3,1.25)])
        f.update(loc=(1.3-.95*j,.2-1.75*j,z*(1-j)+4*1.5*j*(1-j)+(.45*sin(pi*beat(t+.25)) if 26<=t<29 else 0)),sc=.74-.06*j,sq=1+(imp(t,22.35,.2) if t<24.3 else 0)-.2*sin(pi*seg(t,24.2,.3))+(imp(t,25,.3) if land else 0),yaw=K(t,[(22.8,0),(23.2,-.75),(24.6,-.75),(25,-.35),(26,-.1)]),look=(K(t,[(22.8,0),(23,-.5),(25.6,-.5),(26,0)]),K(t,[(29,0),(29.2,1)])),mouth=max(voz(t,'rana'),K(t,[(22,.8),(22.9,.25),(24.4,.1),(24.5,.7),(25,.1),(26,.6),(28.9,.6),(29.2,.5)])),up=sin(pi*seg(t,23.2,.16))+sin(pi*seg(t,25.3,.16)),lo=K(t,[(25.8,0),(26,.9),(28.9,.9),(29,0)]),
          al=2.3+.4*sin(t*14) if 23.4<t<24.6 or j>0 and not land else K(t,[(22,2.3),(23,.5),(26,.5)]) if t<26 or t>29 else 1.6-.8*sin(t*4*pi),ar=.5 if 23.4<t<24.6 else 2.2 if t<23 or j>0 and not land else .5 if t<26 or t>29 else 1.6+.8*sin(t*4*pi),roll=.12*sin(-pi*t/.5) if 26<=t<29 else 0)
    R.pose(**f)
    a=seg(t,12.2,.2)*(1-seg(t,13.7,.25)); 
    for i,o in enumerate(EST):
        g=t*4+i*2*pi/5; o.hide_render=a<=0; x,y,z=d['loc']; o.location=(x+1.05*cos(g),y+.8*sin(g),z+2.35+.1*sin(g*2)); o.scale=(max(.01,a)*1.25,)*3; o.rotation_euler=(0,g,0)
    c=t-22
    for i,(o,g,sp,vz) in enumerate(CAS):
        z=1.8+vz*c-7*c*c; o.hide_render=not(c>=0 and z>.03); o.location=(1.3+cos(g)*sp*max(0,c),.2+sin(g)*sp*max(0,c)*.7,z); o.rotation_euler=(c*9+i,c*7,i)
    sh=.16*math.exp(-6*(t-.5))*sin(50*(t-.5)) if t>=.5 else 0
    if t>=11.75: sh+=.12*math.exp(-6*(t-11.75))*sin(50*(t-11.75))
    zo=K(t,[(4,0),(5,1),(8.4,1),(8.7,0),(17.8,0),(20,.45),(21.9,.45),(22.1,0),(23.2,0),(23.8,.1),(24.4,.1),(24.7,0)]); cx=K(t,[(4,0),(5,.22),(17.8,.1),(20,.12),(21.9,.12)])
    camara((cx*zo,-13.6+2.6*zo,3.3-.5*zo+sh),(cx*zo,0,2.35-.55*zo+sh+K(t,[(14.6,0),(15.3,.7),(17,.7),(17.6,0),(22,0),(22.4,.35),(23,.2),(29,.2)])),50)
if __name__=='__main__':
    A=sys.argv[1:]; still=A[0]=='-s'; sc=escena(720 if not still else 360,1280 if not still else 640); montar(sc)
    if still:
        for a in A[1:]: cuadro(float(a)); sc.render.filepath=os.path.abspath('out/s_%06.2f.png'%float(a)); bpy.ops.render.render(write_still=True)
    else:
        os.makedirs('cuadros',exist_ok=True)
        for f in range(int(A[0]),int(A[1])):
            p=os.path.abspath('cuadros/%05d.png'%f)
            if os.path.exists(p): continue
            cuadro((f+.001)/FPS); sc.render.filepath=p; bpy.ops.render.render(write_still=True); print('F',f,flush=True)
