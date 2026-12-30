import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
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
box((-.28,1.72,2.55),(1.62,.06,.98),mat('tv','#121318',.2,coat=1),b=.015); box((-.28,1.685,2.55),(1.55,.01,.91),mat('scr','#fff7fa',.3,emit=1.0),b=0)
pk=mat('tp','#4a1c52',.4); re=mat('tr','#c21f4a',.4,emit=.35)
text('I',(-.86,1.67,2.56),.29,pk,F); text('am',(-.55,1.67,2.56),.29,re,F); text('agree',(.06,1.67,2.56),.29,pk,F)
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
A=Person('bilal',(0,.22,.13),'a',top='#23436f',style='side',look=(.0,-.02),op=.55,smile=.55,brow=.6,lid=.30,arms=[((.30,-.02,.98),(.33,-.24,1.20)),((-.27,-.12,.96),(-.17,-.34,.90))],hands=('point','open'),seed=4)
B=Person('sana',(-.66,-.02,-.10),'b',fem=True,top='#2f7f78',hijab='#d98a9c',look=(.42,.02),smile=.35,brow=.9,lid=.24,rot=.25,arms=[((.24,-.18,.93),(.10,-.40,.90)),((-.25,-.16,.93),(-.12,-.41,.90))],H=.158,seed=8)
C=Person('kamran',(.68,.02,-.08),'c',top='#efe9dd',vest='#5b4a3c',style='back',hair='#4b4643',stache=1,beard=0,glasses=True,look=(-.42,.0),smile=.25,brow=.2,lid=.40,rot=-.28,arms=[((.27,-.16,.93),(.12,-.40,.90)),((-.25,-.18,.93),(-.12,-.42,.90))],seed=12,width=1.1)
# light: sun through the window, soft fill from the front
area((2.3,-1.4,3.1),(1.4,1.8),150,'#ffe2bd',(0,.1,1.3)); area((-1.9,-2.6,2.4),(1.8,1.8),60,'#dfeaff',(0,0,1.2)); area((.9,1.5,2.6),(1.2,1.2),70,'#cfe6ff',(0,0,1.4)); area((0,-.4,3.6),(2.4,2),45,'#fff1de',(0,0,0))
w=D.worlds.new('w'); s.world=w; w.use_nodes=True; bg=next((x for x in w.node_tree.nodes if x.type=='BACKGROUND'),None)
if bg: bg.inputs[0].default_value=rgb('#cfd9e6'); bg.inputs[1].default_value=.25
camera((0,-3.75,1.60),(0,.1,1.53),41,3.2,3.75)
s.render.filepath=OUT; s.render.image_settings.file_format='PNG'; b=time.time(); bpy.ops.render.render(write_still=True); print('BUILD',round(b-t,1),'RENDER',round(time.time()-b,1))
