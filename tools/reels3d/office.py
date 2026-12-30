import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cast import *
import time
W,H_,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
reset(); s=setup(W,H_,SPP)
from fontTools.ttLib import TTFont
ft='/tmp/baloo800.ttf'; f=TTFont(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../content/course-page/fonts/baloo-2-latin-800.woff2')); f.flavor=None; f.save(ft); F=D.fonts.load(ft)
wall=mat('wall','#e6ddd0',.9,bump=(90,.15)); oak=mat('oak',rough=.45,wood=('#8a5a34','#b98552',(1,9,1))); wal=mat('walnut',rough=.32,coat=.35,wood=('#5a3520','#8f5b36',(1.2,9,1))); flo=mat('floor',rough=.4,coat=.2,wood=('#8d6a49','#b28d66',(7,.8,1)))
box((0,0,-.05),(9,9,.1),flo,b=0); box((0,1.85,2),(9,.1,4.4),wall,b=0); box((0,-1,3.75),(9,7,.1),mat('ceil','#f3eee6',.9),b=0); box((-2.05,-1,2),(.1,6,4.4),wall,b=0)
for i in range(16): box((-2.0+i*.062,1.78,1.8),(.036,.05,3.9),oak,b=.004)
# window on the right with a city outside
box((1.55,1.80,2),(1.55,.06,3.1),mat('sky','#a9d4f2',emit=2.6),b=0)
random.seed(5)
for i in range(16):
    x=.8+i*.10; h=random.uniform(.35,1.35); box((x,1.75,.45+h/2),(.095,.02,h),mat('bld%d'%(i%4),['#7f9dba','#93aec7','#a9bfd2','#6f8fae'][i%4],emit=.9),b=0)
    for k in range(int(h/.09)): box((x,1.738,.5+k*.09),(.055,.004,.03),mat('win','#fff0c8',emit=1.8),b=0) if random.random()<.6 else 0
fr=mat('alu','#3a3f47',.35,metal=.6)
for x in(.78,1.55,2.32): box((x,1.70,2),(.05,.09,3.1),fr)
for z in(.47,2.45,3.53): box((1.55,1.70,z),(1.6,.09,.05),fr)
box((1.55,1.62,.44),(1.7,.24,.05),oak)
# screen
box((-.13,1.72,2.45),(1.72,.06,.86),mat('tv','#121318',.2,coat=1),b=.015); box((-.13,1.685,2.45),(1.65,.01,.79),mat('scr','#fff7fa',.3,emit=1.0),b=0)
pk=mat('tp','#4a1c52',.4); re=mat('tr','#c21f4a',.4,emit=.35)
text('I',(-.75,1.67,2.46),.31,pk,F); text('am',(-.43,1.67,2.46),.31,re,F); text('agree',(.22,1.67,2.46),.31,pk,F)
# lamps
for x in(-.62,.62): lathe((x,-.35,2.98),[(.012,.22),(.03,.20),(.16,.02),(.165,0),(.155,.0),(.03,.18)],mat('lamp','#26282d',.35,metal=.5)); ball((x,-.35,3.01),.045,mat('bulb','#ffd9a0',emit=30)); tube([(x,-.35,3.18),(x,-.35,3.72)],.004,mat('lamp'),None,2)
# table
o=box((0,-.78,.735),(2.3,1.06,.05),wal,b=.018); [box((x,-.78,.36),(.07,.8,.72),mat('leg','#26282d',.4,metal=.6)) for x in(-.9,.9)]
mug((-.40,-1.10,.76),'#ffffff',2.6); mug((.70,-.62,.76),'#bc3265',.4)
box((.24,-1.02,.768),(.34,.235,.016),mat('lap','#b9bec6',.3,metal=.9),b=.006,rot=(0,0,-.35)); box((.285,-.905,.875),(.34,.010,.225),mat('lap'),b=.005,rot=(.30,0,-.35))
box((-.12,-1.12,.766),(.17,.24,.012),mat('nb','#682872',.6),b=.004,rot=(0,0,.3)); box((-.12,-1.12,.774),(.16,.23,.004),mat('pap','#fbf8f2',.8),b=0,rot=(0,0,.3)); tube([(-.02,-1.18,.783),(.03,-1.06,.783)],.0045,mat('pen','#d9a531',.25,metal=.8),None,3)
plant((-1.12,.95,0),1.25,2); plant((1.22,1.15,0),.85,7,'#c7785a')
def chair(x,y,r):
    g=link(D.objects.new('ch',None)); g.location=(x,y,0); g.rotation_euler=(0,0,r); m=mat('chair','#41566e',.75,sheen=.3,bump=(120,.25)); box((0,.20,.80),(.44,.07,.62),m,g,.035,(-.10,0,0)); box((0,0,.47),(.46,.44,.09),m,g,.04); tube([(0,0,.42),(0,0,.08)],.025,mat('leg'),g)
chair(-.74,-.08,-.35); chair(.76,-.02,.35)
t=time.time()
P=[bilal((.0,.16,.17),op=.62,brow=.7,nod=-.02,turn=.05,arms=[((.27,-.06,.94),(.30,-.25,1.14)),((-.25,-.10,.92),(-.17,-.32,.90))],hands=('point','open')),
 sana((-.50,-.06,.03),turn=.38,gaze=(.18,.05),rot=.22,brow=.9,smile=.35,arms=[((.21,-.17,.90),(.08,-.37,.84)),((-.23,-.15,.90),(-.10,-.38,.84))]),
 kamran((.51,-.05,.03),turn=-.36,gaze=(-.18,.05),rot=-.22,brow=.3,smile=.3,arms=[((.23,-.15,.90),(.10,-.38,.84)),((-.21,-.17,.90),(-.08,-.37,.84))])]
# light: sun through the window, soft fill from the front
area((2.3,-1.4,3.1),(1.4,1.8),150,'#ffe2bd',(0,.1,1.3)); area((-1.9,-2.6,2.4),(1.8,1.8),60,'#dfeaff',(0,0,1.2)); area((.9,1.5,2.6),(1.2,1.2),70,'#cfe6ff',(0,0,1.4)); area((0,-.4,3.6),(2.4,2),45,'#fff1de',(0,0,0))
w=D.worlds.new('w'); s.world=w; w.use_nodes=True; bg=next((x for x in w.node_tree.nodes if x.type=='BACKGROUND'),None)
if bg: bg.inputs[0].default_value=rgb('#cfd9e6'); bg.inputs[1].default_value=.25
camera((0,-3.35,1.66),(0,.1,1.66),44,3.2,3.4)
if len(sys.argv)<6:
    s.render.filepath=OUT; b=time.time(); bpy.ops.render.render(write_still=True); print('BUILD',round(b-t,1),'RENDER',round(time.time()-b,1)); sys.exit()
# motion test: python office.py 540 960 10 outdir FPS SECONDS
B,S_,K=P; fps=int(sys.argv[5]); n=int(fps*float(sys.argv[6])); cam=s.camera; z0=cam.location.y
R0=[tuple(q.head.rotation_euler) for q in P]
def bl(x,c): return max(0,1-abs(x-c)/.12)
env=[(.0,0),(.25,0),(.35,.75),(.5,.35),(.62,.6),(.75,.25),(.95,.3),(1.08,.9),(1.25,.35),(1.4,.55),(1.55,.3),(1.75,.0),(9,0)]
def lerp(x):
    for (a,p),(b,q) in zip(env,env[1:]):
        if a<=x<=b: k=(x-a)/(b-a); k=k*k*(3-2*k); return p+(q-p)*k
for i in range(n):
    x=i/fps; f=os.path.join(OUT,'%04d.png'%i)
    B.talk(lerp(x)); B.blink(bl(x,1.95)); S_.blink(bl(x,1.2)); K.blink(bl(x,.6))
    B.head.rotation_euler=(R0[0][0]+.05*sin(x*5),.04*sin(x*3.1),R0[0][2]+(.0 if x<1.8 else -.30*min(1,(x-1.8)/.35)))
    e=min(1,max(0,(x-1.7)/.3)); S_.head.rotation_euler=(R0[1][0]+.04*sin(x*2),-.10*e,R0[1][2]+.02*sin(x*1.7)); K.head.rotation_euler=(R0[2][0]+.10*e*abs(sin((x-1.7)*7)),.03*sin(x*2.3),R0[2][2])
    for q,ph in zip(P,(0,1.3,2.2)): q.root.scale=(1,1,1+.006*sin(x*2.6+ph))
    cam.location.y=z0+.30*x/float(sys.argv[6])
    if not os.path.exists(f): s.render.filepath=f; bpy.ops.render.render(write_still=True)
