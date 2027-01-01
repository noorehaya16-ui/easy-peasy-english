"""3D places for the reels, one still each. Every place has a white board at the same spot, the words are added later.
/tmp/bl/bin/python places.py office|roof|class|garden|dhaba W H SAMPLES out.png"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
PL,W,H_,SPP,OUT=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
reset(); s=setup(W,H_,SPP); random.seed(5)
BZ=2.62; BW,BH=2.03,1.37
def board(fr,post=False,thick=.055):
    if os.environ.get('NOBOARD'): return # wide videos put their own card over the place
    box((0,1.70,BZ),(BW,.03,BH),mat('white','#fdfbf7',.55,emit=.42),b=0)
    for x in(-1,1): box((x*(BW/2+thick/2),1.68,BZ),(thick,.09,BH+thick*2),fr,b=.012)
    for z in(-1,1): box((0,1.68,BZ+z*(BH/2+thick/2)),(BW,.09,thick),fr,b=.012)
    if post: [box((x*.8,1.74,(BZ-BH/2)/2),(.09,.07,BZ-BH/2),fr,b=.012) for x in(-1,1)]
def world(c,e):
    w=D.worlds.new('w'); s.world=w; w.use_nodes=True; g=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND'); g.inputs[0].default_value=rgb(c); g.inputs[1].default_value=e
def sky(stops,e=1.):
    "tall far wall with a painted gradient"
    n=40; v,f=grid(1,n,lambda u,w:((u-.5)*90,38,-6+46*w),False); me=mesh('sky',v,f,mat('sky','#ffffff',1,attr='Col')); m=_sm=me.data.materials[0]; a=me.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); C=[]
    for p in v:
        k=max(0,min(1,(p[2]+1)/22))*(len(stops)-1); i=min(int(k),len(stops)-2); q=k-i; A,B=rgb(stops[i]),rgb(stops[i+1]); C+=[A[j]*(1-q)+B[j]*q for j in range(3)]+[1]
    a.data.foreach_set('color',C); nt=m.node_tree; b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'); at=next(x for x in nt.nodes if x.type=='ATTRIBUTE'); nt.links.new(at.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=e; b.inputs['Base Color'].default_value=(0,0,0,1)
def cloud(x,z,k):
    m=mat('cloud','#ffffff',1,emit=.75)
    for i in range(7): ball((x+(i-3)*k*.55,34,z+random.uniform(-.1,.25)*k),k*random.uniform(.45,.8)*(1-.09*abs(i-3)),m,None,(1.2,.5,.8),n=20)
def tree(x,y,h,c1='#3f8a43',c2='#6db052'):
    tube([(x,y,0),(x+.06*h,y,h*.3),(x,y,h*.6)],[.075*h,.05*h,.03*h],mat('bark','#6b4a32',.9,bump=(30,.6)))
    for k in range(3): tube([(x,y,h*.4),(x+random.uniform(-.25,.25)*h,y,h*.72)],[.03*h,.012*h],mat('bark'))
    ms=[mat('tl'+c,c,.6,sss=.05) for c in(c1,c2)]; vs=[[],[]]; fs=[[],[]]
    cs=[(x+random.uniform(-.27,.27)*h,y+random.uniform(-.2,.2)*h,h*random.uniform(.58,.98),h*random.uniform(.15,.24)) for _ in range(13)]
    for (cx,cy,cz,r) in cs:
        for _ in range(420):
            d=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized(); p=Vector((cx,cy,cz))+d*r*random.uniform(.75,1.05); a=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized()*.032*h; b=a.cross(d).normalized()*.02*h; i=0 if random.random()<.55 else 1; n=len(vs[i]); vs[i]+=[tuple(p-a),tuple(p+b),tuple(p+a),tuple(p-b)]; fs[i].append((n,n+1,n+2,n+3))
    for i in(0,1): mesh('leaves',vs[i],fs[i],ms[i],smooth=False)
def grass(y0,y1,n,xw=4.5):
    for c in('#5fa646','#7fbf55','#4b8f3c'):
        vs,fs=[],[]
        for _ in range(n):
            y=y0+(y1-y0)*random.random()**1.5; x=random.uniform(-xw,xw); h=random.uniform(.05,.13); k=random.uniform(-.05,.05); i=len(vs); vs+=[(x-.007,y,0),(x+.007,y,0),(x+k,y+random.uniform(-.03,.03),h)]; fs.append((i,i+1,i+2))
        mesh('grass',vs,fs,mat('gr'+c,c,.6,sss=.05),smooth=False)
def bulbs(a,b,n,sag,cols=('#ffd28a',),e=14):
    P=[(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t-sag*4*t*(1-t)) for t in [i/n for i in range(n+1)]]; tube(P,.007,mat('wire','#2a2420',.7),None,2)
    for i,p in enumerate(P[1:-1]): c=cols[i%len(cols)]; ball((p[0],p[1],p[2]-.055),.034,mat('bu'+c,c,emit=e),None,(1,1,1.25),n=16)
def bunting(a,b,n,sag,cols):
    P=[(a[0]+(b[0]-a[0])*t,a[1],a[2]+(b[2]-a[2])*t-sag*4*t*(1-t)) for t in [i/n for i in range(n+1)]]; tube(P,.006,mat('wire','#2a2420',.7),None,2)
    for i in range(n): p,q=P[i],P[i+1]; c=cols[i%len(cols)]; mesh('flag',[(p[0]+.012,p[1],p[2]),(q[0]-.012,q[1],q[2]),((p[0]+q[0])/2,p[1]-.02,(p[2]+q[2])/2-.20)],[(0,1,2)],mat('fl'+c,c,.8),solid=.004,smooth=False)
wood=lambda:mat('oak',rough=.45,wood=('#7d4f2d','#b07c4a',(1,9,1)))
if PL=='office':
    wall=mat('wall','#e8dfd3',.9,bump=(90,.12)); box((0,1.85,2),(12,.1,5),wall,b=0); box((0,0,-.05),(9,9,.1),mat('floor',rough=.4,coat=.2,wood=('#8d6a49','#b28d66',(7,.8,1))),b=0); box((0,-1,4.1),(12,7,.1),mat('ceil','#f3eee6',.9),b=0)
    for i in range(42): box((-1.3+i*.062,1.79,.62),(.036,.05,1.24),wood(),b=.004)
    box((0,1.77,1.26),(3,.09,.035),wood(),b=.006)
    board(mat('tv','#17181d',.25,coat=1))
    fr=mat('alu','#3a3f47',.35,metal=.6); box((1.75,1.80,1.6),(1.0,.04,3),mat('day','#b9dcf5',emit=1.5),b=0)
    box((-1.15,1.45,.62),(.95,.42,1.24),mat('cab','#f4efe6',.5),b=.02); box((-1.15,1.42,1.26),(1.0,.52,.04),wood(),b=.01)
    for i in range(7): box((-1.02+i*.062,1.40,1.42),(.05,.2,.28+.03*(i%3)),mat('bk%d'%(i%4),['#682872','#bc3265','#2f7f78','#e2a93b'][i%4],.6),b=.005)
    plant((1.28,1.05,0),1.35,7,'#c7785a'); plant((-1.02,1.2,1.0),.55,3,'#ffffff')
    area((2.2,-1.4,3.2),(1.6,1.6),150,'#ffe2bd',(0,1.5,1.4)); area((-1.9,-2.4,2.6),(2,2),80,'#e6edff',(0,1.5,1.5)); area((0,.2,3.9),(3,1.5),60,'#fff1de',(0,1.2,0)); world('#cfd9e6',.35)
elif PL=='roof':
    sky(['#ffcf8f','#ffb27a','#f59a86','#c98fb0','#7f8fc9','#5c7fc6'],1.0)
    random.seed(9)
    for row,(y,c,k) in enumerate(((30,['#d3a3a8','#dcaea8'],1.),(20,['#c08d97','#b58496','#cc9a96'],.8),(12,['#a9777c','#bd8676','#9a7080'],.55))):
        x=-16
        while x<16:
            w=random.uniform(1.4,3)*k; h=random.uniform(1.2,4.6)*k*(1.35 if row==0 else 1); box((x+w/2,y,h/2),(w*.94,1,h),mat('ci'+c[0]+str(int(x)%len(c)),c[int(x)%len(c)],.9),b=0)
            for i in range(int(w/.35)):
                for j in range(int(h/.45)):
                    if random.random()<.5: box((x+.25+i*.35,y-.52,.35+j*.45),(.13,.02,.2),mat('lit','#ffdf9a',emit=2.2),b=0)
            x+=w
    mq=mat('mq','#ffeedd',.7,emit=.12)
    for mx in(-1.55,): ball((mx,8,1.72),.50,mq,None,(1,1,1.1)); box((mx,8,.8),(1.5,.8,1.75),mq,b=.02); tube([(mx,8,2.2),(mx,8,2.42)],.018,mat('gold','#d9a531',.3,metal=.8)); [(tube([(x,8,0),(x,8,2.15)],[.085,.07],mq),ball((x,8,2.22),.11,mq,None,(1,1,1.3))) for x in(mx-.95,mx+.95)]
    box((0,0,-.05),(10,7,.1),mat('tile','#b5674a',.8,bump=(14,.5)),b=0); br=mat('para','#d9a27c',.9,bump=(40,.4)); box((0,2.1,.5),(10,.22,1.0),br); box((0,2.1,1.03),(10,.34,.08),mat('cope','#f0dfc8',.8),b=.02)
    board(wood(),True); bulbs((-2.2,.8,3.95),(2.2,.8,3.95),16,.18)
    for x,k,p in((-1.32,1.0,'#c7785a'),(1.25,1.15,'#2f7f78'),(-.95,.6,'#e2a93b')): plant((x,1.3,0),k,int(k*20),p)
    area((-3.5,2.5,2.6),(1.5,1.5),260,'#ffb066',(0,1.2,1.4)); area((1.5,-2.6,3),(2.5,2),150,'#ffe0c4',(0,1.7,1.6)); world('#d9a7b0',.55)
elif PL=='class':
    box((0,1.85,2),(12,.1,5),mat('cw','#bfe0d3',.9,bump=(90,.1)),b=0); box((0,1.80,.55),(12,.04,1.1),mat('cw2','#f6efe0',.8),b=0); box((0,1.78,1.12),(12,.05,.05),wood()); box((0,0,-.05),(9,9,.1),mat('floor',rough=.4,coat=.2,wood=('#a5794d','#c99c6a',(7,.8,1))),b=0)
    board(wood()); box((0,1.62,BZ-BH/2-.07),(1.1,.1,.03),wood()); [tube([(x,1.60,BZ-BH/2-.045),(x+.12,1.60,BZ-BH/2-.045)],.012,mat('mk'+c,c,.4)) for x,c in((-.3,'#bc3265'),(-.1,'#2f6fb0'),(.1,'#1f8a4c'))]
    for sx in(-1,1):
        for z in(.02,.45,.88): box((sx*1.32,1.55,z+.42),(.86,.38,.03),wood(),b=.004)
        for x in(-.43,.43): box((sx*1.32+x,1.55,.66),(.03,.38,1.3),wood(),b=.004)
        for z in(.46,.89,1.32):
            x=-.38
            while x<.34:
                w=random.uniform(.035,.07); c=random.choice(['#682872','#bc3265','#2f7f78','#e2a93b','#3e6fb0','#d8603f','#f0e5cf']); h=random.uniform(.22,.33); z0=z-.0; box((sx*1.32+x+w/2,1.50,z0+h/2-.0),(w*.93,.24,h),mat('bk'+c,c,.6),b=.004); x+=w
    ball((1.18,1.35,1.88),.17,mat('globe','#4a9fd0',.25,coat=.6)); [ball((1.18+.12*cos(a),1.35-.13*abs(sin(a)),1.88+.09*sin(a*2)),.07,mat('land','#6fb04f',.5),None,(1,.6,.8)) for a in(.6,1.7,2.7)]; tube([(1.18,1.35,1.60),(1.18,1.35,1.72)],[.10,.02],mat('gold','#d9a531',.3,metal=.8))
    bunting((-2.1,1.5,3.95),(2.1,1.5,3.95),17,.22,['#bc3265','#e2a93b','#2f7f78','#682872','#3e6fb0']); plant((-1.12,1.3,1.02),.55,4,'#e2a93b')
    area((-2.6,-1.2,3),(1.4,2),170,'#fff0d6',(0,1.6,1.4)); area((2,-2.4,2.6),(2,2),80,'#e8f0ff',(0,1.5,1.5)); area((0,.2,3.9),(3,1.5),50,'#ffffff',(0,1.2,0)); world('#dfe8ea',.4)
elif PL=='garden':
    sky(['#dff3ff','#bfe6ff','#8fd0f8','#5fb2ee','#4a9fe6'],1.0); [cloud(x,z,k) for x,z,k in((-7,13,1.9),(6,16.5,2.2),(9,9.5,1.4),(-10,8,1.5))]
    v,f=grid(60,60,lambda u,w:((u-.5)*70,-4+40*w,max(0,(w-.25))*2.6*(1+.5*sin(u*9))-.0),False); mesh('ground',v,f,mat('lawn','#6fae4c',.9,bump=(12,.6))); grass(-1,7,26000)
    v,f=grid(20,20,lambda u,w:((u-.5)*1.0*(1-.35*w)+.9*sin(w*2.2)*0,2.2+9*w,.012+max(0,w-.6)*.35),False); mesh('path',v,f,mat('path','#e2cda4',.95,bump=(30,.5)))
    for x,y,h in((-3.4,6,4.4),(3.5,6.5,4.8),(-6.5,11,6),(6.8,12,6.4),(-1.9,13,5),(2.4,14,5.6)): tree(x,y,h)
    board(wood(),True)
    for i in range(130):
        x=random.choice((-1,1))*random.uniform(.55,2.4); y=random.uniform(1.0,2.6); h=random.uniform(.22,.62); c=random.choice(['#e8447a','#f6b63c','#ffffff','#d8453a','#f58ab0']); tube([(x,y,0),(x+random.uniform(-.05,.05),y,h)],.006,mat('stem','#4b8b35',.6),None,1); [ball((x+.04*cos(a*1.256),y-.01,h+.04*sin(a*1.256)),.026,mat('pt'+c,c,.6),None,(1,.5,1),n=10) for a in range(5)]; ball((x,y-.02,h),.018,mat('mid','#f2c230',.6),n=10)
    for x in(-1.35,1.4): [ball((x+random.uniform(-.3,.3),2.5,random.uniform(.2,.6)),.28,mat('bush','#4f9444',.8,bump=(26,1)),n=24) for _ in range(5)]
    l=D.lights.new('sun','SUN'); l.energy=3.4; l.angle=.05; l.color=rgb('#fff0d0')[:3]; o=link(D.objects.new('sun',l)); o.rotation_euler=(.75,-.45,0); world('#bfe0ff',.75)
elif PL=='dhaba':
    br=[mat('br%d'%i,c,.92,bump=(60,.5)) for i,c in enumerate(('#b5583c','#a34c35','#c46a48','#984630'))]; box((0,1.90,2),(12,.1,5),mat('mort','#d3bfa6',.95),b=0)
    for r in range(46):
        for k in range(-9,10): box((k*.262+(.13 if r%2 else 0),1.84,.05+r*.092),(.248,.06,.078),random.choice(br),b=.006)
    box((0,0,-.05),(9,9,.1),mat('dust','#c9a67c',.95,bump=(20,.5)),b=0); board(mat('grn','#1f6b4a',.45,coat=.4),thick=.075)
    for sx in(-1,1):
        for z in(BZ-BH/2-.04,BZ+BH/2+.04): ball((sx*(BW/2+.04),1.62,z),.06,mat('yel','#f2b632',.4,coat=.5)); [ball((sx*(BW/2+.04)+.055*cos(a*1.047),1.60,z+.055*sin(a*1.047)),.028,mat('red','#d2342c',.4,coat=.5),n=12) for a in range(6)]
    bunting((-2.1,1.4,4.0),(2.1,1.4,4.0),17,.2,['#d2342c','#f2b632','#1f8a5a','#2b6fc0','#e8508a'])
    box((0,1.35,.55),(3.6,.5,1.1),mat('ctr','#2b7f8f',.6,bump=(40,.2))); box((0,1.33,1.13),(3.7,.6,.06),wood(),b=.012)
    for i in range(12): x=-1.65+i*.3; mesh('di',[(x,1.095,.62),(x+.11,1.095,.80),(x,1.095,.98),(x-.11,1.095,.80)],[(0,1,2,3)],mat('dd%d'%(i%3),['#f2b632','#d2342c','#ffffff'][i%3],.5),solid=.006,smooth=False)
    st=mat('steel','#c9ccd2',.22,metal=1); lathe((-.90,1.3,1.16),[(.001,0),(.15,0),(.18,.05),(.17,.16),(.10,.24),(.05,.26),(.03,.30),(.001,.31)],st); tube([(-.75,1.3,1.23),(-.64,1.3,1.32),(-.60,1.3,1.42)],[.035,.022,.018],st); tube([(-1.05,1.3,1.38),(-1.03,1.3,1.56),(-.78,1.3,1.56),(-.75,1.3,1.38)],.012,st)
    for x in(.56,.68,.80): lathe((x,1.22,1.16),[(.001,0),(.026,0),(.034,.09),(.031,.09),(.024,.006),(.001,.006)],mat('gls','#ffffff',.05,trans=1)); lathe((x,1.22,1.168),[(.001,0),(.024,0),(.030,.062),(.001,.062)],mat('chai','#b5713a',.2,coat=.6))
    lathe((1.0,1.3,1.16),[(.001,0),(.08,0),(.09,.05),(.09,.24),(.07,.28),(.001,.29)],mat('jar','#e9f2ee',.1,trans=.7)); [ball((1.0+random.uniform(-.05,.05),1.27,1.2+.04*i),.032,mat('bis','#d9a05a',.8),None,(1,1,.4),n=12) for i in range(5)]
    for x in(-1.28,1.28): lathe((x,1.1,2.7),[(.02,.24),(.05,.22),(.09,.0),(.0,.0)],mat('lamp','#26282d',.35,metal=.5)); ball((x,1.1,2.74),.055,mat('bulb','#ffcf87',emit=26)); tube([(x,1.1,2.9),(x,1.1,4.6)],.005,mat('wire','#2a2420',.7))
    bulbs((-2.2,1.0,3.82),(2.2,1.0,3.82),15,.12,('#ffd28a','#ff8f6a','#8fe0b0'),8)
    area((1.8,-2.2,3.2),(1.8,1.8),170,'#ffd9a8',(0,1.6,1.4)); area((-2,-2.4,2.4),(2,2),70,'#ffe9d2',(0,1.6,1.6)); world('#e8c9a0',.35)
camera((0,-3.35,1.66),(0,.1,1.66),44,2.2,5.0); s.view_settings.exposure=0
s.render.filepath=OUT; bpy.ops.render.render(write_still=True); print('DONE',PL)
