"""3D night rooftop for the New Year picture: gold 2027 balloons, city lights.
/tmp/bl/bin/python newyear.py FONT.ttf W H SAMPLES out.png [mask]"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import bpy
FONT,W,H_,SPP,OUT=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'places.py')).read().split("wood=lambda")[0].split("BZ=2.62")[1]
reset(); s=setup(W,H_,SPP); random.seed(4); exec("BZ=2.62"+src)
sky(['#f08a7a','#b4568f','#6a3590','#3a1f6b','#1d1247','#120a30'],1.0)
for row,(y,cs,k) in enumerate(((30,['#5b3a7c','#513374'],1.),(20,['#442a68','#3a235c','#4d2f6e'],.8),(12,['#2c1a4a','#35205a','#271642'],.55))):
    x=-16
    while x<16:
        w=random.uniform(1.4,3)*k; h=random.uniform(1.4,4.4)*k*(1.3 if row==0 else 1); box((x+w/2,y,h/2),(w*.94,1,h),mat('ci%d%d'%(row,int(x)%len(cs)),cs[int(x)%len(cs)],.9),b=0)
        for i in range(int(w/.35)):
            for j in range(int(h/.45)):
                if random.random()<.5: box((x+.25+i*.35,y-.52,.35+j*.45),(.13,.02,.2),mat('lit'+str(random.randint(0,1)),random.choice(['#ffdf9a','#ffc46b']),emit=3),b=0)
        x+=w
box((0,0,-.05),(10,7,.1),mat('tile','#7a4562',.8,bump=(14,.5)),b=0); box((0,2.1,.5),(10,.22,1.0),mat('para','#a5648a',.9,bump=(40,.4)),b=0); box((0,2.1,1.03),(10,.34,.08),mat('cope','#e8c4d2',.8),b=.02)
for x,k,p in((-1.62,1.05,'#bc3265'),(1.62,1.1,'#e2a93b')): plant((x,.6,0),k,int(k*20),p)
bulbs((-2.4,.9,5.06),(2.4,.9,5.06),18,.12)
F=bpy.data.fonts.load(FONT); gold=mat('gold27','#ffa400',.2,metal=.6,coat=.7,emit=.1)
for i,(ch,x,z,r) in enumerate(zip('2027',(-1.24,-.42,.42,1.24),(3.30,3.40,3.30,3.40),(.09,-.05,.05,-.08))):
    c=bpy.data.curves.new('n%d'%i,'FONT'); c.body=ch; c.font=F; c.size=1.62; c.extrude=.05; c.offset=-.05; c.bevel_depth=.105; c.bevel_resolution=8; c.align_x='CENTER'; c.align_y='CENTER'; c.materials.append(gold)
    o=bpy.data.objects.new('n%d'%i,c); s.collection.objects.link(o); o.location=(x,.35,z); o.rotation_euler=(pi/2,r,0)
    tube([(x,.42,z-.55),(x*.95,.6,z-1.2),(x*.8,.8,1.1)],[.006]*3,mat('string','#e8c4d2',.6),None,2)
area((-3,-3.5,5.6),(2.5,2.5),520,'#ffd9b0',(0,.4,3)); area((3.2,-2.5,3.4),(1.5,3),240,'#ffc08a',(0,.4,3)); area((0,-3,1),(4,1),120,'#b48cff',(0,.4,3)); world('#5b3f8f',.55)
cd=bpy.data.cameras.new('ny'); cd.sensor_fit='VERTICAL'; cd.sensor_height=24; cd.lens=24*8/5; co=bpy.data.objects.new('ny',cd); s.collection.objects.link(co); co.location=(0,-8,2.5); co.rotation_euler=(pi/2,0,0); s.camera=co
if len(sys.argv)>6: # white where the open sky is, black elsewhere: fireworks go only there
    for m in D.materials:
        m.use_nodes=True; n=m.node_tree; n.nodes.clear(); e=n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(1,1,1,1) if m.name.startswith('sky') else (0,0,0,1); n.links.new(e.outputs[0],n.nodes.new('ShaderNodeOutputMaterial').inputs[0])
    for o in [o for o in D.objects if o.type=='LIGHT']: D.objects.remove(o)
    s.cycles.use_denoising=False; s.view_settings.view_transform='Raw'; s.view_settings.look='None'; s.view_settings.exposure=0; s.cycles.max_bounces=0
s.render.filepath=OUT; bpy.ops.render.render(write_still=True)
