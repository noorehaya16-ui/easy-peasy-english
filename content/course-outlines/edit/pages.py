# Needs bg/*.png: pdftoppm -r 224 -png <original outline pdf> bg/{pre,a1,a2}. Then: python3 pages.py; node shoot.js <outdir>; join with pdfunite.
import sys
from poster import *
RED='#c2183c'; WHITE=lambda r:(r.min(-1)>165)

def a1_2(im):
    for r in [(312,300,348,51),(263,414,226,92),(506,414,168,92),(176,578,176,156),(352,578,120,88),(504,578,176,136),(176,797,200,112),(504,797,156,122),(176,970,192,64),(506,970,190,56)]: lift(im,*r)
    return (tx(312,309,348,'Theme: Home, Family &amp; Numbers',23,'#161a3a','center')
    +bl(270,416,220,['Talk about my family','Name rooms in my home','Write simple sentences'],16.5,9)
    +bl(512,416,166,['Family members','Rooms &amp; furniture','Numbers (1&ndash;20)'],17,8.5)
    +bl(181,580,215,['Family stories with picture clues','Number songs and counting chants','Listen and tick pictures'],17.5,8)
    +bl(515,580,172,['Introduce my family (This is my&nbsp;brother.)','Count things at home','Ask &ldquo;How many?&rdquo;'],17.5,8)
    +bl(181,798,205,['Read sight words (the, is, my)','Read short sentences','Match sentence to picture'],17.5,8,dot='#c94a16')
    +bl(515,798,165,['Capital letters and full stops','Label a picture of my home','Numbers in words'],17,7)
    +bl(181,970,190,['Family tree craft','Number bingo','&ldquo;Who Is It?&rdquo; family game'],15.5,3,dot='#d81b60')
    +bl(514,973,185,['Read 3 sentences daily','Family tree worksheet'],16,5))

def a1_3(im):
    for r in [(394,345,220,78),(296,608,156,72),(163,792,142,20),(330,818,142,38),(160,1004,114,42),(160,1052,113,18)]: lift(im,*r)
    lift(im,452,600,170,82,whole=True)
    out=''
    for (x,y,w,h,t,c) in [(688,574,40,28,'tall','#fff'),(660,624,52,28,'short','#fff'),(738,632,58,30,'cold','#2a1c05')]:
        lift(im,x,y,w,h,thr=20,deg=1,grow=4); out+=tx(x-10,y+1,w+20,t,20,c,'center')
    return (out+bl(398,347,216,['Name nouns, verbs, adjectives','Use he, she, it and they','Use a, an and plurals'],15,8)
    +bl(299,608,320,['Body parts (head, hands, feet)','Clothes (shirt, cap, shoes)','Opposites (tall / short, hot / cold)'],17.5,3.5,dot='#5b2d9c')
    +bl(167,792,140,['Body-part songs'],16,0)+bl(333,818,142,['Use opposites (tall, short, cold)'],16,0)
    +bl(163,1004,112,['Dress-up and describe'],15.5,0)+bl(163,1052,112,['Sorting race'],15,0))

def a1_4(im):
    lift(im,512,452,60,24); lift(im,212,588,166,22)
    return bl(516,452,150,['Week days'],18.5,0)+bl(216,587,200,['Stories about my day'],18,0)

def a1_5(im):
    lift(im,532,497,82,20); lift(im,545,546,166,46,whole=True); lift(im,460,844,170,20)
    clone(im,(641,328,44,26),(538,556),1.25)
    clone(im,(671,381,42,44.5),(606,549),1.0,lambda xx,yy:((xx>33.5)&(yy<14.5+(xx-33)*1.5))|((xx<4)&((yy<19)|(yy>25))))
    clone(im,(635,359.5,37,42),(664,546),.76); clone(im,(635,401.5,31.5,22),(664,577.9),.76)
    return bl(535,496,190,['Places and weather'],16.8,0)+bl(462,843,165,['Story showcase'],15.3,0,dot='#d81b60')

def a2_2(im):
    lift(im,208,674,212,46); return tx(212,674,216,'Follow the main idea of English videos',19.5,'#17171f',wt=500,lh=1.2)

def a2_3(im):
    for r in [(464,502,384,64),(464,613,384,66),(464,724,384,44),(464,817,376,19),(464,834,330,27)]: lift(im,*r)
    lift(im,168,980,468,86,deg=2)
    lift(im,634,1047,38,15)
    B=lambda y,i,g=5: bl(470,y,380,i,15.3,g)
    o=(B(503,['Audio clips about hobbies, sports and free time','Spot word stress and linking sounds in dialogues','Minimal pairs: ship / sheep, bad / bed, live / leave'],3)
    +B(613,['Talk about hobbies and opinions using &ldquo;because&rdquo;','Tongue twisters + drills (-ed endings, word stress)','Ask and answer questions in pairs (do / does)'],3.5)
    +B(725,['Short passages: find context clues and synonyms','Word builder: prefixes, suffixes, compound words'],3.5)
    +B(818,['Write 5&ndash;7 sentence paragraphs with a topic sentence','Join ideas with and, but, because, so'],4.5))
    for i,t in enumerate(['Build longer sentences with and, but, because and so','Grow vocabulary with prefixes, suffixes and synonyms','Say minimal pairs and silent letters (knife, lamb) clearly','Write a clear paragraph with a topic sentence and details']):
        o+=tx(170,981+i*20.8,30,f'{i+1}.',16.5,'#13231a',wt=700)+tx(196,981+i*20.8,480,t,16.2,'#13231a')
    return o

def a2_4(im):
    lift(im,300,794,292,36); lift(im,234,1046,420,24,thr=22)
    return bl(303,793,290,['Write &ldquo;My Weekend Diary&rdquo; using different tenses'],16.3,0,ind=17,lh=1.2)+tx(238,1045,460,'Tell a short story about a weekend using all 3 tenses',18.3,'#fff')

def a2_6(im):
    lift(im,300,562,300,18); lift(im,280,801,320,14); lift(im,280,815,285,18)
    return tx(302,560,322,'&ldquo;My Dream Job&rdquo; or &ldquo;A Person Who Inspires Me&rdquo;',15.4)+bl(283,799,318,['Final Project: Create a mini class newsletter with short articles'],15,0,ind=13,lh=1.18)

# ---------- International pages: the owner's own poster, panels and icons ----------
NOTE='CEFR and Cambridge names are used as a level guide only.'
def i_pre(im):
    [heal(im,*q,lambda r:(r.min(-1)>150),grow=6) for q in [(396,160,240,54),(388,214,252,38),(299,250,430,48)]]
    for r in [(300,316,410,34),(160,388,204,24),(156,426,212,117),(156,650,190,26),(388,388,216,24),(388,426,216,230),(388,654,150,28),(630,388,120,26),(622,432,130,24),(622,584,130,24),
              (154,833,98,20),(154,860,92,82),(318,833,146,20),(346,872,144,40),(346,930,88,34),(346,960,64,26),(515,833,120,20),(512,862,86,132),(660,831,146,26),(660,872,150,80),(660,950,70,32)]: lift(im,*r)
    H=lambda x,y,w,t,c,s=22: tx(x,y,w,t,s,c,'center',700)
    return (title(300,163,420,'International',47)+title(300,213,420,'Level Guide',42)+title(300,262,420,'Pre A1 &middot; Ages 3 To 5',29)
    +tx(290,317,424,'CEFR: <span style="color:#b01657">Pre A1</span> &nbsp;|&nbsp; Cambridge: <span style="color:#b01657">Starters</span>',22,align='center')
    +H(150,386,220,'Listening','#1d3f9b')+bl(161,424,208,['I can understand simple words and songs','I can follow 2&ndash;3 step instructions'],18,6)
    +bl(161,650,208,['I know these words'],16,0)
    +H(386,386,220,'Speaking','#9c1552')+bl(396,424,206,['I can greet people and say my name','I can answer &ldquo;How are you?&rdquo;','I can ask for things politely','I can use short sentences'],18,9)
    +H(616,386,140,'Reading','#9c1552')+bl(628,430,190,['I know my letters'],16.5,0)+bl(628,582,190,['I can say their sounds'],16.5,0)
    +tx(157,831,100,'Life Skills',20,'#5b2496',wt=700)+tx(157,860,130,'Taking turns, sharing and polite manners',16.5)
    +H(306,831,186,'Progress Check','#5b2496',20)+tx(350,866,138,'Weekly 1-minute video for parents',16.5)+tx(318,966,100,'Week 12: 30-second Show &amp;&nbsp;Tell',16.5)
    +H(501,831,140,'Writing','#1d3f9b',20)+tx(516,860,118,'I can trace letters and shapes with a steady hand',16.5)
    +H(650,831,176,'Next Step','#b0163f',20)+tx(666,862,150,'<b style="font-size:19px">A1 (Movers)</b><br>Ages 6 to 9',17,lh=1.3)+tx(664,918,84,NOTE,10,'#555',lh=1.2))

def i_a1(im):
    lift(im,264,154,448,92,thr=16,deg=3,grow=5)
    for r in [(292,274,398,30),(212,462,250,122),(530,462,200,40),(526,502,200,42),(181,663,185,106),(400,663,182,106),(608,663,192,106),(190,840,158,86),(492,808,118,24),(460,842,168,82),
              (222,962,140,30),(180,1000,184,50),(180,1050,110,36),(442,970,138,28),(446,1000,134,34),(654,966,144,32),(604,1008,196,106)]: lift(im,*r)
    lift(im,545,546,166,46,whole=True); lift(im,288,1040,72,66,whole=True)
    I=lambda x,y,w,i,s=17.5,g=7: bl(x,y,w,i,s,g)
    H=lambda x,y,w,t,c,s=21: tx(x,y,w,t,s,c,'center',700)
    return (title(256,157,462,'International Level Guide',35)+title(262,200,452,'A1 &middot; Ages 6 To 9',34)
    +tx(276,274,424,'CEFR: <span style="color:#c2184f">A1</span> &nbsp;|&nbsp; Cambridge: <span style="color:#c2184f">Movers</span>',22,align='center')
    +H(200,461,276,'Skills Beyond English','#c2184f')+bl(222,495,250,['Working with a partner','Creative storytelling','Presenting to a group'],17.5,6)
    +H(502,461,262,'How We Check Progress','#c2184f')+bl(520,495,246,['Mid-term: end of Week 4','Final: end of Week 8','Weekly parent feedback'],17.5,6)
    +I(187,664,182,['I can follow short, slow talk about home, family and my day'])
    +I(403,664,182,['I can introduce my family','I can ask and answer simple questions'])
    +I(614,664,186,['I can read short sentences and simple stories with picture help'])
    +I(195,842,155,['I can write short sentences and a simple story'],17.5)
    +tx(496,808,130,'By The End',20,'#d1264f',wt=700)+bl(464,842,162,['Speaks in sentences','Reads short texts','Writes a story'],16,4,dot='#d1264f')
    +tx(226,962,140,'Before This',20,'#1d50b0',wt=700)+tx(188,1006,170,'<b style="font-size:21px">Pre A1</b><br>Starters<br>Ages 3 to 5',17,lh=1.35)
    +tx(444,962,136,'This Course',20,'#1d3fa0',wt=700)+tx(444,1000,136,'<b style="font-size:21px">A1</b><br>Movers<br>Ages 6 to 9<br>8 Weeks',17,'#1d3fa0',lh=1.35)
    +tx(660,966,140,'Next Step',20,'#d2521a',wt=700)+tx(616,1008,180,'<b style="font-size:21px">A2</b><br>Flyers<br>Ages 10 to 13',17,lh=1.35)
    +tx(612,1086,186,NOTE,10.5,'#555',lh=1.2))

def i_a2(im):
    lift(im,340,172,394,80,thr=13,deg=3,grow=7,seed=(247,232,203))
    lift(im,274,248,518,96,thr=13,deg=3,grow=7,skip=[(697,300,120,60),(732,240,46,11),(778,240,20,15)],seed=(247,232,203))
    for r in [(280,386,342,68),(280,514,326,61),(276,573,346,36),(278,662,340,42),(278,758,338,56),(278,814,284,22),(236,858,120,24),(170,882,262,46)]: lift(im,*r)
    lift(im,180,976,636,150,thr=22,whole=True)
    G=('#0b3b22',13)
    o=(title(276,177,520,'International',55,'#fff',G,'Fira')+title(270,242,536,'Level Guide',46,'#ffd21a',('#0b3b22',11),'Fira')+title(270,292,536,'A2 &middot; Ages 10 To 13',37,'#ffd21a',('#0b3b22',11),'Fira')
    +bl(287,388,336,['I can follow the main points of clear talks and stories','I can take short notes while I listen'],16.2,6)
    +bl(287,515,336,['I can talk about the past, present and future','I can give and support a simple opinion','I can speak for one minute on a topic'],16.2,6)
    +bl(287,662,336,['I can understand short articles and stories','I can find the main idea and key details'],16.2,3)
    +bl(283,758,336,['I can write connected paragraphs','I can write a short essay with an introduction and conclusion'],16.2,5)
    +tx(158,857,280,'Your Level:',21,'#ffd21a','center',700)+tx(158,884,280,'CEFR: A2 &nbsp;|&nbsp; Cambridge: Flyers',18,'#fff','center')+tx(158,908,280,'8 Weeks',16,'#fff','center')
    +title(168,976,330,'How We Check Progress',23,font='Fira')+title(500,976,330,'Your Learning Path',23,font='Fira')
    +bl(186,1012,310,['Week 4 and 8: speaking and writing reviews','1-to-1 written feedback','Every Sunday: WhatsApp voice note for parents'],16,6,'#fff','#ffd21a'))
    st=[('Pre A1','3&ndash;5'),('A1','6&ndash;9'),('A2','10&ndash;13'),('B1','Next')]
    for i,(a,b) in enumerate(st):
        cur=a=='A2'; h=44+i*10; x=520+i*74
        o+=f'<div style="position:absolute;left:{x}px;top:{1098-h}px;width:70px;height:{h}px;border-radius:9px 9px 3px 3px;background:{"#ffd21a" if cur else "#2f6bb5"};color:{"#0c2d5e" if cur else "#fff"};text-align:center;font:700 19px/1.1 Mukta;display:flex;flex-direction:column;justify-content:center">{a}<span style="font-size:13px;font-weight:600">{b}</span></div>'
    return o+tx(510,1104,310,NOTE,11,'#c9d9ef','center')

# "Why Kids Love": classes are online only (FACTS.md), so "online or in-person." became "live and online."
def why(x,y,w,size):
    def f(im):
        lift(im,x,y,w,size+4,grow=2); return tx(x-10,y-1,w+20,'live and online.',size,'#1c2340','center',500,1.2)
    return f

JOBS={'why-pre':('pre-10.png',why(401,707,120,14)),'why-a1':('a1-6.png',why(404,619,130,14)),'why-a2':('a2-7.png',why(436,626,130,14)),'a1-2':('a1-2.png',a1_2),'a1-3':('a1-3.png',a1_3),'a1-4':('a1-4.png',a1_4),'a1-5':('a1-5.png',a1_5),'a2-2':('a2-2.png',a2_2),'a2-3':('a2-3.png',a2_3),'a2-4':('a2-4.png',a2_4),'a2-6':('a2-6.png',a2_6),
'intl-pre':('pre-03.png',i_pre),'intl-a1':('a1-5.png',i_a1),'intl-a2':('a2-6.png',i_a2)}
for k in (sys.argv[1:] or JOBS): make(k,*JOBS[k])
