import json,os,sys
from PIL import Image,ImageDraw,ImageFont
S='/tmp/claude-0/s/380098303954/scratchpad/';A=json.load(open(S+'f3/idx.json'))
AL={'chequered':'chequered_flag','book_x':'closed_book','glass_of_water':'cup_with_straw','man_teacher':'man_teacher'}
BG=['#fff3e2','#e9f4ff','#eaf7ec','#fdeaf1','#f3edfb','#fff8d9']
def scene(slugs,k,size=(480,360),bg=None):
    im=Image.new('RGB',(960,720),bg or BG[k%6]);n=len(slugs)
    P={1:[(480,360,520)],2:[(350,330,430),(660,420,350)],3:[(480,300,400),(230,470,310),(730,470,310)]}[n]
    for s,(x,y,z) in reversed(list(zip(slugs,P))):
        t=Image.open(S+A[AL.get(s,s)]).convert('RGBA').resize((z,z),Image.LANCZOS);im.paste(t,(x-z//2,y-z//2),t)
    return im.resize(size,Image.LANCZOS)
def slug(w):
    import re;return re.sub('[^a-z0-9]+','-',w.lower())
def load(f):
    d={}
    for l in open(S+'scn/'+f):
        if '=' in l: a,b=l.strip().split('=',1);d[a]=b.split(',')
    return d
def sheet(items,out,W=10):
    f=ImageFont.load_default(size=16);im=Image.new('RGB',(W*164,((len(items)+W-1)//W)*144),'white');d=ImageDraw.Draw(im)
    for i,(w,t) in enumerate(items):
        x,y=i%W*164,i//W*144;im.paste(t.resize((160,120)),(x,y));d.text((x+80,y+121),w,fill='black',font=f,anchor='ma')
    im.save(out)
if __name__=='__main__':
    have=json.load(open(S+'have.json'));p,w,k=load('packs.map'),load('words.map'),load('kids.map')
    for n,m in(('p',p),('w',w),('k',k)): print(n,len(m),'no asset:',{a:[s for s in b if AL.get(s,s) not in A] for a,b in m.items() if any(AL.get(s,s) not in A for s in b)})
    print('not on site:',[a for a in {**p,**w} if a not in have]);pk=json.load(open(S+'packs_now.json'));print('pack words left:',[a for v in pk.values() for a in v if a not in p and a not in w])
