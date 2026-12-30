import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cast import *
import time; t=time.time(); reset(); s=setup(1200,560,20)
bilal((0,0,0),op=.5,brow=.5); sana((-.52,.02,0),turn=.25,gaze=(.12,0)); kamran((.52,.02,0),turn=-.25,gaze=(-.12,0),smile=.4)
box((0,1.2,1),(6,.1,5),mat('bg','#dfe6ea',.9),b=0)
area((1.4,-1.8,2.4),(1,1),120,'#ffe8cf',(0,0,1.4)); area((-1.6,-1.6,1.7),(1.5,1.5),60,'#dbe8ff',(0,0,1.4)); area((0,1,2.4),(2,.6),25,'#ffffff',(0,0,1.4))
camera((0,-2.6,1.5),(0,-.0,1.46),78,8,2.5); s.render.filepath=sys.argv[1]; bpy.ops.render.render(write_still=True); print('T',time.time()-t)
