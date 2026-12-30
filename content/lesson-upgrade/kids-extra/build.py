"""Builds the 10 lessons that were empty. Run: python3 build.py <folder with the live versions as e<id>.json> <out folder>"""
import json,os,re,sys,random,html
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lessons1,lessons2
from lessons1 import L
live,out=sys.argv[1:3];os.makedirs(out,exist_ok=True)
PL=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../plugins/easy-peasy-lms/assets/pics/')
def code(e): return '-'.join('%x'%ord(c) for c in e if c!='\ufe0f')
def img(e,alt,n=84):
    if not e: return ''
    assert os.path.exists(PL+code(e)+'.webp'),(alt,code(e))
    return f'<img src="/wp-content/plugins/easy-peasy-lms/assets/pics/{code(e)}.webp" alt="{html.escape(alt)}" width="{n}" height="{n}" loading="lazy">'
P=lambda t:f'<p>{t}</p>\n'
U=lambda t:f'<p class="epe-urdu">{t}</p>\n'
H=lambda t:f'\n<h3>{t}</h3>\n'
OL=lambda x:'<ol>\n'+''.join(f'<li>{i}</li>\n' for i in x)+'</ol>\n'
UL=lambda x:'<ul>\n'+''.join(f'<li>{i}</li>\n' for i in x)+'</ul>\n'
T=lambda h,r:'<table><tr>'+''.join(f'<th>{x}</th>' for x in h)+'</tr>\n'+''.join('<tr>'+''.join(f'<td>{c}</td>' for c in q)+'</tr>\n' for q in r)+'</table>\n'
opt=lambda o:'[[*'+' / '.join(o)+']]'
def sol(t):
    m=re.search(r'\[\[\*?(.+?)(?: / .*?)?\]\]',t);return m.group(1).split('|')[0]
num=lambda x:'; '.join(f'{i}. {a.rstrip(".")}' for i,a in enumerate(x,1))
strip=lambda s:s if s[-1]!='.' else s[:-1]
gap=lambda s:f'[[{s}|{s[:-1]}]]' if s[-1] in '.?!' else f'[[{s}]]'
def mix(s,seed):
    w=s.rstrip('.?!').split();r=random.Random(seed)
    for _ in range(50):
        x=w[:];r.shuffle(x)
        if x!=w: break
    return ' / '.join(x)
def games(d,words,rt=None):
    g=[]
    m=[dict(emoji=w[2],word=w[0],say=w[0]) for w in words if w[2]]
    r=random.Random(d['id'])
    if rt: g.append(dict(game_type='reading_quiz',title='Read: '+d['rt'],instructions='Read the text (or tap Listen). Then tap the right reply.',text=d['rd'],questions=[dict(question=q,answer=o[0],options=r.sample(o,len(o))) for q,o in d['rq']]))
    g.append(dict(game_type='memory_match',title='Memory Match',instructions='Turn over two cards. Find the picture and the word that match.',pairs=m))
    g.append(dict(game_type='sentence_builder',title='Build The Sentence',instructions='Listen, then put the words in the right order.',sentences=[dict(audio_text=s,answer_words=s.split()) for s in d['build']]))
    g.append(dict(game_type='trace',title='Trace It',instructions='Trace with your finger.',letters=[w[0] for w in words[:4]]))
    g.append(dict(game_type='speak_and_record',title='Say It',instructions='Tap the microphone and speak. Your teacher will listen.',prompts=[d['say']]))
    return g
for d in L:
    W=d['words'];i=d['id'];old=json.load(open(f'{live}/e{i}.json'));assert old['title'] in (d['title'],d.get('old')),old['title']
    c=H('Goal').lstrip()+P(f"<strong>CEFR level: {d['level'].upper()} (Kids).</strong>")+UL(d['can'])+U('آج کا موضوع: '+d['ur_topic']+('' if d['ur_topic'][-1]=='؟' else '۔')+' ہم نئے الفاظ سیکھیں گے، سنیں گے، پڑھیں گے اور خود جملے بنائیں گے۔')
    c+=H('Warm Up')+P(''.join(img(w[2],w[0]) for w in [w for w in W if w[2]][:3]))+P(d['warm'])+U(d['warm_ur'])
    if d.get('watch'):
        v=old['content'].strip().replace('src="http://www.bbc.co.uk','src="https://www.bbc.co.uk');assert v.startswith('<iframe')
        c+=H('Watch')+P('Watch the video with your teacher. Listen for the weather words.')+U('ٹیچر کے ساتھ ویڈیو دیکھیں۔ موسم کے الفاظ غور سے سنیں۔')+v+'\n'
    c+=H('New Words')+P('Tap each word card below to hear it. Say the word two times. Then say the sentence.')+U('نیچے ہر لفظ پر ٹیپ کریں اور سنیں۔ لفظ دو بار بولیں، پھر جملہ بولیں۔')+T(['Picture','Word','Say It'],[(img(w[2],w[0]),f'<strong>{w[0]}</strong>',w[3]) for w in W])
    c+=H('Learn It')+d['learn'].strip()+'\n'
    c+=H('Dialogue')+P('Listen first. Then read it with your teacher. Change roles and read it again.')+U('پہلے سنیں۔ پھر ٹیچر کے ساتھ پڑھیں۔ کردار بدل کر دوبارہ پڑھیں۔')+T(['Speaker','Line'],d['dlg'])
    c+=H('Listening: Check Your Understanding')+P('Listen to the dialogue again. Tap the right one.')+U('مکالمہ دوبارہ سنیں اور صحیح جواب پر ٹیپ کریں۔')+OL([q+' '+opt(o) for q,o in d['lis']])
    c+=H('Reading: '+d['rt'])+P('Read the text two times. The first time, read fast. The second time, read slowly.')+U('مضمون دو بار پڑھیں۔ پہلی بار جلدی اور دوسری بار آہستہ۔')+P(d['rd'])
    c+=H('Reading Questions')+P('Tap the right one.')+U('صحیح جواب پر ٹیپ کریں۔')+OL([q+' '+opt(o) for q,o in d['rq']])
    c+=H('Practice')+P('Tap the right word.')+U('صحیح لفظ پر ٹیپ کریں۔')+OL(d['ch'])
    c+=P('Write the missing word.')+U('خالی جگہ میں صحیح لفظ لکھیں۔')+OL(d['wr'])
    a=[sol(x) for x in d['ch']+d['wr']]
    if d.get('fix'):
        c+=P('Each sentence has one mistake. Write the right sentence.')+U('ہر جملے میں ایک غلطی ہے۔ صحیح جملہ لکھیں۔')+OL([f'{x}<br>{gap(y)}' for x,y in d['fix']]);a+=[y for x,y in d['fix']]
    ow=d.get('order_words') or [(mix(s,i+k),s) for k,s in enumerate(d['build'][:3])]
    c+=P('Put the words in the right order.')+U('الفاظ کو صحیح ترتیب میں لکھیں۔')+OL([f'{x}<br>{gap(y)}' for x,y in ow]);a+=[y for x,y in ow]
    c+=H('Writing')+P(d['wt'])+U(d['wt_ur']+' پہلے کاپی میں لکھیں، پھر یہاں لکھیں۔ Check دبا کر نمونہ دیکھیں۔')+P(f"[[write: {d['model']}]]")+P('<strong>Check your writing:</strong> a capital letter at the start and a full stop at the end of every sentence.')
    c+=H('Speak And Record')+P('Say it with your own words. Then open the Games tab, tap the microphone and record it for your teacher.')+U('یہ جملہ اپنے الفاظ کے ساتھ بولیں۔ پھر گیمز میں مائیک دبا کر ریکارڈ کریں تاکہ ٹیچر سن سکیں۔')+P(f"<strong>{d['say']}</strong>")
    c+=H('Parent Corner')+U('والدین کے لیے: '+d['parent'])
    c+=H('Homework')+P(d['home']+' Then play all the games for this lesson.')+U(d['home_ur']+' پھر اس سبق کی تمام گیمز کھیلیں۔')
    c+=H('Answers')+UL(['<strong>Listening:</strong> '+num([o[0] for q,o in d['lis']]),'<strong>Reading Questions:</strong> '+num([o[0] for q,o in d['rq']]),'<strong>Practice:</strong> '+num(a)])
    b=dict(content=c.strip(),pattern=d['say'],words=[dict(word=w[0],urdu=w[1]) for w in W],games=games(d,W,True))
    if d['title']!=old['title']: b['title']=d['title']
    if d['topic']: b.update(topic=d['topic'],sort_order=d['order'],description=d['desc'])
    json.dump(b,open(f'{out}/{i}.json','w'),ensure_ascii=False,indent=1)
# 1156: the letter A (Pre A1)
A=[('apple','سیب','🍎'),('ant','چیونٹی','🐜'),('alligator','مگرمچھ','🐊'),('axe','کلہاڑی','🪓')]
urdu='انگلی رکھ کر آہستہ پڑھیں۔ پھر تیز پڑھیں۔'
c=H('Goal').lstrip()+P('<strong>CEFR level: Pre A1 (Kids).</strong>')+UL(['I can say the letter A and its sound.','I can say 4 words: apple, ant, alligator, axe.','I can write big A and small a.'])+U('آج ہم انگریزی کا پہلا حرف A سیکھیں گے: اس کا نام، اس کی آواز، چار الفاظ، اور بڑا A اور چھوٹا a لکھنا۔')
c+=H('Warm Up')+P(img('🍎','apple')+img('🐜','ant'))+P('What can you see? Say the words you know. Your teacher helps you.')+U('آپ کو کیا نظر آ رہا ہے؟ جو الفاظ آتے ہیں وہ بولیں۔ ٹیچر آپ کی مدد کریں گے۔')
c+=H('The Letter A')+T(['Big Letter','Small Letter'],[('<strong>A</strong>','<strong>a</strong>')])+P('The name of this letter is A. Its sound is the short sound at the start of "apple".')+U('اس حرف کا نام "اے" ہے۔ اس کی آواز وہ چھوٹی آواز ہے جو apple کے شروع میں آتی ہے۔')+P('Open your mouth wide and say the sound three times.')+U('منہ کھول کر یہ آواز تین بار بولیں۔')+P('Open the Games tab and play the Sound Show.')+U('گیمز میں Sound Show چلائیں۔')
c+=H('New Words')+P('Tap each word card below to hear it. Say the word two times.')+U('نیچے ہر لفظ پر ٹیپ کریں اور سنیں۔ لفظ دو بار بولیں۔')+T(['Picture','Word','Urdu'],[(img(e,w),f'<strong>a</strong>{w[1:]}',u) for w,u,e in A])
c+=H('Listen And Sing: A Is For Apple')+P('Tap Listen. Clap your hands and say it with your teacher.')+U('Listen دبائیں۔ تالی بجائیں اور ٹیچر کے ساتھ بولیں۔')+P('A is for apple, red and sweet,<br>\nA is for ant with six small feet,<br>\nA is for alligator, big and green,<br>\nThe biggest alligator I have seen!')
c+=H('Practice')+P('Look at the picture. Tap the word.')+U('تصویر دیکھیں اور لفظ پر ٹیپ کریں۔')+OL([img(e,'picture',64)+' What is this? '+opt(o) for e,o in [('🍎',['apple','ball','sun']),('🐜',['ant','fish','dog']),('🐊',['alligator','bird','cow']),('🪓',['axe','cup','pen'])]])
c+=P('Tap the word that starts with a.')+U('اس لفظ پر ٹیپ کریں جو a سے شروع ہوتا ہے۔')+OL([opt(o) for o in [['ant','dog'],['apple','moon'],['axe','book']]])
c+=P('Find the small letter for big A.')+U('بڑے A کا چھوٹا حرف ڈھونڈیں۔')+P('A '+opt(['a','e','o']))
c+=P('Look at the word. Write the missing letter.')+U('لفظ دیکھیں اور چھوٹا ہوا حرف لکھیں۔')+OL([f'{w}: [[a]]{w[1:]}' for w,u,e in A])
c+=H('Read The Sentence')+P('Read it slowly with your finger. Then read it fast.')+U(urdu)+P('<strong>The ant is on the apple.</strong>')
c+=H('Trace And Write')+P('Open the Games tab and trace A and a with your finger. Then write them in your notebook and here.')+U('گیمز میں انگلی سے A اور a لکھیں۔ پھر کاپی میں اور یہاں لکھیں۔')+P('<strong>A a A a, apple, ant</strong>')+P('[[write: A a A a, apple, ant]]')
c+=H('Speak And Record')+P('Say the sentence. Then open the Games tab, tap the microphone and record it for your teacher.')+U('جملہ بولیں۔ پھر گیمز میں مائیک دبا کر ریکارڈ کریں تاکہ ٹیچر سن سکیں۔')+P('<strong>A is for apple.</strong>')
c+=H('Parent Corner')+U('والدین کے لیے: آج بچے نے حرف A سیکھا۔ گھر میں 5 منٹ: بچے سے چار الفاظ بلوائیں: apple, ant, alligator, axe۔ پھر کسی ڈبے یا کتاب پر حرف A ڈھونڈیں۔ حرف کے نام کے ساتھ اس کی آواز بھی بلوائیں۔')
c+=H('Homework')+P('Write big A and small a five times. Draw an apple and an ant. Then play all the games for this lesson.')+U('بڑا A اور چھوٹا a پانچ پانچ بار لکھیں۔ ایک سیب اور ایک چیونٹی بنائیں۔ پھر اس سبق کی تمام گیمز کھیلیں۔')
c+=H('Answers')+UL(['<strong>Practice:</strong> '+num(['apple','ant','alligator','axe','ant','apple','axe','a','a','a','a','a'])])
s352=json.load(open(f'{live}/live/352.json'))['games'];k={g['game_type']:g for g in s352}
g=[k['sound_show'],dict(k['trace'],letters=['A','a','apple','ant']),k['sound_pick'],k['picture_sound'],k['memory_match'],dict(k['sentence_builder'],sentences=[dict(audio_text='The ant is on the apple.',answer_words='The ant is on the apple.'.split())]),dict(k['speak_and_record'],prompts=['A is for apple.'])]
json.dump(dict(content=c.strip(),pattern='A is for ___.',words=[dict(word=w,urdu=u) for w,u,e in A],games=g),open(f'{out}/1156.json','w'),ensure_ascii=False,indent=1)
print('built',len(os.listdir(out)))
