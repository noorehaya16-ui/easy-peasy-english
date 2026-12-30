"""Original big-eyed 3D film-style people. Everything is built here, nothing is copied from stock art.
Animate: p.head.rotation_euler, p.talk(0..1), p.blink(0..1), p.gaze(x,z)."""
from kit import *
MZ=-.56; EZ=-.02; EX=.385; ER=.315
def surf(v,fem=False,op=0.,smile=.6,w=.30):
    """unit-sphere point -> head surface, lip mask, inside-mouth mask"""
    x,y,z=v; X,Y,Z=x,y,z; fr=max(0,-y)
    X*=1.0+.07*G(z+.28,.30)-(.30 if fem else .20)*max(0,-z-.42)**1.0
    Y*=.95 if y<0 else 1.03; Z*=1.0 if z<0 else 1.07; Z-=.05*G(x,.35)*max(0,-z-.6)*fr
    ax=abs(X); fz=Z; d=0
    d-=.13*G(ax-EX,.235)*G(fz-EZ,.215)
    d+=.030*G(ax-.36,.25)*G(fz-.33,.09)
    d+=.055*G(ax-.52,.22)*G(fz+.36,.18)*(.6+.7*smile)
    d+=(.15 if fem else .19)*G(X,.105)*(G(fz+.29,.095) if fz<-.29 else G(fz+.29,.135))+.035*G(ax-.085,.05)*G(fz+.315,.05)+.03*G(X,.07)*G(fz+.08,.2)
    d+=.045*G(X,.17)*G(fz+.93,.12)
    cz=MZ-.02+.17*smile*(X/w)**2; dz=fz-cz; e=max(0,1-(X/w)**2); k=sqrt(e); lip=inn=0
    if fr>.2:
        d+=.035*G(X,.30)*G(dz,.15); d-=.03*G(ax-w-.03,.05)*G(fz-(MZ+.15*smile),.07)
        up,lo=(.050,.066) if fem else (.034,.048); up*=k*(1-.25*G(X,.04)); lo*=k; g=.016
        if e>0:
            if g<=dz<g+up: lip=min(1,(g+up-dz)/.014); d+=.016*sin(pi*(dz-g)/up)
            if -g-lo<dz<=-g: lip=min(1,(g+lo+dz)/.014); d+=.024*sin(pi*(-dz-g)/lo)
        h=.23*op*k
        if e>0 and abs(dz)<g: Z=cz+dz/g*(h*(1. if dz<0 else .30)+.004); d-=.34*min(1,(1-abs(dz)/g)*2.5)*k; inn=1
        elif op>0:
            if dz<0: q=max(0,-dz-g); b=exp(-q/.07); Z-=.23*op*(k*b+.85*G(X,w*1.15)*(1-b))*exp(-q/.38)
            else: Z+=.069*op*k*exp(-(dz-g)/.10)
    Y-=d*min(1,fr/.12)
    return (X,Y,Z),lip,inn,fr
TONE={'light':('#e3b08e','#c4686a','#e8958a'),'tan':('#d39d77','#b0605a','#dc8770'),'deep':('#bd8560','#9c5146','#c97558'),'kid':('#e0a983','#c76a66','#ea9080')}
class Person:
    def __init__(s,name,loc,tone='tan',fem=False,H=.205,hair=('#2a1710','#4a2a1a'),style='quiff',hijab=None,top='#24456f',vest=None,blazer=None,glasses=False,stache=False,stubble=False,rot=0,turn=0,nod=0,tilt=0,gaze=(0,0),op=0,smile=.6,brow=0,open_=1.,arms=None,hands=('rest','rest'),W=1.,seed=3,iris=('#2b1409','#8a4b22')):
        random.seed(seed); s.H=H; s.fem=fem; tn=TONE[tone]
        s.root=link(D.objects.new(name,None)); s.root.location=loc; s.root.rotation_euler=(0,0,rot)
        s.head=link(D.objects.new(name+'_head',None),s.root); s.head.location=(0,-.015,1.29+.95*H); s.head.scale=(H,)*3; s.head.rotation_euler=(nod,tilt,turn)
        s.skinm=mat('sk'+tone,tn[0],.42,sss=.30,attr='Col',bump=(240,.035)); s.skin=mat('skp'+tone,tn[0],.44,sss=.30)
        s.h1=mat('h1'+hair[0],hair[0],.34,sheen=.15); s.h2=mat('h2'+hair[1],hair[1],.30,sheen=.2)
        base,f=grid(280,300,lambda u,w:(sin(pi*w)*cos(2*pi*u+pi/2),sin(pi*w)*sin(2*pi*u+pi/2),-cos(pi*w)))
        R=[surf(v,fem,0,smile) for v in base]; o=mesh(name+'_face',[r[0] for r in R],f,s.skinm,s.head); s.face=o
        c=[rgb(q) for q in tn]; buf=[]
        for (p,lip,inn,fr) in R:
            ch=(.62 if fem else .45)*G(abs(p[0])-.56,.20)*G(p[2]+.33,.17)*(fr>.05)+.42*G(p[0],.11)*G(p[2]+.30,.10)*(fr>.6)+.35*G(abs(p[0])-1.0,.12)*G(p[2]+.1,.2); L=lip*(.9 if fem else .55)
            q=[c[0][i]*(1-ch)+c[2][i]*ch for i in range(3)]; q=[q[i]*(1-L)+c[1][i]*L for i in range(3)]
            sh=.22*G(abs(p[0])-EX,.24)*G(p[2]-EZ,.24)*(fr>.4); q=[q[0]*(1-sh*.6),q[1]*(1-sh),q[2]*(1-sh)]
            if stubble and not lip and fr>.02 and p[2]<-.38: j=.30*min(1,(-.38-p[2])/.18); q=[x*(1-j) for x in q]
            if inn: q=[.05,.008,.008]
            buf+=list(q)+[1]
        a=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',buf)
        o.shape_key_add(name='Basis'); k=o.shape_key_add(name='open'); s.ok=k; k.data.foreach_set('co',[x for v in base for x in surf(v,fem,1.,smile)[0]])
        yl=surf((0,-sqrt(1-MZ*MZ),MZ-.10),fem,0,smile)[0][1]; tm=mat('teeth','#f7f3ea',.22,coat=.6)
        v,fc=grid(40,8,lambda u,w:(.235*sin((u-.5)*2.6),yl+.19-.115*cos((u-.5)*2.6),MZ+.085-.105*w+.13*smile*((u-.5)*1.7)**2),False); s.teeth=mesh('teeth',v,fc,tm,s.head,solid=.02)
        s.tongue=ball((0,yl+.17,MZ-.17),.13,mat('tongue','#c25a58',.35,sss=.3),s.head,(1.15,.9,.42))
        # eyes
        ew=mat('eyewhite','#f6f2ee',.08,coat=1,sss=.1); lash=mat('lash','#140a07',.5); s.lids=[]; s.eyes=[]
        ir=mat('iris'+iris[0],'#ffffff',.25,coat=1,attr='Col'); ci,co=[rgb(q) for q in iris]
        ey=surf((EX,-sqrt(1-EX*EX),EZ),fem)[0][1]+ER-.150
        for sx in(-1,1):
            g=link(D.objects.new('eye',None),s.head); g.location=(sx*EX,ey,EZ); g.rotation_euler=(0,0,sx*.10); b=ball((0,0,0),ER,ew,g,n=48); s.eyes.append(b); b['sx']=sx
            def cap(ang,rr,m,colf=None):
                v,f=grid(48,14,lambda u,w:(rr*sin(ang*w)*cos(2*pi*u),-rr*cos(ang*w),rr*sin(ang*w)*sin(2*pi*u))); q=mesh('iris',v,f,m,b)
                if colf: A=q.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); A.data.foreach_set('color',[x for p in v for x in colf(p)])
                return q
            def ic(p):
                r=sqrt(p[0]**2+p[2]**2)/(ER*sin(.68)); a=math.atan2(p[2],p[0]); m=max(0,1-abs(r-.68)/.36)*(.55-.55*sin(a))*(.8+.2*sin(a*31)); m=min(1,m+.12); q=[ci[i]*(1-m)+co[i]*m for i in range(3)]
                if r>.90: q=[x*max(.12,1-(r-.90)*9) for x in q]
                return q+[1]
            cap(.68,ER*1.006,ir,ic); cap(.34,ER*1.012,mat('pupil','#040202',.1,coat=1))
            gl=mat('glint','#ffffff',.2,emit=4); ball((.075,-ER*.955,.085),.034,gl,g,(1,.25,1.15)); ball((-.06,-ER*.985,-.075),.013,gl,g,(1,.25,1))
            for up in(1,0):
                th=(.80*open_+.04) if up else -.68; r=ER*1.045; L=link(D.objects.new('lid',None),g)
                def lp(u,w,up=up,th=th): an=pi*u; el=th+((1.9-th) if up else -(1.9+th))*w; return (r*cos(an),-r*sin(an)*cos(el),r*sin(an)*sin(el))
                v,q=grid(48,18,lp,False); mesh('lid',v,q,s.skin,L,solid=.010,sub=1)
                if up:
                    s.lids.append((L,th+.58)); ed=lambda u,d=0,rr=r*1.055,th=th:(rr*cos(pi*u),-rr*sin(pi*u)*cos(th-d),rr*sin(pi*u)*sin(th-d)); T=.022 if fem else .015
                    tube([ed(u) for u in[.08,.2,.35,.5,.65,.8,.92]],[T*.4,T*.9,T,T,T,T*.9,T*.4],lash,L,3)
                    tube([tuple(q*1.02 for q in ed(u,-.26)) for u in[.14,.3,.5,.7,.86]],[.002,.006,.007,.006,.002],s.skin,L,2)
                    if fem:
                        for i in range(9):
                            u=.10+.045*i; u=u if sx>0 else 1-u; p=Vector(ed(u)); n=Vector((p.x,p.y,0)).normalized(); l=.105-.007*i; tube([p,p+n*l*.6+Vector((sx*.02,0,.012)),p+n*l*.9+Vector((sx*.045,0,.055))],[.0085,.006,.001],lash,L,2)
            # brows
            L=[]; bt=.034 if fem else .056
            for i in range(110):
                q=random.random(); X=.13+.50*q; Zb=.365+.05*brow+.085*sin(pi*min(1,q*.92+.12))-.05*q-.06*max(0,-brow)*(1-q); th=bt*(.65+.6*sin(pi*min(1,q+.25)))*(1-.55*q**3); o_=random.uniform(-.5,.5)*th*1.1
                v=Vector((sx*X,-sqrt(max(.05,1-X*X-Zb*Zb*.85)),Zb+o_)); p=Vector(surf(v.normalized(),fem)[0]); p.z=Zb+o_; dr=Vector((sx*.10,.045*X,.03*(1-2.1*q)-o_*.5)); L.append(([p+Vector((0,.012,0)),p+dr*.5+Vector((0,-.022,0)),p+dr+Vector((0,-.004,0))],[.010,.010,.002]))
            strands(L,s.h1,s.head)
            if not hijab:
                e=link(D.objects.new('ear',None),s.head); e.location=(sx*1.0,.10,-.12); e.rotation_euler=(0,sx*.20,sx*-.5); ball((0,0,0),.21,s.skin,e,(.34,.72,1.08)); ball((sx*.035,-.045,.0),.13,mat('earin'+tone,tn[2],.5,sss=.3),e,(.34,.62,1.05)); tube([(sx*.03,.08+.0,-.13),(sx*.055,.135,.05),(sx*.05,.05,.20),(sx*.045,-.09,.17)],[.02,.032,.030,.012],s.skin,e,4)
        if hijab: s.scarf(*hijab)
        else: s.hair(style)
        if stache:
            L=[]
            for i in range(420):
                q=random.uniform(-1,1); X=.29*q; z=-.435-.05*abs(q)**1.6+random.uniform(-.034,.022)*(1-.5*abs(q)); p=Vector(surf(Vector((X,-sqrt(1-X*X-z*z),z)),fem)[0]); dr=Vector((q*.11,.02*abs(q),-.055)); L.append(([p,p+dr*.5+Vector((0,-.035,0)),p+dr+Vector((0,-.012,0))],[.010,.010,.002]))
            strands(L,s.h1,s.head)
        if glasses:
            gm=mat('frame','#1d1512',.2,coat=1); y=ey-ER-.10
            for sx in(-1,1): tube([(sx*EX*1.02+.345*cos(t*pi/8),y+.09*abs(cos(t*pi/8))**2*(1 if cos(t*pi/8)*sx>0 else .1),EZ-.0+.315*sin(t*pi/8)) for t in range(17)],.024,gm,s.head,4); tube([(sx*.73,y+.10,EZ+.06),(sx*.96,-.42,EZ+.06),(sx*1.06,.06,EZ+.05)],.020,gm,s.head,3)
            tube([(-.075,y,EZ+.05),(0,y-.025,EZ+.085),(.075,y,EZ+.05)],.022,gm,s.head,3)
        s.talk(op); s.gaze(*gaze); s.dress(top,vest,blazer,hijab,arms,hands,W)
    def talk(s,o): s.ok.value=o; s.teeth.hide_render=s.tongue.hide_render=o<.06; s.tongue.location.z=MZ-.02-.20*o
    def blink(s,b):
        for L,a in s.lids: L.rotation_euler=(a*b,0,0)
    def gaze(s,x,z):
        for e in s.eyes: e.rotation_euler=(z,0,x)
    def hair(s,style):
        A,B=[],[]; n=520
        for i in range(n):
            y=1-2*(i+.5)/n; r=sqrt(1-y*y); t=i*2.399963; v=Vector((cos(t)*r,sin(t)*r,y)); fr=-v.y; ax=abs(v.x)
            line=.66-.10*ax if fr>.30 else (.18 if v.y<.12 else -.50)
            if ax>.86 and -.10<v.y<.22 and v.z<.16: continue
            if v.z<line: continue
            p=Vector(surf(v,s.fem)[0]); nr=v.copy(); topz=min(1,max(0,(v.z-.35)/.3))
            if style=='quiff': tgt=Vector((.75,.35-.25*fr,.55)) if v.x>-.30 else Vector((-.6,.5,-.2)); lift,ln=.30+.16*max(0,fr),.50
            elif style=='part': tgt=Vector((1.0,.30,.05)) if v.x>-.35 else Vector((-.7,.45,-.7)); lift,ln=.13,.46
            else: tgt=Vector((random.uniform(-1,1),random.uniform(-1,1),random.uniform(-.2,.6))); lift,ln=.26,.30
            tgt=tgt*topz+Vector((v.x*.1,.45,-1))*(1-topz); lift=lift*topz+.075*(1-topz); ln=ln*topz+.24*(1-topz)
            tn=(tgt-nr*tgt.dot(nr)); tn.normalize(); sd=nr.cross(tn); ln*=random.uniform(.85,1.2); sw=random.uniform(-.10,.10)
            g=[p-nr*.03,p+nr*lift*.62+tn*ln*.22,p+nr*lift+tn*ln*.68+sd*sw*.5,p+nr*lift*.62+tn*ln*1.18+sd*sw]
            wr=.105; m=44
            for j in range(m):
                a=random.uniform(0,2*pi); q=sqrt(random.random())*wr; of=sd*cos(a)*q+nr*sin(a)*q*.55; jt=random.uniform(.88,1.08)
                (B if random.random()<.24 else A).append(([g[0]+of*.9,g[1]+of,g[2]+of*.72,g[3]*jt+g[2]*(1-jt)+of*.20],[.008,.0095,.008,.001]))
        strands(A,s.h1,s.head); strands(B,s.h2,s.head)
        b,f=grid(80,60,lambda u,w:(sin(pi*w)*cos(2*pi*u),sin(pi*w)*sin(2*pi*u),-cos(pi*w)))
        ok=lambda q:q[2]>((.74-.1*abs(q[0])) if -q[1]>.30 else (.26 if q[1]<.12 else -.44)) and not(abs(q[0])>.86 and q[2]<.2 and q[1]<.22)
        mesh('cap',[tuple(Vector(surf(q,s.fem)[0])*1.035) for q in b],[q for q in f if all(ok(b[k]) for k in q)],s.h1,s.head)
    def scarf(s,col,under):
        def shell(scale,a0,m,rim,puff):
            def pt(u,w):
                t=2*pi*u; e=a0*(1.0+.05*sin(t)-.02*cos(2*t)); a=e+(pi-e)*w; v=(sin(a)*cos(t),-cos(a),sin(a)*sin(t)); v=(v[0],v[1],v[2]); p=Vector(surf(v,True)[0] if v[1]>-.05 or w<.0 else v)
                if v[1]<=-.05: q=Vector(surf(v,True)[0]); p=q*.0+Vector((q.x,min(q.y,-abs(v[1])*.95),q.z))
                k=scale+puff*min(1,w*5)+puff*.8*max(0,v[2])*min(1,w*3)+.010*sin(9*a+2.2*sin(t))*min(1,w*4)*(v[2]>-.3); return tuple(p*k)
            v,f=grid(140,60,pt); mesh('scarf',v,f,m,s.head,solid=.02,sub=1); tube([pt(i/28,.004) for i in range(29)],rim,m,s.head,4)
        shell(1.02,.985,mat('under'+under,under,.7,sheen=.3),.022,.0); shell(1.055,1.075,mat('hj'+col,col,.78,sheen=.45,bump=(380,.08)),.036,.055)
        m=mat('hj'+col)
        def dr(u,w):
            t=2*pi*u; fr=max(0,-sin(t)); bl=min(1,w*2.2); r=(.70+.10*bl)+w**1.8*.50; fold=.045*sin(w*17+cos(t-.7)*3.2)*bl*(1-.4*w)+.05*w*sin(t*6+w*3); z=-.72-.62*w-.62*w*w*(.35+1.05*fr*(1+.35*cos(t+pi*.62))); return ((r+fold)*cos(t)*1.16,(r+fold)*sin(t)*(.96-.06*w)-.02-.06*fr*bl,z-.10+.10*max(0,1-w*4))
        v,f=grid(170,70,dr); mesh('drape',v,f,m,s.head,solid=.022,sub=1)
        tube([(-.62,-.50,-.62),(-.30,-.86,-.93),(.10,-.98,-1.10),(.50,-.80,-1.05),(.80,-.35,-.85)],[.05,.085,.10,.085,.05],m,s.head,6)
    def dress(s,top,vest,blazer,hijab,arms,hands,W):
        r=s.root; cl=mat('cl'+top,top,.78,sheen=.3,bump=(34,.35)); sl=cl
        tube([(0,-.012,1.10),(0,-.004,1.19),(0,.0,1.25),(0,.005,1.36)],[.098,.078,.057,.054],s.skin,r)
        P=[(.34,.172,.135),(.52,.160,.124),(.66,.152,.114),(.82,.150,.112),(.96,.160,.116),(1.07,.170,.114),(1.145,.166,.100),(1.195,.130,.082),(1.225,.078,.066)]
        def tp(t,w,k1=1.):
            k=min(w,.9999)*(len(P)-1); i=int(k); q=k-i; q=q*q*(3-2*q)*.5+q*.5; z,a,b=[P[i][j]*(1-q)+P[i+1][j]*q for j in range(3)]; c,s_=cos(t),sin(t); wr=.0045*sin(z*58+c*6+2*s_)*max(0,min(1,(1.02-z)*5))+.003*sin(z*30-c*11); return ((a*W*k1+wr)*math.copysign(abs(c)**.86,c),(b*k1+wr)*math.copysign(abs(s_)**.92,s_),z)
        v,f=grid(110,64,lambda u,w:tp(2*pi*u,w)); mesh('torso',v,f,cl,r,sub=1)
        tr=mat('trouser','#e9e3d6' if not vest else '#2c303a',.85,sheen=.2,bump=(60,.3)); [tube([(x*.075,0,.50),(x*.080,-.012,.28),(x*.080,0,-.22)],[.080,.070,.062],tr,r) for x in(-1,1)]
        def coat(col,open0,k1,vz,top_=1.,rough=.8):
            m=mat('co'+col,col,rough,sheen=.3,bump=(150,.25))
            def pt(u,w): z=P[0][0]+(P[-1][0]-P[0][0])*w; g=open0+max(0,z-vz)*3.4; g=min(g,1.15); t=1.5*pi+g+(2*pi-2*g)*u; return tp(t,w*top_,k1)
            v,f=grid(130,60,pt,False); mesh('coat',v,f,m,r,solid=.010,sub=1); return m
        if vest: coat(vest,.012,1.07,.98,.985)
        if blazer:
            sl=coat(blazer,.05,1.08,.86,.99)
            if not hijab:
                for sx in(-1,1): mesh('lapel',[(sx*.018,-.128,.88),(sx*.075,-.140,1.02),(sx*.115,-.120,1.09),(sx*.085,-.118,1.12),(sx*.105,-.085,1.165),(sx*.062,-.070,1.215),(sx*.050,-.108,1.12),(sx*.030,-.124,1.0)],[(0,1,7),(1,2,6,7),(2,3,6),(3,4,5,6)],sl,r,smooth=False,solid=.008,bevel=.003)
        if not hijab:
            def co(u,w):
                a=1.5*pi+.16+(2*pi-.32)*u; fr=max(0,-sin(a)); tip=G(min(u,1-u),.055); rr=.064+.026*w+.012*tip*w; z=1.275-.018*fr-w*(.050+.045*tip+.012*fr)+.012*sin(pi*w); return (rr*cos(a)*1.06,rr*sin(a)*1.02-.004-.014*tip*w,z)
            v,f=grid(80,10,co,False); mesh('collar',v,f,cl,r,solid=.006,sub=1)
        if not hijab:
            for z in(1.13,1.03,.93,.83,.73):
                p=tp(1.5*pi,0); 
                # find the front at this height
                b=min((abs(tp(1.5*pi,i/200)[2]-z),i) for i in range(200))[1]; p=tp(1.5*pi,b/200); ball((0,p[1]-(.004 if not vest or z>1.0 else .014),z),.0075,mat('button','#f4efe6',.25,coat=.7),r,(1,.45,1))
        for (el,wr),h,sx in zip(arms or [((.24,-.10,.92),(.14,-.34,.84)),((-.24,-.10,.92),(-.14,-.34,.84))],hands,(1,-1)):
            sh=Vector((sx*.142*W,.0,1.118)); el=Vector(el); wr=Vector(wr); mid=sh.lerp(el,.5)+Vector((sx*.008,0,.005))
            pts=[sh+Vector((-sx*.05,0,.012)),sh+Vector((sx*.012,0,-.012)),mid,el,el.lerp(wr,.5),el.lerp(wr,.92)]
            tube(pts,[.050,.058,.050,.047,.043,.040],sl,r,8); tube([el.lerp(wr,.875),el.lerp(wr,.945)],[.0425,.0425],sl,r,8)
            for q,rr in((.80,.049),(.93,.049)): c=sh.lerp(el,q); tube([c-(el-sh).normalized()*.008,c+(el-sh).normalized()*.008],[rr,rr*1.0],sl,r,8)
            tube([el.lerp(wr,.90),wr],[.026,.022],s.skin,r); s.hand(wr,(wr-el).normalized(),h,sx)
    def hand(s,wr,d,kind,sx):
        g=link(D.objects.new('hand',None),s.root); g.location=wr; up=Vector((0,-1,0)) if kind!='rest' else Vector((0,0,-1)); z=d; x=up.cross(z).normalized(); y=z.cross(x); g.rotation_euler=Matrix((x,y,z)).transposed().to_euler(); g.scale=(.98,)*3
        ball((0,0,.036),.036,s.skin,g,(1.02,.56,1.2)); curl={'rest':.32,'point':1.5,'open':.12,'fist':1.6}[kind]; sd=1 if kind!='rest' else -1
        for i in range(4):
            c=curl if not(kind=='point' and i==(0 if sx*sd<0 else 3)) else .04; L=[.027,.031,.030,.023][i if sx*sd<0 else 3-i]; p=Vector(((i-1.5)*.0168,0,.068)); a=0; pts=[p-Vector((0,0,.018)),p.copy()]; sp=(i-1.5)*(.13 if kind=='open' else .04)
            for k in range(3): a+=c*(.8 if k==0 else .95); p=p+Vector((sin(sp)*L,sin(a)*L,cos(a)*L))*[1,.75,.62][k]; pts.append(p.copy())
            tube(pts,[.0112,.0112,.0106,.0100,.0084],s.skin,g,5)
        t=-1 if sx*sd<0 else 1; tube([(t*.018,0,.014),(t*.038,.006,.036),(t*(.050 if kind=='open' else .040),.014,.058),(t*(.058 if kind=='open' else .030),.020,.078)],[.0145,.0138,.0120,.0095],s.skin,g,5)
