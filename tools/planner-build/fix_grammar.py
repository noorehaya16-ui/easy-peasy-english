"""One-time English wording fixes, run on the data files AFTER build_data.py (safe to run again)."""
import glob,re,json
P='/home/user/easy-peasy-english/plugins/easy-peasy-planner/'
R=[
(r'Draw a picture of ([\w ]+?) and ([\w ]+?)\. Write each word under its picture\.',r'Draw one picture for each word: \1, \2. Write the word under each picture.'),
(r'Learn the words of ([A-Z][\w ]+)\.',r'Learn the words for \1.'),
(r'Use the words of ([A-Z][\w ]+) in sentences\.',r'Use the words for \1 in sentences.'),
(r'Parent: point to each one and say the word slowly: ([^.]+)\. Child says it back\.',r'Parent: point to each one and say the word slowly: \1. Your child says it back.'),
(r'Press the sound button on each word: ([^.]+)\. Child points to',r'Press the sound button on each word: \1. Your child points to'),
(r'Sound time\. Parent says these sounds out loud, short and clear: ([^.]+)\. Child copies\.',lambda m:'Sound time. The parent says these sounds, short and clear: '+m.group(1).replace(' and ',', ')+'. The child copies them.'),
(r'Parent writes ([\w, ]+) on a card in big letters\. Child points to the first letter and says the word\.',r'The parent writes \1 on cards in big letters. The child points to the first letter and says the word.'),
(r'Colour them in\. Parent writes the first letter of each word\.',r'Colour them in. The parent writes the first letter of each word.'),
(r'Play Word Hunt\. Parent says a word',r'Play Word Hunt. The parent says a word'),
(r'Then swap: your child says, you point\.',r'Then swap: your child says the word and you point.'),
(r'for what you both are doing',r'for what you are both doing'),
(r'Say each sound or word clearly and short\.',r'Keep each sound or word short and clear.'),
(r'Say letter sounds short and clear, not letter names: for example the first sound of sun, not the name of the letter\.',r'Say the letter sounds, not the letter names. For example, say the first sound of sun, not the name of the letter. Keep each sound short and clear.'),
(r'they find something for it, point to it, or act it out\.',r'they find it, point to it or act it out.'),
(r'Choose your own practice\. Teach one word',r'Choose your own practice. For example, teach one word'),
(r'Rehearse a full conversation with a mirror or a friend\.',r'Rehearse a full conversation in front of a mirror or with a friend.'),
(r'Record the final voice sample and compare with month one\.',r'Record the final voice sample and compare it with Month 1.'),
(r'then fill the recall boxes from your head alone',r'then fill in the recall boxes from memory'),
(r'Fill the focus, vocabulary',r'Fill in the focus, vocabulary'),
(r'I live in Lahore ↘ · Where do you work ↘',r'I live in Lahore. ↘ · Where do you work? ↘'),
(r'Are you ready ↗ · Really ↗ · Is that okay ↗',r'Are you ready? ↗ · Really? ↗ · Is that okay? ↗'),
(r'safe for most work email\.',r'safe for most work emails.'),
(r'Yours sincerely: named formal letters\.',r'Yours sincerely: for formal letters to a named person.'),
(r'I am having headache',r'I am having a headache'),
]
hit=[0]*len(R)
for f in glob.glob(P+'data/*.php'):
    t=o=open(f,encoding='utf8').read()
    for i,(a,b) in enumerate(R): t,n=re.subn(a,b,t);hit[i]+=n
    json.loads(t[t.index("EPPJSON'")+8:t.rindex('EPPJSON')])
    if t!=o: open(f,'w',encoding='utf8').write(t)
for (a,b),n in zip(R,hit): print(n,a[:60])
f=P+'assets/planner-options.js';t=open(f,encoding='utf8').read()
for a,b in [('I will do 5 minutes the next','I will practise for 5 minutes the next'),('I will do the page the next day','I will finish the page the next day'),('I will do 10 minutes a day','I will practise for 10 minutes a day')]:
    t=t.replace(a,b)
open(f,'w',encoding='utf8').write(t)
f=P+'assets/planner.js';t=open(f,encoding='utf8').read()
for a,b in [(": Rewritten As A SMART Sentence",": Write It As A SMART Sentence"),("Words That Still Will Not Stick","Words I Still Forget"),("No book on the go right now.","You are not reading a book right now."),("+ ' day' + (w.o > 1 ? 's' : '') + ' ago","+ ' Day' + (w.o > 1 ? 's' : '') + ' Ago")]:
    print(t.count(a),a);t=t.replace(a,b)
open(f,'w',encoding='utf8').write(t)
