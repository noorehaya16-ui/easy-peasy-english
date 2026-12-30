"""3D film-style people, props and materials for Easy Peasy English reels (Blender, no outside models)."""
import bpy, math, random
from mathutils import Vector, Matrix
from math import sin, cos, pi, exp, sqrt
D=bpy.data
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def rgb(h):
    h=h.lstrip('#'); f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4); return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))+(1,)
_m={}
def mat(name,col='#ffffff',rough=.5,metal=0,sss=0,coat=0,sheen=0,bump=None,emit=0,trans=0,attr=None,wood=None):
    if name in _m: return _m[name]
    m=D.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links
    b=next(x for x in n if x.type=='BSDF_PRINCIPLED') if any(x.type=='BSDF_PRINCIPLED' for x in n) else n.new('ShaderNodeBsdfPrincipled')
    if not any(x.type=='OUTPUT_MATERIAL' for x in n):
        o=n.new('ShaderNodeOutputMaterial'); l.new(b.outputs[0],o.inputs[0])
    I=b.inputs; I['Base Color'].default_value=rgb(col); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal
    if sss: I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(1,.35,.2); I['Subsurface Scale'].default_value=.02
    if coat: I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.05
    if sheen: I['Sheen Weight'].default_value=sheen
    if trans: I['Transmission Weight'].default_value=trans
    if emit: I['Emission Color'].default_value=rgb(col); I['Emission Strength'].default_value=emit
    if attr:
        a=n.new('ShaderNodeAttribute'); a.attribute_name=attr; l.new(a.outputs['Color'],I['Base Color'])
    tc=n.new('ShaderNodeTexCoord')
    if wood:
        mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=wood[2]; l.new(tc.outputs['Object'],mp.inputs[0])
        no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=3; no.inputs['Detail'].default_value=9; no.inputs['Distortion'].default_value=1.2; l.new(mp.outputs[0],no.inputs['Vector'])
        r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.68; r.color_ramp.elements[0].color=rgb(wood[0]); r.color_ramp.elements[1].color=rgb(wood[1]); l.new(no.outputs[0],r.inputs[0]); l.new(r.outputs[0],I['Base Color'])
    if bump:
        no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=bump[0]; no.inputs['Detail'].default_value=6; l.new(tc.outputs['Object'],no.inputs['Vector'])
        bu=n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump[1]; bu.inputs['Distance'].default_value=.01; l.new(no.outputs[0],bu.inputs['Height']); l.new(bu.outputs[0],I['Normal'])
    _m[name]=m; return m
def link(o,parent=None,m=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent=parent
    if m: o.data.materials.append(m)
    return o
def mesh(name,vs,fs,m=None,parent=None,smooth=True,sub=0,bevel=0,solid=0):
    me=D.meshes.new(name); me.from_pydata(vs,[],fs); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=link(D.objects.new(name,me),parent,m)
    if solid: x=o.modifiers.new('s','SOLIDIFY'); x.thickness=solid; x.offset=1
    if bevel: x=o.modifiers.new('b','BEVEL'); x.width=bevel; x.segments=4; x.limit_method='ANGLE'
    if sub: x=o.modifiers.new('u','SUBSURF'); x.levels=x.render_levels=sub
    return o
def grid(nu,nv,f,close=True):
    vs=[f(i/nu,j/nv) for j in range(nv+1) for i in range(nu+(0 if close else 1))]; w=nu if close else nu+1; fs=[]
    for j in range(nv):
        for i in range(nu):
            a=j*w+i; b=j*w+(i+1)%w; fs.append((a,b,b+w,a+w))
    return vs,fs
def ball(p,r,m,parent=None,s=(1,1,1),rot=(0,0,0),n=32):
    v,f=grid(n,n//2,lambda u,w:(r*s[0]*sin(pi*w)*cos(2*pi*u),r*s[1]*sin(pi*w)*sin(2*pi*u),-r*s[2]*cos(pi*w))); o=mesh('ball',v,f,m,parent); o.location=p; o.rotation_euler=rot; return o
def box(p,s,m,parent=None,b=.01,rot=(0,0,0)):
    x,y,z=[a/2 for a in s]; v=[(a*x,c*y,d*z) for d in(-1,1) for c in(-1,1) for a in(-1,1)]
    o=mesh('box',v,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],m,parent,smooth=b>0,bevel=b); o.location=p; o.rotation_euler=rot; return o
def lathe(p,prof,m,parent=None,n=48,sub=1):
    v,f=grid(n,len(prof)-1,lambda u,w:(prof[round(w*(len(prof)-1))][0]*cos(2*pi*u),prof[round(w*(len(prof)-1))][0]*sin(2*pi*u),prof[round(w*(len(prof)-1))][1])); o=mesh('lathe',v,f,m,parent,sub=sub); o.location=p; return o
def tube(pts,rad,m,parent=None,res=6,flat=1):
    """Smooth tube through pts; rad is one radius or one per point."""
    c=D.curves.new('tube','CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=res; c.use_fill_caps=True; c.resolution_u=8
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1); R=rad if isinstance(rad,(list,tuple)) else [rad]*len(pts)
    for b,p,r in zip(s.bezier_points,pts,R): b.co=p; b.radius=r; b.handle_left_type=b.handle_right_type='AUTO'
    return link(D.objects.new('tube',c),parent,m)
def strands(list_,m,parent=None,res=1):
    c=D.curves.new('hair','CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=res; c.resolution_u=4
    for pts,R in list_:
        s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
        for b,p,r in zip(s.bezier_points,pts,R): b.co=p; b.radius=r; b.handle_left_type=b.handle_right_type='AUTO'
    return link(D.objects.new('hair',c),parent,m)
G=lambda d,s:exp(-(d/s)**2)
MZ=-.50
def face_pt(v,fem=False,op=0.,smile=.5,jaw=1.):
    """unit-sphere point -> head surface, lip mask, inner-mouth mask"""
    x,y,z=v; X,Y,Z=x,y,z
    front=max(0,-y)
    if z<0: X*=1-(.30 if fem else .22*jaw)*(-z)**1.6; Y*=1-.10*(-z)**1.5
    Z*=1.13 if z<0 else 1.06; Y*=.97 if y<0 else 1.02
    fz=Z; ax=abs(X); d=0
    d-=.095*G(ax-.36,.20)*G(fz-.09,.17)                      # eye sockets
    d+=.035*G(ax-.36,.25)*G(fz-.36,.10)                      # brow
    d+=.06*G(ax-.50,.22)*G(fz+.24,.22)*(1+.5*smile)          # cheeks
    n=.20 if fem else .25
    d+=n*G(X,.095+.03*max(0,-fz))*(G(fz+.17,.12) if fz<-.17 else G(fz+.17,.27)); d+=.06*G(ax-.10,.055)*G(fz+.215,.055)
    d+=.05*G(X,.20)*G(fz+.92,.14)                            # chin
    w=.27+.05*smile; cz=MZ+.10*smile*(X/w)**2-.02; dz=fz-cz; e=max(0,1-(X/w)**2); lip=inn=0
    if front>.2:
        d+=.055*G(X,.30)*G(dz,.16)
        k=sqrt(e); up=.062*k*(1-.28*G(X,.05)); lo=.078*k
        if e>0:
            if 0<=dz<up*1.25: lip=min(1,(up*1.25-dz)/.02); d+=.030*sin(pi*min(1,dz/(up*1.25)))
            if -lo*1.25<dz<0: lip=min(1,(lo*1.25+dz)/.02); d+=.040*sin(pi*min(1,-dz/(lo*1.25)))
        d-=.03*G(dz,.012)*(1 if e>0 else 0)
        h=.17*op*k; g=.018
        if op>0 and e>0 and abs(dz)<g: Z=cz+dz/g*h*(1.0 if dz<0 else .35); d-=.30*min(1,(1-abs(dz)/g)*3)*k; inn=1; lip=0
        elif op>0: s=G(max(0,ax-w*.6),.25); Z+=(-h if e>0 and dz<0 else 0)*exp(-max(0,-dz-g)/.45) if dz<0 else h*.35*exp(-(dz-g)/.12)
        if op>0 and dz<0 and e<=0: Z-=.05*op*exp(-abs(dz)/.4)*G(ax-w,.2)
    Y-=d*(1 if front>.05 else front/.05)
    return (X,Y,Z),lip,inn,front
SK={'a':('#cf9f7e','#a9584f','#c98570'),'b':('#deb294','#b85f62','#de9a8a'),'c':('#c0906c','#935347','#b97a60'),'k':('#dba47c','#bd6260','#e0897a')}
class Person:
    """faces -Y. Head unit H. Parts hang from .head (turn it to look around)."""
    def __init__(s,name,loc,skin='a',fem=False,H=.165,hair='#1b1210',top='#1f3a63',hijab=None,style='side',beard=0,stache=0,glasses=False,look=(0,0),op=0,smile=.6,brow=0,lid=.42,arms=None,hands=('rest','rest'),vest=None,seed=3,rot=0,jaw=1,collar=True,width=1):
        random.seed(seed); s.n=name; s.H=H; sk=SK[skin]
        s.root=link(D.objects.new(name,None)); s.root.location=loc; s.root.rotation_euler=(0,0,rot)
        s.head=link(D.objects.new(name+'_head',None),s.root); s.head.location=(0,-.02,1.50); s.head.scale=(H,H,H); s.head.rotation_euler=(look[1],0,look[0])
        skinm=mat('skin'+skin,sk[0],.46,sss=.22,attr='Col',bump=(260,.05)); s.skin=mat('skinp'+skin,sk[0],.48,sss=.22); s.hairm=mat('hair'+hair,hair,.38,sheen=.2)
        nu,nv=220,260; base,f=grid(nu,nv,lambda u,w:(sin(pi*w)*cos(2*pi*u),sin(pi*w)*sin(2*pi*u),-cos(pi*w)))
        R=[face_pt(v,fem,op,smile,jaw) for v in base]; o=mesh(name+'_face',[r[0] for r in R],f,skinm,s.head)
        c0,c1,c2=[rgb(q) for q in sk]; a=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); buf=[]
        for (p,lip,inn,fr) in R:
            ch=.55*G(abs(p[0])-.52,.2)*G(p[2]+.22,.2)*(fr>.1)+.35*G(p[0],.1)*G(p[2]+.2,.12)*(fr>.6); L=lip*(.95 if fem else .6)
            q=[c0[i]*(1-ch)+c2[i]*ch for i in range(3)]; q=[q[i]*(1-L)+c1[i]*L for i in range(3)]
            if beard and p[2]<-.28 and not lip and not(fr>.75 and p[2]>-.42 and abs(p[0])<.3): q=[x*.45 for x in q]
            if inn: q=[.035,.006,.006]
            buf+=q+[1]
        a.data.foreach_set('color',buf); s.face=o
        if op>.15: ball((0,-.80,MZ+.02),.16,mat('teeth','#f4efe6',.25,coat=.5),s.head,(1.15,.5,.28)); ball((0,-.74,MZ-.13*op-.02),.15,mat('tongue','#b84a4a',.4,sss=.2),s.head,(1,.7,.35))
        ew=mat('eyew','#f3f0ec',.12,coat=1); iris=mat('iris','#4a2713',.2,coat=1); pup=mat('pupil','#050303',.1,coat=1); lash=mat('lash','#120a08',.6)
        for sx in(-1,1):
            g=link(D.objects.new('eye',None),s.head); g.location=(sx*.355,-.735,.095); ball((0,0,0),.205,ew,g)
            ex,ez=look[0]*-.0,0; ball((sx*-.008,-.088,-.005),.128,iris,g,(1,1,1)); ball((sx*-.008,-.158,-.005),.066,pup,g,(1,1,1)); ball((.045,-.214,.05),.018,mat('glint','#ffffff',.2,emit=2.5),g)
            tilt=lid
            for up in(1,0):
                th=(.60-lid*.9) if up else -.62
                def lp(u,w,up=up,th=th): # spherical shell swept from the lid edge
                    an=pi*u; el=(th+(1.75-th)*w) if up else (-1.75+(th+1.75)*w); el+=(-.30*(cos(an))**2 if up else .16*(cos(an))**2); r=.222
                    return (r*cos(an),-r*sin(an)*cos(el),r*(sin(an)*sin(el)+(.0)))
                v,q=grid(36,14,lp,False); mesh('lid',v,q,s.skin,g,solid=.012)
                if up: tube([(.225*cos(pi*u),-.226*sin(pi*u)*cos(th-.30*cos(pi*u)**2)-.006,.226*sin(pi*u)*sin(th-.30*cos(pi*u)**2)) for u in[.06,.2,.35,.5,.65,.8,.94]],[.006,.014,.018,.018,.018,.014,.006] if not fem else [.012,.022,.026,.026,.026,.022,.012],lash,g,2)
            bz=.40+brow*.06; bt=.030 if fem else .046
            pts=[(sx*(.13+.115*i),-.90+.028*i*i-.004*i,bz+[-.035,.015,.045,.035,-.03][i]+(.05*brow*(1-i/2) if brow<0 else 0)) for i in range(5)]
            strands([([Vector(p)+Vector((random.uniform(-.02,.02),-.005,random.uniform(-bt,bt)*.55)) for p in pts],[.006]+[bt*.35]*3+[.003]) for _ in range(9)],s.hairm,s.head)
            if not hijab: ball((sx*.985,.06,-.02),.2,s.skin,s.head,(.35,.75,1.15),(0,sx*.25,sx*-.35)); ball((sx*1.03,.0,-.01),.12,mat('earin'+skin,sk[2],.5,sss=.2),s.head,(.3,.6,1.1),(0,sx*.25,sx*-.35))
        if hijab: s.scarf(hijab)
        else: s.do_hair(style,fem)
        if beard or stache: s.do_beard(beard,stache)
        if glasses:
            gm=mat('frame','#1a1412',.25,coat=1)
            for sx in(-1,1):
                tube([(sx*.36+.27*cos(t*pi/6),-1.0+.05*abs(cos(t*pi/6)),.08+.23*sin(t*pi/6)) for t in range(13)],.018,gm,s.head,3); tube([(sx*.63,-.95,.1),(sx*.95,-.5,.12),(sx*1.02,.05,.08)],.016,gm,s.head,3)
            tube([(-.09,-1.0,.12),(0,-1.04,.15),(.09,-1.0,.12)],.018,gm,s.head,3)
        s.body(top,vest,arms or [((.30,-.10,1.0),(.26,-.36,.86)),((-.30,-.10,1.0),(-.26,-.36,.86))],hands,collar,hijab,width)
    def do_hair(s,style,fem):
        L=[]; n=2300
        for i in range(n):
            y=1-2*(i+.5)/n; r=sqrt(1-y*y); t=i*2.399963; v=Vector((cos(t)*r,sin(t)*r,y)); fr=-v.y
            line=.60+.05*sin(v.x*9) if fr>.15 else (-.35 if v.y>.1 else .10)
            if v.z<line or (abs(v.x)>.8 and v.z<.12 and v.y<.25): continue
            p=Vector(face_pt(v)[0]); nrm=v.copy(); tgt=Vector((.55+.5*(v.x>-.35)-(1.5 if v.x<-.35 else 0),.55,.12 if v.z>.5 else -.9)) if style=='side' else Vector((v.x*.4,.95,.15 if v.z>.5 else -.9))
            tan=(tgt-nrm*tgt.dot(nrm)); tan.normalize(); ln=(.34 if v.z>.45 else .2)*random.uniform(.8,1.2); lift=(.20 if v.z>.45 and fr>0 else .09)*(1 if style=='side' else .55)
            j=Vector([random.uniform(-.05,.05) for _ in range(3)])
            L.append(([p-nrm*.03,p+nrm*lift*.75+tan*ln*.35+j*.5,p+nrm*lift+tan*ln*.75+j,p+nrm*lift*.45+tan*ln*1.15+j*1.4],[.034,.044,.034,.002]))
        strands(L,s.hairm,s.head)
        v,f=grid(64,40,lambda u,w:(0,0,0)); base,f=grid(64,40,lambda u,w:(sin(pi*w)*cos(2*pi*u),sin(pi*w)*sin(2*pi*u),-cos(pi*w)))
        keep=[q for q in f if all((base[k][2]>(.62 if -base[k][1]>.15 else (-.3 if base[k][1]>.1 else .14))) for k in q)]
        mesh('cap',[tuple(Vector(face_pt(b)[0])*1.03) for b in base],keep,s.hairm,s.head)
    def do_beard(s,beard,stache):
        L=[]
        for i in range(5200):
            y=1-2*(i+.5)/5200; r=sqrt(1-y*y); t=i*2.399963; v=(cos(t)*r,sin(t)*r,y); p,lip,inn,fr=face_pt(v); 
            if fr<.05: continue
            x,_,z=p; ax=abs(x); ms=stache and -.44<z<-.33 and ax<.33 and fr>.5; bd=beard and (z<-.62 or (ax>.42 and z<-.30-.4*max(0,.8-ax)) or (ax>.62 and z<.0)) and fr>.08
            if not(ms or bd): continue
            p=Vector(p); d=Vector((x*(1.2 if ms else .25),-.10,-.9 if bd else -.35)).normalized()*(.09 if bd else .13)*random.uniform(.7,1.2)
            L.append(([p,p+Vector((0,-.025,0))+d*.5,p+d],[.012,.011,.002]))
        strands(L,s.hairm,s.head)
    def scarf(s,col):
        m=mat('hijab'+col,col,.82,sheen=.5,bump=(420,.10)); base,f=grid(120,90,lambda u,w:(sin(pi*w)*cos(2*pi*u),sin(pi*w)*sin(2*pi*u),-cos(pi*w)))
        ov=lambda b:(b[0]/.80)**2+((b[2]+.13)/.80)**2
        def pt(b):
            p=Vector(face_pt(b,True)[0]) if b[1]>0 else Vector((b[0],b[1]*.99,b[2]*1.08)); k=1.10+.012*sin(b[2]*26+b[0]*7)*(b[2]<.7)+.05*max(0,b[2])*(b[1]>-.3); 
            if b[1]<0 and ov(b)<1.25: k=1.045+.055*min(1,(ov(b)-1)/.25)
            return tuple(p*k)
        o=mesh('scarf',[pt(b) for b in base],[q for q in f if not all(base[k][1]<.1 and ov(base[k])<1 for k in q)],m,s.head,solid=.03,sub=1)
        # neck wrap and drape, folds run round the neck and fall on the chest
        def dr(u,w):
            a=2*pi*u; fr=max(0,-sin(a)); r=.80+.10*sin(w*22+a*1.5)*(.5+.5*fr)*(1-w*.5)+w**1.6*(1.05+.12*sin(a*7+1)); z=-.62-1.0*w-w*w*(.55+1.05*fr); return (r*cos(a)*1.10,r*sin(a)*(.92-.12*w)-.02,z)
        v,f=grid(120,40,dr); mesh('drape',v,f,m,s.head,solid=.03,sub=1)
    def body(s,top,vest,arms,hands,collar,hijab,W):
        cl=mat('cloth'+top,top,.80,sheen=.35,bump=(70,.22)); r=s.root
        tube([(0,.015,1.22),(0,.0,1.45)],[.066,.062],s.skin,r)
        P=[(.60,.175,.125),(.72,.172,.122),(.88,.182,.128),(1.02,.198,.134),(1.13,.205,.128),(1.20,.190,.108),(1.245,.135,.085),(1.27,.078,.068)]
        def tp(u,w):
            k=w*(len(P)-1); i=min(int(k),len(P)-2); q=k-i; z,a,b=[P[i][j]*(1-q)+P[i+1][j]*q for j in range(3)]; t=2*pi*u; c,s_=cos(t),sin(t); wr=.004*sin(z*62+c*5)*(z<1.0)+.003*sin(z*38-c*9)
            return ((a*W+wr)*math.copysign(abs(c)**.85,c),(b+wr)*math.copysign(abs(s_)**.9,s_),z)
        v,f=grid(72,42,tp); mesh('torso',v,f,cl,r,sub=1)
        tr=mat('trouser','#2b2f3a',.85,sheen=.2,bump=(90,.2)); v,f=grid(48,10,lambda u,w:(.176*W*cos(2*pi*u),.124*sin(2*pi*u),.42+.24*w)); mesh('hip',v,f,tr,r); [tube([(x*.085,0,.55),(x*.09,-.01,.28),(x*.09,0,.0)],[.088,.070,.060],tr,r) for x in(-1,1)]
        if vest:
            vm=mat('vest'+vest,vest,.85,sheen=.3,bump=(160,.35)); v,f=grid(300,220,lambda u,w:tuple(a*b for a,b in zip(tp(u,w*.93),(1.06,1.08,1)))); 
            f=[q for q in f if not(all(v[k][1]<0 and v[k][2]>1.0 and abs(v[k][0])<(v[k][2]-1.0)*.42 for k in q))]; mesh('vest',v,f,vm,r,solid=.008)
        if collar and not hijab:
            for sx in(-1,1): mesh('col',[(sx*.004,-.098,1.235),(sx*.070,-.100,1.185),(sx*.092,-.052,1.262),(sx*.066,-.055,1.305),(sx*.075,.045,1.315),(sx*.095,.055,1.265)],[(0,1,2,3),(3,2,5,4)],cl,r,solid=.007,sub=2)
        for i in range(4):
            if not hijab: ball((0,-.139+.006*i*(i>2),.86+.1*i-(.02 if i==3 else 0)),.0085,mat('button','#f1ece2',.3,coat=.6),r,(1,.4,1))
        for (el,wr),h,sx in zip(arms,hands,(1,-1)):
            sh=Vector((sx*.182*W,.0,1.165)); el=Vector(el); wr=Vector(wr); tube([sh+Vector((-sx*.05,0,.015)),sh+Vector((sx*.022,0,-.02)),sh.lerp(el,.55),el,el.lerp(wr,.5),el.lerp(wr,.93)],[.060,.066,.056,.050,.045,.041],cl,r)
            tube([el.lerp(wr,.90),el.lerp(wr,.955)],[.0435,.0435],cl,r); tube([el.lerp(wr,.93),wr],[.030,.027],s.skin,r); s.hand(wr,(wr-el).normalized(),h,sx)
    def hand(s,wr,d,kind,sx):
        g=link(D.objects.new('hand',None),s.root); g.location=wr; up=Vector((0,-1,0)) if kind!='rest' else Vector((0,0,1)); 
        z=d; x=up.cross(z).normalized(); y=z.cross(x); g.rotation_euler=Matrix((x,y,z)).transposed().to_euler()
        objs=[ball((0,0,.040),.036,s.skin,g,(1.0,.52,1.25))]; curl={'rest':.35,'point':1.55,'open':.10,'fist':1.6}[kind]
        for i in range(4):
            c=curl if not(kind=='point' and i==(0 if sx>0 else 3)) else .03; L=[.030,.034,.032,.025][i if sx>0 else 3-i]*1.05; p=Vector(((i-1.5)*.0165,0,.074)); a=0; pts=[p-Vector((0,0,.016))]; sp=(i-1.5)*(.10 if kind=='open' else .03)
            pts.append(p.copy())
            for k in range(3): a+=c*(.75 if k==0 else .95); p=p+Vector((sin(sp)*L,-sin(a)*L,cos(a)*L))*[1,.75,.6][k]; pts.append(p.copy())
            objs.append(tube(pts,[.0098,.0098,.0092,.0088,.0072],s.skin,g,4))
        t=-sx; objs.append(tube([(t*.022,0,.02),(t*.040,-.008,.042),(t*(.050 if kind=='open' else .040),-.018,.066),(t*(.056 if kind=='open' else .026),-.026,.088)],[.0135,.0125,.0105,.0085],s.skin,g,4))
def text(body,p,size,m,font,align='CENTER',ext=.004,rot=(pi/2,0,0)):
    c=D.curves.new('txt','FONT'); c.body=body; c.size=size; c.align_x=align; c.align_y='CENTER'; c.extrude=ext; c.bevel_depth=ext*.3; c.font=font; o=link(D.objects.new('txt',c),None,m); o.location=p; o.rotation_euler=rot; return o
def mug(p,col,rot=0):
    m=mat('mug'+col,col,.18,coat=1); o=lathe(p,[(.001,0),(.034,0),(.039,.006),(.043,.05),(.044,.092),(.0425,.096),(.040,.092),(.039,.05),(.034,.012),(.001,.010)],m)
    h=tube([(.040,0,.078),(.066,0,.080),(.074,0,.052),(.062,0,.024),(.040,0,.022)],.0062,m,o); o.rotation_euler=(0,0,rot); lathe((0,0,.078),[(.001,0),(.0405,0)],mat('tea','#9a5a2c',.12,coat=1),o,sub=0); return o
def plant(p,h=1,seed=1,pot='#e9e2d6'):
    random.seed(seed); lathe(p,[(.001,0),(.13,0),(.15,.03),(.18,.30),(.185,.33),(.165,.33),(.16,.28),(.001,.27)],mat('pot'+pot,pot,.55,bump=(60,.2))); lf=mat('leaf','#2f6b38',.38,sss=.05,coat=.25); st=mat('stem','#4b6b35',.6)
    for i in range(17):
        a=i*2.4; r=random.uniform(.10,.42)*h; z=random.uniform(.55,1.25)*h; b=Vector(p)+Vector((0,0,.28)); t=Vector(p)+Vector((cos(a)*r,sin(a)*r,.28+z)); tube([b,b.lerp(t,.5)+Vector((0,0,.08)),t],[.007,.006,.004],st,None,2)
        L=random.uniform(.24,.36)*h; W=L*.34; di=Vector((cos(a),sin(a),-.25)).normalized(); si=di.cross(Vector((0,0,1))).normalized()
        def lp(u,w,t=t,di=di,si=si,L=L,W=W): k=sin(pi*min(1,w*.98+.02)**.75); q=(u-.5)*2; return tuple(t+di*L*w+si*W*k*q+Vector((0,0,-.35*L*w*w+.10*L*abs(q)*k)))
        v,f=grid(8,14,lp,False); mesh('leaf',v,f,lf)
def area(p,size,power,col,look):
    l=D.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size,l.size_y=size; l.energy=power; l.color=rgb(col)[:3]; o=link(D.objects.new('a',l)); o.location=p; o.rotation_euler=(Vector(look)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return o
def camera(p,look,lens,fstop=2.8,focus=None):
    c=D.cameras.new('c'); c.lens=lens; c.sensor_fit='VERTICAL'; c.sensor_height=36; o=link(D.objects.new('c',c)); o.location=p; o.rotation_euler=(Vector(look)-Vector(p)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o
    c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=focus or (Vector(look)-Vector(p)).length; return o
def setup(w,h,spp):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=spp; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03; s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'; s.cycles.max_bounces=6; s.cycles.caustics_reflective=s.cycles.caustics_refractive=False
    s.render.resolution_x,s.render.resolution_y=w,h; s.render.use_persistent_data=True; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=-.05; return s
