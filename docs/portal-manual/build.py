"""Builds the Roman Urdu portal guides (HTML pages for PDF). Screenshots: img/ (sample accounts only)."""
import os, html
D=os.path.dirname(os.path.abspath(__file__)); F='../../plugins/easy-peasy-lms/assets/fonts/nunito.woff2'
CSS="""@font-face{font-family:N;src:url('%s');font-weight:200 1000}
@page{size:900px 1240px;margin:0}*{box-sizing:border-box;margin:0}body{font-family:N,sans-serif;color:#3f1d5c;-webkit-print-color-adjust:exact}
.pg{width:900px;height:1240px;background:#fdeaf1;padding:42px 54px 0;position:relative;overflow:hidden;page-break-after:always;break-after:page}.pg:last-child{page-break-after:auto;break-after:auto}
.no{display:inline-block;background:#5b2a86;color:#fff;font-weight:800;font-size:23px;border-radius:99px;padding:8px 24px}
h1{font-size:50px;font-weight:900;line-height:1.15;margin:16px 0 8px}.sub{font-size:27px;color:#6e5f80;line-height:1.4}
.row{display:flex;gap:38px;margin-top:30px;align-items:flex-start}.shot{flex:0 0 370px;border-radius:34px;border:10px solid #fff;background:#fff;overflow:hidden;height:740px;box-shadow:0 14px 26px #e3b3c6}
.shot.a{height:auto;max-height:740px}.shot img{width:100%%;display:block}
ol{list-style:none;padding:0;flex:1;min-width:0;overflow-wrap:anywhere;counter-reset:s}li{counter-increment:s;background:#fff;border-radius:26px;padding:18px 20px 18px 74px;margin-bottom:16px;font-size:25px;line-height:1.38;position:relative}
li::before{content:counter(s);position:absolute;left:18px;top:18px;width:40px;height:40px;border-radius:50%%;background:#fbdce7;color:#5b2a86;font-weight:900;text-align:center;line-height:40px;font-size:23px}
b{color:#8f2347;font-weight:800}.tip{background:#5b2a86;color:#fff;border-radius:26px;padding:20px 26px;font-size:24px;line-height:1.4;margin-top:24px}.tip b{color:#ffd3e2}
.ft{position:absolute;left:54px;right:54px;bottom:26px;display:flex;justify-content:space-between;font-size:20px;color:#6e5f80;font-weight:700}
.cover{text-align:center;padding-top:150px}.cover img.l{width:170px;border-radius:44px;background:#fff;padding:18px}.cover h1{font-size:74px;margin-top:40px}.box{background:#fff;border-radius:36px;padding:32px 40px;margin:44px auto 0;text-align:left;width:700px;font-size:29px;line-height:1.75}
.qa{background:#fff;border-radius:24px;padding:11px 24px;margin-top:11px;font-size:22px;line-height:1.32}.qa b{display:block;font-size:24.5px;margin-bottom:2px}"""%F
WA='+92 316 2138218'; URL='easypeasyeng.net/learning-portal'
LOGIN=[('Portal Kholein Aur Login Karein','Mobile, tablet ya laptop: teeno par chalta hai.','login',[
 f'Browser (Chrome ya Safari) mein yeh link kholein: <b>easypeasyeng.net<br>/learning-portal</b>','<b>Username</b> likhein, jo school ne aap ko diya hai.','<b>Password</b> likhein. Chhote aur bare huroof ka khayal rakhein.','<b>Log In</b> dabayein. Apna hi mobile ho to <b>Remember Me</b> par tick rehne dein.'],
 'Apna username aur password kisi doosray ko na batayein.'),
('Password Bhool Gaye?','Fikar na karein, naya password WhatsApp par mil jata hai.','forgot',[
 'Login page par <b>Forgot password?</b> dabayein.','Apna <b>username</b> ya <b>WhatsApp number</b> likhein.','<b>Send request</b> dabayein.','Aakhri qadam: green button <b>Send on WhatsApp</b> dabayein aur WhatsApp mein message <b>Send</b> kar dein.'],
 '5 dafa ghalat password likhne par 15 minute intezar karna parta hai. Is liye bhool gaye hon to <b>Forgot password?</b> hi dabayein.')]
S=LOGIN+[
('Home: Sab Kuch Ek Jagah','Login ke baad sab se pehle yeh page khulta hai.','s-home',[
 'Aaj class ho to sab se upar <b>Class Today</b> nazar aati hai.','<b>Lessons done</b>: kitne lesson mukammal hue.','<b>Homework to do</b>: kitna homework baqi hai.','Upar wale menu ko <b>ungli se side par</b> khiskayein. Wahan My Lessons, Quizzes &amp; Games, Homework, Feedback aur My Scorecard hain.'],
 'Lessons ki ginti <b>1/7</b> ka matlab: teacher ne 7 lesson khole hain, 1 mukammal hua hai.'),
('Class Join Karna','Class se 5 minute pehle taiyar ho kar baith jayein.','s-wait',[
 '<b>Home</b> page par <b>Go To The Waiting Room</b> dabayein. Teacher aa chuki hon to <b>Join the class</b> likha hoga.','Camera aur mic ke liye <b>Allow</b> dabayein, phir <b>Join class</b>.','Teacher ke aane tak <b>class ka waqt</b> dekhein. Bol kar mic aur <b>Play A Sound</b> se awaz check karein.','Teacher class shuru karein to aap <b>khud andar</b> chale jayenge. Page khula rakhein.'],
 'Button nazar na aaye to page ko <b>Refresh</b> karein. Phir bhi na aaye to school ko WhatsApp karein.'),
('Recorded Class Dekhein','Class miss ho gayi? Recording dekh lein.','f-recs',[
 '<b>Home</b> page par neeche jayein.','<b>Class recordings</b> mein class ki tareekh par tap karein aur video chala dein.','Mushkil hissa rok kar dobara dekhein.'],
 'Recording kuch din tak rehti hai. Kitne din, yeh list ke upar likha hota hai. Recording sirf portal wali class ki aati hai, jab teacher record kare.'),
('Lesson Kholna','Teacher jo lesson khole ga, wahi yahan khulay ga.','s-lessons',[
 'Menu se <b>My Lessons</b> dabayein.','Apna lesson chunein aur us par tap karein.','<b>Vocabulary, Grammar, Speaking</b> waghera dabane se sirf us skill ke lesson nazar aate hain.','Grey rang wala lesson abhi <b>band</b> hai. Teacher jab khole ga tab khulay ga.'],
 'Lessons tarteeb se parhein. Pehle Lesson 1, phir Lesson 2.'),
('Lesson Parhna','Har lesson ke do hissay hain: Lesson aur Games.','s-lesson',[
 '<b>Lesson</b> tab mein parhai hai, <b>Games</b> tab mein us lesson ki games.','Pehle <b>Goal</b> parhein: aaj kya seekhna hai.','Neeche aate jayein aur har hissa tarteeb se karein.','<b>Practice</b> ki line batati hai ke kitne hissay check ho chukay hain.'],
 'Jahan <b>Listen</b> ka button ho, usay dabayein, sunein aur zor se dohrayein. Sath hi <b>American</b> ya <b>British</b> accent chunein. <b>American And British English</b> card mein dono accents ka farq sunein.'),
('Practice Aur Check Answers','Jawab dein aur foran dekhein ke sahi hai ya nahi.','s-practice',[
 'Sahi lafz par <b>tap</b> karein, ya khali jagah mein lafz likhein.','Sab jawab de kar <b>Check Answers</b> dabayein.','<b>Hara rang</b>: jawab sahi hai.','<b>Laal rang</b>: jawab ghalat hai. Dobara koshish karein.'],
 'Ghalti se na darein. Ghalti karna seekhnay ka hissa hai.'),
('Games Khelna','Har lesson ke baad us ki games khelein.','s-games',[
 'Lesson ke upar <b>Games</b> tab dabayein, ya menu se <b>Quizzes &amp; Games</b> kholein. Wahan sab games tasveeron ke sath hain.','Pehle game ki <b>hidayat</b> parhein ya speaker dabayein.','Game khatam ho to <b>Next game</b> dabayein.','Ek game jitni dafa chahein khelein. Aap ka <b>sab se acha score</b> save hota hai.'],
 'Awaz na aaye to mobile ki <b>volume</b> barhayein aur silent mode band karein. Phir <b>Test sound</b> dabayein.'),
('Homework Bhejna','Likh kar, photo, awaz ya video se.','s-homework',[
 'Menu se <b>Homework</b> kholein. <b>To do</b> ka matlab homework baqi hai.','<b>Your answer</b> mein jawab likhein.','Copy par ho to <b>Choose File</b> se photo lagayein. <b>Voice Recording</b> mein <b>Record My Voice</b> dabayein.','<b>Send to teacher</b> dabayein aur page band na karein jab tak bheja na jaye.'],
 'Video bhejte waqt acha internet ya Wi-Fi istemal karein.'),
('Teacher Ka Feedback','Teacher homework check kar ke yahan jawab deta hai.','s-feedback',[
 'Menu se <b>Feedback</b> dabayein.','Teacher ke <b>stars</b> aur comment dekhein.','Teacher ne jo bataya ho, usay dobara practice karein.'],
 'Feedback samajh na aaye to agli class mein teacher se zaroor poochein.'),
('My Scorecard','Apni mehnat ka nateeja khud dekhein.','s-score',[
 'Menu se <b>My Scorecard</b> dabayein.','Yahan <b>stars</b>, tests, games aur average score nazar aate hain.','90% ya zyada par <b>3 stars</b>, 60% ya zyada par <b>2 stars</b>, koshish karne par <b>1 star</b>.','<b>Print / save PDF</b> se scorecard save kar saktay hain.'],
 'Score kam ho to wahi game dobara khelein. Behtar score khud save ho jata hai.')]
P=LOGIN+[
('My Children: Apne Bachay Dekhein','Ek hi login se apne sab bachon ko dekh saktay hain.','p-home',[
 'Login ke baad <b>My Children</b> page khulta hai.','Upar aaj ki <b>class ka waqt</b> nazar aata hai.','Neeche har bachay ka <b>card</b> hai: lessons, homework aur feedback ki ginti ke sath.','Poori tafseel ke liye bachay ke card par <b>View details</b> dabayein.'],
 'Bachay ka naam nazar na aaye to school ko WhatsApp karein. School usay aap ke account se jor dega.'),
('Bachay Ki Tafseel','Parhai ka poora haal ek page par.','p-child',[
 '<b>Lessons completed</b>: kitne lesson mukammal hue.','<b>Homework submitted</b> aur <b>pending</b>: kitna bheja aur kitna baqi hai.','<b>Overall progress</b>: poori parhai kitne feesad hui.','Neeche homework par tap kar ke bachay ka jawab aur <b>teacher ka feedback</b> parhein.'],
 'Doosray bachay ko dekhnay ke liye upar <b>All my children</b> dabayein.'),
('Har Class Ki Report','Class ke baad teacher yahan aaj ka haal likhta hai.','f-class',[
 'Bachay ka naam kholein aur <b>Class report</b> tak neeche jayein.','<b>Present, Late ya Absent</b> se haaziri dekhein.','<b>We learned</b>: aaj kya parha. <b>New words</b>: naye lafz.','Neeche skill ke number hote hain, jaise Vocabulary 9/10.'],
 'Class miss ho to yahan se us din ka sabaq aur naye lafz dekh lein.'),
('Recorded Class Dekhein','Class miss ho gayi? Recording dekh lein.','f-recs',[
 'Bachay ka naam kholein aur sab se neeche jayein.','<b>Class recordings</b> mein class ki tareekh par tap karein aur video chala dein.','Mushkil hissa rok kar dobara dekhein.'],
 'Recording kuch din tak rehti hai. Kitne din, yeh list ke upar likha hota hai. Recording sirf portal wali class ki aati hai, jab teacher record kare.'),
('Monthly Report','Har mahine ki report, har skill ke hisab se.','p-report',[
 'Bachay ke page par <b>Monthly Report</b> mein mahina chunein.','Bara number poore mahine ka <b>average</b> hai.','Har skill alag hai: Vocabulary, Listening, Speaking, Reading, Writing aur Grammar.','<b>Not marked this month</b> ka matlab: is mahine us skill ka kaam check nahi hua.'],
 'Number kahan se aate hain, yeh <b>Where Do These Marks Come From?</b> dabane se parh saktay hain.'),
('Ghar Par Bachay Ki Madad','Aap ke rozana chand minute bohat farq daltay hain.','s-home',[
 'Class se pehle bachay ke account mein <b>login</b> karwa dein aur mic, camera check kar lein.','Bachay se poochein: <b>"Aaj konsa lesson kiya?"</b> aur us ki games khelnay dein.','Haftay mein do dafa <b>Homework to do</b> dekhein.','<b>Feedback</b> bachay ke sath parhein aur us ki tareef karein.'],
 'Jawab bachay ko khud dene dein, taa ke teacher ko asal level maloom rahe.')]
QA=[('Page theek nazar nahi aa raha','Page refresh karein. Phir bhi masla ho to browser band kar ke dobara kholein.'),
('Awaz nahi aa rahi','Volume barhayein, silent mode band karein aur headphones nikal kar dekhein.'),
('Teacher ko meri awaz nahi ja rahi','Browser ki settings mein easypeasyeng.net ke liye Microphone ko Allow karein, phir class dobara join karein.'),
('Lesson nahi khul raha','Ho sakta hai teacher ne abhi khola na ho. Teacher se poochein.'),
('Video homework nahi ja raha','Wi-Fi istemal karein aur choti video banayein, phir dobara bhejein.'),
('Portal ko app ki tarah rakhna hai','Android: Chrome mein Install dabayein. iPhone: Safari mein Share, phir Add to Home Screen dabayein.'),
('Yeh guide dobara chahiye','Portal mein login kar ke menu mein <b style="display:inline;font-size:inherit">Guide</b> kholein. Wahan hamesha sab se nayi guide hoti hai.')]
TCSS='table{width:100%;border-collapse:separate;border-spacing:0 12px;margin-top:24px;font-size:28px}td{background:#fff;padding:22px 26px;vertical-align:top;line-height:1.35}td:first-child{border-radius:20px 0 0 20px;font-weight:800;width:34%}td:last-child{border-radius:0 20px 20px 0}'
def build(name,title,sub,steps,qa=None,extra=''):
    n=len(steps)+2+bool(extra); o=f"<!doctype html><meta charset=utf-8><title>{title}</title><style>{CSS+(TCSS if extra else "")}</style>"
    ft=lambda i:f'<div class=ft><span>Easy Peasy English · Learn &amp; Have Fun</span><span>{i} / {n}</span></div>'
    o+=f'<section class="pg cover"><img class=l src="img/logo.png"><h1>{title}</h1><p class=sub>{sub}</p><div class=box><b>Portal Ka Link</b><br>{URL}<br><b>Madad Ke Liye WhatsApp</b><br>{WA}</div><p class=sub style="margin-top:40px">Tasveeron mein naam aur number sirf misaal ke liye hain.</p>{ft(1)}</section>'
    for i,(h,s,img,li,tip) in enumerate(steps,1):
        o+=f'<section class=pg data-id="{img}" data-pre="Step "><span class=no>Step {i}</span><h1>{h}</h1><p class=sub>{s}</p><div class=row><div class="shot a"><img src="img/{img}.png"></div><ol>{"".join("<li>"+x+"</li>" for x in li)}</ol></div><div class=tip><b>Yaad Rakhein:</b> {tip}</div>{ft(i+1)}</section>'
    if extra: o+=f'<section class=pg>{extra}{ft(n-1)}</section>'
    o+=f'<section class=pg><span class=no>Madad</span><h1>Aam Masle Aur Un Ka Hal</h1>{"".join(f"<div class=qa><b>{q}</b>{a}</div>" for q,a in (qa or QA))}<div class=tip>Masla hal na ho to screenshot ke sath WhatsApp karein: <b>{WA}</b>. Screenshot mein password nazar na aaye.</div>{ft(n)}</section>'
    open(f'{D}/{name}.html','w').write(o)
build('student-guide','Student Portal Guide','Portal istemal karne ka aasan tareeqa, step by step',S)
build('parent-guide','Parent Portal Guide','Apne bachay ki parhai dekhnay ka aasan tareeqa',P)

J=[
('Registration Link Kholein','Yeh form fees jama karne ke baad bharein.','r-open',[
 'School WhatsApp par aap ko <b>registration link</b> bhejta hai. Us par tap karein.','<b>Portal Registration</b> ka form khul jaye ga.','Sab bachon ke liye <b>ek hi form</b> bharein.','Link nahi mila? WhatsApp karein: <b>'+WA+'</b>'],
 'Link ke baghair form nahi khulta. Yeh link sirf school bhejta hai.'),
('Parent Ki Maloomat','Yahan walid, walida ya guardian apni maloomat likhein.','r-parent',[
 '<b>Parent / guardian name</b>: apna poora naam likhein.','<b>Parent WhatsApp number</b>: woh number likhein jis par WhatsApp chalta ho.','<b>Email</b>: apna sahi email likhein. Username aur password isi par aate hain.'],
 'Email ek dafa dobara parh lein. Ek harf bhi ghalat ho to email nahi mile ga.'),
('Bachon Ke Naam','Ek se zyada bachay hon to sab ke naam yahin likhein.','r-kids',[
 '<b>Child 1 name</b> mein pehle bachay ka naam likhein.','<b>Level</b> chunein. Maloom na ho to <b>Not sure, please help us</b> chunein.','<b>Class time</b> mein apna waqt chunein. Bacha usi class mein khud shamil ho jata hai.','Doosra bacha ho to <b>+ Add another child</b> dabayein.'],
 'Har bachay ka apna naam, level aur class time alag chunein.'),
('Fees Ki Maloomat Aur Register','Fees ki raseed ka screenshot ya PDF ho to sath laga dein. Yeh lazmi nahi.','r-fee',[
 '<b>Payment mode</b> chunein aur bank ya app ka naam likhein.','<b>Account holder name</b>: jis ke account se fees gayi, us ka naam likhein.','<b>Fee paid for</b> mein mahine aur <b>Starting date</b> mein din, mahina aur saal chunein.','Tasveer ke liye <b>Photo / Screenshot</b> ya PDF ke liye <b>PDF File</b> dabayein (optional), phir <b>Register</b> dabayein.'],
 'Raseed na ho to us ke baghair bhi Register karein aur baad mein WhatsApp par bhej dein. Register sirf ek dafa dabayein.'),
('Username Aur Password Save Karein','Registration mukammal hote hi yeh page khulta hai.','r-done',[
 'Is page ka foran <b>screenshot</b> le lein.','<b>Parent</b> ka username walidain ke liye hai.','<b>Child</b> ka username bachay ke liye hai. Har bachay ka username alag hai.','Poore ghar ka <b>password ek hi</b> hai.'],
 'Yeh maloomat email par bhi aati hai. Email nazar na aaye to Spam folder dekhein.'),
('Login Karein','Parents aur students dono isi page se login karte hain.','login',[
 f'Yeh link kholein: <b>easypeasyeng.net<br>/learning-portal</b>','Walidain <b>Parent</b> wala username likhein. Student <b>Child</b> wala username likhe.','<b>Password</b> likhein aur <b>Log In</b> dabayein.','Password bhool jayein to <b>Forgot password?</b> dabayein.'],
 'Ek hi mobile par account badalna ho to pehle upar <b>Log out</b> dabayein, phir doosra username likhein.'),
('Parents Ko Kya Nazar Aata Hai','Parent account mein bachon ki poori parhai dekhein.','p-home',[
 '<b>My Children</b> mein aap ke sab bachay nazar aate hain.','Upar <b>class ka waqt</b> hota hai.','Bachay ke card par <b>View details</b> dabayein.','Wahan lessons, homework, teacher ka feedback aur <b>Monthly Report</b> dekhein.'],
 'Parent account sirf dekhnay ke liye hai. Lesson aur games bacha apne account se kare ga.'),
('Student Ko Kya Nazar Aata Hai','Student apne username se login kare to yeh page khulta hai.','s-home',[
 '<b>Class Today</b>: aaj ki class ka waqt.','<b>My Lessons</b>: teacher jo lesson khole, woh yahan aata hai.','<b>Quizzes &amp; Games</b>, <b>Homework</b>, <b>Feedback</b> aur <b>My Scorecard</b> bhi isi menu mein hain.','Menu ko <b>ungli se side par</b> khiskayein to baqi buttons nazar aate hain.'],
 'Naye account mein lessons khali hon to fikar na karein. Teacher lesson khole ga to nazar aa jaye ga.'),
S[3],
('Lesson, Games Aur Homework','Class ke baad student yeh kaam kare.','s-lesson',[
 '<b>My Lessons</b> mein apna lesson kholein aur parhein.','<b>Practice</b> ke jawab de kar <b>Check Answers</b> dabayein.','Lesson ke upar <b>Games</b> dabayein aur us ki games khelein.','<b>Homework</b> mein jawab likhein ya photo lagayein, phir <b>Send to teacher</b> dabayein.'],
 'Teacher ka jawab <b>Feedback</b> mein aata hai.')]
QA1=QA
QA=[('Registration link nahi khul raha','Link purana ho sakta hai. School se WhatsApp par naya link mangein.'),
('Username ya password nahi mila','Email ka Spam folder dekhein. Na mile to login page par Forgot password? dabayein.')]+QA[1:4]+QA[5:6]
build('join-guide','Portal Join Guide','Parents aur students ke liye: registration se pehli class tak',J)

# ---------- Benefits guide: one feature per page ----------
BCSS=CSS+""".bx{flex:1;min-width:0}.bk{background:#fff;border-radius:26px;padding:24px 26px;margin-bottom:22px;font-size:27px;line-height:1.42}.bk h3{font-size:29px;font-weight:900;margin-bottom:6px;color:#3f1d5c}
.bk.s{background:#efe2fa}.bk.p{background:#ffdce8}.pgb .shot{flex-basis:430px;height:auto;max-height:850px}.pgb .row{gap:30px}.pgb .sub{font-size:28px}
table{width:100%;border-collapse:separate;border-spacing:0 9px;margin-top:20px;font-size:27px}td{background:#fff;padding:19px 24px;vertical-align:top;line-height:1.3}td:first-child{border-radius:20px 0 0 20px;font-weight:800;width:36%}td:last-child{border-radius:0 20px 20px 0}"""
V=[
('Live Class, Portal Ke Andar','Teacher class shuru kare to Home par hara button aa jata hai.','f-live','Student Home par <b>Join the class</b> dabata hai aur class khul jati hai.','Link dhoondne ki zaroorat nahi. Ek button dabayein aur class mein pohanch jayein.','Bachay ki class ka waqt aap ko apne account mein bhi nazar aata hai.'),
('Class Se Pehle Camera Aur Mic Check','Class mein jane se pehle hi pata chal jata hai ke sab theek hai.','f-room','Class khulne se pehle ek page aata hai jahan camera aur mic check hote hain.','Class ke darmiyan "awaz nahi aa rahi" wala masla kam hota hai. Camera band bhi rakh saktay hain.','Bachay ko class ke liye tayyar karna aasan ho jata hai.'),
('Lessons Tarteeb Se, Ek Hi Jagah','Har unit aur har lesson apni jagah par.','s-lessons','<b>My Lessons</b> mein teacher ke khole hue lessons tarteeb se hote hain. Mukammal lesson par <b>Completed</b> likha aata hai.','Class ke baad bhi lesson dobara parh saktay hain. Copy ya notes gum hone ka masla nahi.','Aap dekh saktay hain ke bacha kis lesson tak pohancha hai.'),
('Lafz Sunein, Urdu Matlab Ke Sath','Naye lafz par tap karein aur us ki awaz sunein.','f-words','Lesson ke lafzon ke card hain. Card par tap karne se lafz ki <b>awaz</b> aati hai. Bachon ke lessons mein <b>Urdu matlab</b> bhi hota hai.','Lafz ka matlab aur bolne ka tareeqa dono ek sath seekhte hain.','Aap bhi bachay ke sath lafz sun kar practice karwa saktay hain.'),
('Games Se Seekhna','Sunein, tasveer pehchanein aur jawab dein.','f-tap','Lesson ke sath us ki apni <b>games</b> hoti hain: sun kar tasveer chunna, jore milana, kahani tarteeb dena aur bohat kuch.','Parhai khel jaisi lagti hai aur wahi lafz baar baar yaad hote hain.','Bachay ka screen ka waqt English seekhnay mein lagta hai.'),
('Jumlay Banana Seekhein','Lafzon ko sahi tarteeb mein laga kar jumla banayein.','f-sentence','Bacha pehle jumla <b>sunta</b> hai, phir lafzon ko tap kar ke sahi tarteeb mein lagata hai.','Sirf lafz nahi, poora jumla banana aata hai. Grammar bhi sath sath samajh aati hai.','Report mein nazar aata hai ke bachay ne kaunse jumlay banaye.'),
('Bol Kar Record Karein','Speaking ki practice ghar par bhi.','f-speak','Bachon ke kai lessons mein bacha mic dabata hai, jumla bolta hai aur recording <b>teacher ko bhejta</b> hai.','Sharmeelay bachay bhi araam se bol saktay hain. Pasand na aaye to dobara record karein.','Teacher bachay ki awaz sun kar us ki speaking check karta hai.'),
('Urdu Mein Hidayat','Bachon ki games mein hidayat English aur Urdu dono mein.','f-urdu','Game ke upar likha hota hai ke kya karna hai, <b>Urdu</b> mein bhi. Speaker dabane se hidayat sunai deti hai.','Bacha khud samajh kar game khel leta hai.','English na bhi aati ho to aap bachay ki madad kar saktay hain.'),
('Homework Mobile Se Bhejein','Likh kar, photo se ya video bana kar.','s-homework','Homework portal mein hi milta hai aur wahin se <b>teacher ko bheja</b> jata hai.','Copy ki photo khench kar bhej dein. Kaunsa homework baqi hai, yeh bhi saaf likha hota hai.','Aap ko pata hota hai ke homework bheja gaya ya abhi baqi hai.'),
('Teacher Ka Feedback','Har check hue homework par stars aur comment.','s-feedback','Teacher homework check kar ke <b>stars</b> aur apna comment likhta hai.','Pata chalta hai ke kya acha kiya aur kya behtar karna hai.','Teacher ki raaye aap khud parh saktay hain, poochnay ki zaroorat nahi.'),
('Scorecard Aur Stars','Mehnat ka nateeja foran nazar aata hai.','s-score','Tests, games aur lessons ka hisab <b>My Scorecard</b> mein hota hai. Har achi koshish par stars miltay hain.','Zyada stars lenay ka shauq bachay ko dobara practice karwata hai.','Scorecard ko <b>Print / save PDF</b> se save kar saktay hain.'),
('Har Skill Ki Alag Report','Bachay ki taqat aur kamzori saaf nazar aati hai.','f-skills','Vocabulary, Listening, Speaking, Reading, Writing aur Grammar, <b>har skill ke number alag</b> hain.','Student ko pata hota hai ke kis skill par zyada mehnat karni hai.','"Bacha kaisa chal raha hai?" ka jawab number ke sath milta hai.'),
('Report: Har Skill Ka Mahana Number','Har mahine ka haal, aur pichle mahine se farq.','p-report','Har mahine ki report mein number, average aur <b>pichle mahine se muqabla</b> hota hai.','Apni taraqqi mahina ba mahina dekh saktay hain.','Mahina chunein aur poori report parhein. School se poochnay ka intezar nahi.'),
('Bachay Ne Kya Kya Seekha','Seekhay hue lafz aur jumlay, naam ke sath.','f-learned','Portal khud likhta hai ke bachay ne <b>kaunse lafz</b> seekhay aur <b>kaunse jumlay</b> banaye.','Apne seekhay hue lafz ek jagah dekh kar dohra saktay hain.','Bachay se wahi lafz pooch kar ghar par revision karwa dein.'),
('Ek Login, Sab Bachay','Do ya zyada bachay hon to bhi ek hi parent account.','f-kids','Parent account mein <b>har bachay ka alag card</b> hota hai: lessons, homework aur feedback ke sath.','Har bachay ka apna account, apne lessons aur apna scorecard hota hai.','Alag alag login yaad rakhnay ki zaroorat nahi. Sab bachay ek page par.')]
v={x[2]:x for x in V}
NEW={
'board':('Live Board, Sab Ke Samne','Teacher likhta hai, student foran dekhta hai.','f-board','Teacher class mein <b>white board</b> khol kar pen, highlighter aur text se likhta hai. Teacher apni <b>screen</b> bhi dikha sakta hai.','Spelling, jumlay aur tasveerein live dekh kar samajhna aasan hota hai. Teacher ijazat de to student khud bhi board par likh sakta hai.','Bacha sirf sunta nahi, likha hua bhi sath sath dekhta hai.'),
'question':('Class Mein Hissa Lena','Sawal, chat, hath uthana aur stars.','f-question','Teacher class ke darmiyan <b>Quick Question</b> bhejta hai aur student apni screen par jawab chunta hai. <b>Raise hand</b>, <b>React</b>, <b>Chat</b> aur timer bhi hain.','Student sirf sunta nahi, khud hissa leta hai. Acha kaam karne par teacher <b>star</b> deta hai.','Teacher ko pata chalta hai ke kis bachay ne kya jawab diya, is liye har bachay par nazar rehti hai.'),
'recs':('Recorded Class Dobara Dekhein','Class miss ho gayi? Recording dekh lein.','f-recs','Portal ke andar wali class teacher <b>record</b> kare to recording portal mein aa jati hai. Us par tareekh, waqt aur kitne minute ki hai, sab likha hota hai.','Mushkil hissa rok kar dobara dekh saktay hain. Chutti ho jaye to bhi sabaq reh nahi jata.','Aap bhi dekh saktay hain ke class mein kya parhaya gaya. Recording sirf usi class ke students aur un ke parents dekh saktay hain.','Recording kuch din tak rehti hai (kitne din, yeh list ke upar likha hota hai), is liye waqt par dekh lein.'),
'class':('Har Class Ki Report','Class ke baad: haaziri, aaj ka sabaq aur number.','f-class','Teacher har class ka haal likhta hai: <b>Present, Late ya Absent</b>, aaj kya seekha, naye lafz, skill ke number aur classwork ke stars.','Jo class miss ho, us ka sabaq aur naye lafz yahan se parh saktay hain.','Mahina khatam hone ka intezar nahi. Teacher report save kare to aap foran dekh saktay hain ke aaj class mein kya hua.'),
'mwords':('Report: Kitne Naye Lafz Seekhay','Ginti bhi, aur lafzon ke naam bhi.','f-mwords','Monthly Report mein teen ginti hain: is mahine ke <b>naye lafz</b>, ab tak <b>pakkay yaad</b> lafz, aur woh lafz jin ki <b>practice baqi</b> hai.','Pata hota hai ke kaunse lafz abhi dohranay hain.','Neeche lafzon ke naam bhi likhe hote hain. Khanay ki mez par 5 lafz pooch lein, revision ho jaye gi.'),
'habits':('Report: Class Mein Kaisa Hai','Teacher 5 mein se number deta hai.','f-habits','Teacher in par number deta hai: class mein hissa lena, <b>confidence</b> se bolna, saaf <b>pronunciation</b>, dehan se sunna, waqt par homework. Sath mein <b>haaziri</b>, homework aur games ki ginti.','Number ke ilawa apni aadatein bhi behtar karne ka mauqa milta hai.','Aap ko sirf marks nahi, bachay ka confidence aur rawaiya bhi pata chalta hai.','Jin levels mein Writing hai, un mein ideas, lafz, grammar, spelling aur tarteeb ke number bhi alag hote hain.'),
'progress':('Report: 3 Mahine Ki Taraqqi','Teen mahine sath sath, ek hi nazar mein.','f-progress','Report mein chart hota hai jo <b>pichle 3 mahine</b> ke number dikhata hai. Har skill ke sath bhi likha hota hai ke pichle mahine se kitna farq aaya.','Apni mehnat ka nateeja barhta hua dekh kar aur shauq hota hai.','Ek nazar mein pata chal jata hai ke bacha aage barh raha hai ya madad ki zaroorat hai.'),
'strength':('Report: Teacher Ka Paigham','Bachay ki khoobiyan, ghar ki practice aur agla mahina.','f-strength','Teacher khud likhta hai: <b>Strengths</b> (bacha kis mein acha hai), <b>Practise At Home</b> (ghar par kya karein), <b>Next Month We Will</b> (agle mahine kya parhein ge) aur apna paigham.','Apni khoobi parh kar hausla barhta hai aur agla qadam saaf hota hai.','Aap ko andaza nahi lagana parta ke ghar par kya karwana hai. Report ko <b>Print Or Save As PDF</b> se save bhi kar saktay hain.'),
}
def L(k): return v[k]
R=[('Skills Ke Number','Vocabulary, Speaking, Listening waghera, har ek alag'),('Naye Lafz','Kitne seekhay, kitne pakkay hain, aur un ke naam'),('Class Ki Aadatein','Confidence, pronunciation, dehan, hissa lena'),('Haaziri','Kitni classes mein aaya, kitni dafa late hua'),('Homework','Kitna diya, kitna waqt par diya'),('Games','Is mahine kitni games khelin'),('Taraqqi Ka Chart','Pichle 3 mahine ka muqabla'),('Strengths','Bacha kis cheez mein acha hai'),('Ghar Ki Practice','Ghar par kya aur kitni dafa karna hai'),('Agla Mahina','Aagay kya parhaya jaye ga'),('Teacher Ka Paigham','Teacher ke apne alfaaz mein')]
SEC=[('Live Class',[L('f-live'),L('f-room'),NEW['board'],NEW['question'],NEW['recs'],NEW['class']]),
('Lessons Aur Games',[L('s-lessons'),L('f-words'),L('f-tap'),L('f-sentence'),L('f-speak'),L('f-urdu')]),
('Homework Aur Stars',[L('s-homework'),L('s-feedback'),L('s-score')]),
('Reports',['TABLE',L('p-report'),NEW['mwords'],NEW['habits'],NEW['progress'],NEW['strength'],L('f-skills'),L('f-learned')]),
('Parent Account',[L('f-kids')])]
def benefits():
    nf=sum(1 for _,l in SEC for x in l if x!='TABLE'); n=nf+3; title='Learning Portal Ke Faiday'; pg=1; k=0
    X=".dn .shot{flex-basis:372px}.dn .bk{font-size:24.5px;padding:18px 22px;margin-bottom:16px;line-height:1.38}.dn .bk h3{font-size:27px}.dn .row{margin-top:22px}.wide .shot img{height:430px;object-fit:cover;object-position:top}.wide{display:block;margin-top:26px}.wide .shot{width:100%;height:auto;border-radius:26px;margin-bottom:22px}.wide .bk{padding:18px 24px;margin-bottom:14px;font-size:25px}.note{background:#5b2a86;color:#fff;border-radius:26px;padding:18px 26px;font-size:24px;line-height:1.4;margin-top:22px}.note b{color:#ffd3e2}"
    o=f"<!doctype html><meta charset=utf-8><title>{title}</title><style>{BCSS.replace('%%','%')}{X}</style>"
    ft=lambda i:f'<div class=ft><span>Easy Peasy English · Learn &amp; Have Fun</span><span>{i} / {n}</span></div>'
    o+=f'<section class="pg cover"><img class=l src="img/logo.png"><h1>{title}</h1><p class=sub>Students aur parents ko kya kya milta hai, screenshots ke sath</p><div class=box><b>Portal Ka Link</b><br>{URL}<br><b>WhatsApp</b><br>{WA}</div><p class=sub style="margin-top:40px">Tasveeron mein naam aur number sirf misaal ke liye hain.</p>{ft(1)}</section>'
    for sec,l in SEC:
        for x in l:
            pg+=1
            if x=='TABLE':
                o+=f'<section class="pg rp"><span class=no>Reports</span><h1>Monthly Report Mein Kya Kya Hoga?</h1><p class=sub>Teacher aam taur par mahine ke aakhir mein report share karta hai.</p><table style="font-size:25px">{"".join(f"<tr><td style=padding:10px_22px>{a}</td><td style=padding:10px_22px>{b}</td></tr>".replace("_"," ").replace("style=padding:10px 22px","style=\"padding:10px 22px\"") for a,b in R)}</table>{ft(pg)}</section>'; continue
            k+=1; h,s,img,w,st,pa=x[:6]; note=f'<div class=note><b>Yaad Rakhein:</b> {x[6]}</div>' if len(x)>6 else ''
            o+=f'<section class="pg pgb{" dn" if x in NEW.values() else ""}" data-id="{img}" data-pre="{sec} · "><span class=no>{sec} · {k}</span><h1>{h}</h1><p class=sub>{s}</p><div class="row{" wide" if img=="f-board" else ""}"><div class="shot a"><img src="img/{img}.png"></div><div class=bx><div class=bk><h3>Yeh Kya Hai</h3>{w}</div><div class="bk s"><h3>Student Ko Faida</h3>{st}</div><div class="bk p"><h3>Parents Ko Faida</h3>{pa}</div></div></div>{note}{ft(pg)}</section>'
    T=[('Live class','Ek button se join, board aur sawal jawab'),('Recorded class','Class miss ho to dobara dekhein'),('Har class ki report','Haaziri, sabaq, naye lafz aur number'),('Lessons aur games','Class ke baad bhi practice'),('Speaking','Bol kar record karein, teacher sunta hai'),('Homework','Photo ya video bhejein, feedback payein'),('Monthly Report','Skills, aadatein, taraqqi, teacher ka paigham'),('Parent account','Sab bachay ek login mein, sirf apne bachay'),('Password bhool jayein','WhatsApp par naya password'),('Mobile par','App ki tarah Home Screen par rakhein')]
    o+=f'<section class=pg><span class=no>Khulasa</span><h1>Ek Nazar Mein</h1><p class=sub>Mobile, tablet aur laptop, teeno par chalta hai.</p><table style="font-size:25px">{"".join(f"<tr><td style=\"padding:14px 22px\">{a}</td><td style=\"padding:14px 22px\">{b}</td></tr>" for a,b in T)}</table><div class=tip><b>Join Karna Chahte Hain?</b> Trial class book karne ya course ki maloomat ke liye WhatsApp karein: <b>{WA}</b></div>{ft(n)}</section>'
    open(f'{D}/benefits-guide.html','w').write(o)
benefits()

# ---------- Teacher guide ----------
TS=[
('Login Karein','Apna username aur password school se lein.','login',['Yeh link kholein: <b>easypeasyeng.net<br>/learning-portal</b>','<b>Username</b> aur <b>Password</b> likhein, phir <b>Log In</b> dabayein.','Class ke liye <b>computer aur Chrome</b> sab se behtar hai.','Password bhool jayein to <b>Forgot password?</b> dabayein.'],'Apna password kisi student ya parent ko na dein.'),
('Home Page','Login ke baad sab se pehle yeh page aata hai.','t-home',['Upar likha hai: kitni classes, kitne students, aur kitna <b>homework check karna baqi</b> hai.','<b>My Classes</b>: class shuru karna aur haaziri.','<b>Course Library</b>: lessons dena.','<b>Assigned Work</b>: jo kuch de chuke hain, sab ek jagah.'],'Phone par menu ko ungli se side par khiskayein, baqi buttons nazar aa jayein ge.'),
('Naye Students Apni Class Mein Lein','Home aur My Classes mein New Students ka box.','t-newst',['<b>New In Your Classes</b>: jo bachay khud aap ki class mein shamil hue.','<b>Not In A Class Yet</b>: jin ki abhi koi class nahi.','Bachay ke samne apni class chunein, phir <b>Add To Class</b> dabayein.','Bacha usi waqt aap ki class mein aa jata hai.'],'Yahan sirf naam aur level nazar aata hai. Family ka number aur email sirf admin dekh sakta hai.'),
('Class Shuru Karein','Menu mein My Classes kholein.','t-class',['Apni class ke neeche <b>Start class in the portal</b> dabayein.','<b>Send reminder</b> se students ko WhatsApp par yaad dila saktay hain.','<b>Class Link</b> ek hi dafa bhejein. Har class mein sab bachay isi link se aate hain.','Jo bachay pehle aa jayein un ke naam <b>Start class</b> ke upar nazar aate hain.'],'Trial student ke liye <b>One-Day Links</b> se sirf us din ka link banayein.'),
('Recording On Rakhein','Class khulne se pehle yeh check karein.','t-lobby',['Camera aur mic ki ijazat maangay to <b>Allow</b> dabayein.','<b>Record this class</b> par nishan lagayein. Isi se students ko recorded class milti hai.','Apna chehra recording mein na chahiye to <b>Hide my camera in the recording</b> on rakhein.','<b>Start class</b> dabayein.'],'Google Meet wali class ki recording portal mein nahi aati. Recording ke liye class portal mein lein.'),
('Class Ke Andar Ke Buttons','Neeche wali line mein sab buttons hain.','t-room',['<b>Share screen</b>: lesson ya video dikhayein. Awaz ke liye <b>Also share tab audio</b> on karein.','<b>Highlighter</b>: share ki hui screen par nishan lagayein. <b>Board</b>: screen ke sath white board kholein.','<b>Question</b>: sawal poochein. <b>Timer</b>: waqt lagayein. <b>Star</b>: shabash dein.','Aakhir mein <b>End class</b> dabayein.'],'End class ke baad recording save hone tak page band na karein.'),
('Class Ke Naye Buttons','Hath uthana, React aur More ke buttons.','t-more',['Hath uthane wale bachay <b>number ke sath sab se pehle</b> aate hain. Orange button mein <b>Lower Hand</b> hai.','<b>React</b>: Good, Well Done, Yes, No jaise nishan. Bachay bhi bhej sakte hain.','<b>More</b> mein: <b>Pick A Student</b>, <b>Show A Picture</b>, <b>Lock Microphones</b>, <b>Turn Reactions Off</b>.','Class ke baad <b>Copy Report</b>: kaun aya, kitni dair raha.'],'Class Link se aane wale bachon ki haaziri My Classes mein khud lagayein.'),
('Recording Edit Karein','My Classes mein recording khol kar Edit Recording dabayein.','t-recedit',['Khamoshi aur net rukne wale hisse class ke baad <b>khud kat jate hain</b>.','Aur kaatna ho to <b>Cut Starts Here</b>, phir aage ja kar <b>Cut Ends Here</b> dabayein.','Jo hissa wapas chahiye us ka <b>nishan hata dein</b>.','<b>Save Recording</b> dabayein. Students ko yahi nazar aaye gi.'],'Poori recording mehfooz rehti hai. Bring Back The Full Recording se wapas aa jati hai.'),
('Class Ke Baad Haaziri','My Classes mein Attendance and class report kholein.','t-att',['<b>What we learned today</b>: aaj kya parhaya. Yeh parents parhte hain.','<b>New words</b>: aaj ke naye lafz likhein.','<b>Lesson you taught</b>: aaj wala lesson chunein. Us par <b>Taught</b> ka nishan lag jaye ga.','Har student ka <b>Present, Late ya Absent</b> chunein.'],'Yeh kaam har class ke baad usi din karein. Parents ko report foran nazar aati hai.'),
('Har Student Ke Number','Usi page par har student ke naam ke neeche.','t-att2',['<b>Classwork</b> mein 1 se 3 stars dein.','<b>Skill marks and note</b> khol kar 10 mein se number dein, jaise Vocabulary ya Speaking.','Neeche parents ke liye chota sa <b>note</b> likh saktay hain.','Aakhir mein <b>Save attendance and class report</b> dabayein.'],'Yeh number bachay ki report mein game ke number se double gine jate hain.'),
('Pehle Dekhein, Phir Dein','Course Library mein apni class chunein.','t-new',['Level chunein, phir <b>Which Class Is This For?</b> mein apni class chunein.','<b>Taught</b> matlab parha chuke. <b>Given</b> matlab de chuke. <b>Homework Given</b> matlab homework bhi de chuke.','<b>Show only new lessons</b> par nishan lagayein to sirf naye lessons nazar aayein ge.','<b>Added by Teachers and Admin</b>: jo lessons aap ne ya school ne khud dale, naam ke sath.'],'Lesson dene se pehle hamesha class chunein. Is se koi lesson dobara nahi jaye ga.'),
('Lesson Kholein Aur Parhayein','Library mein lesson ke samne Open dabayein.','t-lesson',['<b>Lesson</b> mein poora sabaq hai. Class mein <b>Share screen</b> se yahi page dikhayein.','Naye format wale lessons mein sawal bhi hain. Student jawab chun kar <b>Check Answers</b> dabata hai.','Neeche <b>Answers</b> aur <b>Teacher plan</b> hai. Yeh sirf teacher ko nazar aate hain.'],'Screen share karte waqt Answers aur Teacher plan wala hissa na dikhayein.'),
('Lesson Ki Games','Usi lesson ke upar Games dabayein.','t-lgames',['<b>Games</b> par number likha hai ke kitni games hain.','Class mein pehli games sath khelein, baqi ghar ke liye chhor dein.','Bachon ki games mein <b>Urdu hidayat</b> bhi hoti hai.','Number khud bachay ki report mein chale jate hain.'],'Student ko har lesson ke sath us ki games khud mil jati hain.'),
('Naya Lesson Dein','Library mein lesson ke samne nishan lagayein.','t-release',['Jo lesson dena hai us par nishan lagayein. Us ki <b>games khud sath chali jati hain</b>.','Neeche class ya student chunein.','Aaj kholna hai to date khali rakhein. Baad mein kholna hai to <b>date</b> chunein.','<b>Unlock for students</b> dabayein.'],'Jo lesson class ke paas pehle se hai woh khud chhoot jata hai. Dobara dena ho to Give again par nishan lagayein.'),
('Assigned Work: Sab Ek Jagah','Jo lessons aur homework de chuke hain, sab yahan hain.','t-assigned',['Menu mein <b>Assigned Work</b> kholein aur class ya student chunein.','Upar ginti hai: kitne lessons diye, kitne parhaye, kitne baqi.','<b>Next Lessons</b> batata hai ke ab agla lesson kaunsa hai.','<b>Give New Lessons</b> se sirf naye lessons khulte hain.'],'Har class se pehle yeh page ek dafa dekh lein.'),
('Lesson Hatana Ho To','Assigned Work mein Lessons Given dekhein.','t-given',['<b>Mark Taught</b>: parha liya ho to yeh dabayein. Ghalti ho to <b>Not Taught</b>.','<b>Give Homework</b>: isi lesson ka homework dein.','<b>Remove</b>: lesson aur us ki games wapas le lein. Student ko nazar nahi aaye ga.','<b>Finished By</b> batata hai ke kitne students ne mukammal kiya.'],'Remove karne se bachay ke number aur Taught ka nishan khatam nahi hotay. Lesson dobara bhi de saktay hain.'),
('Homework Dein: Kuch Likhna Nahi','Lesson ke upar Give Homework dabayein.','t-hw',['Har lesson ka homework <b>pehle se likha hua</b> hai. <b>Class</b> chunein.','Jo homework dena hai us par <b>nishan</b> lagayein. Do par nishan pehle se hota hai.','<b>Due</b> mein aakhri din chunein. Pehle se agli class likhi hoti hai.','<b>Give Homework</b> dabayein.'],'Alfaz badalne hon to Change dabayein. Play The Games wala homework LMS khud check karta hai.'),
('Apna Homework Repeat Ho To','Write your own homework mein LMS khud rok deta hai.','t-repeat',['Wohi homework dobara dein to yeh <b>laal message</b> aata hai aur homework nahi jata.','Aap ka likha hua form waise hi rehta hai.','Title ya lesson badal kar naya homework dein.','Jaan boojh kar dobara dena ho to neeche <b>Give again</b> par nishan lagayein.'],'LMS do cheezein dekhta hai: wohi lesson, ya wohi title. Dono badal dein to rok nahi aaye gi.'),
('Homework Hatana Ho To','Assigned Work mein Homework Given dekhein.','t-hwgiven',['Yahan har homework ki tareekh aur kitnon ne bheja, sab likha hai.','Hatane ke liye <b>Remove</b> dabayein.','Tabdeeli karni ho to purana <b>Remove</b> karein aur naya dein.'],'Remove karne se students ke bheje hue jawab bhi hat jate hain. Sab Trash mein jata hai aur admin wapas la sakta hai.'),
('Homework Check Karein','Review &amp; Feedback kholein.','t-review',['<b>Waiting for review</b> mein woh homework hai jo check karna baqi hai.','Jawab parhein, ya video aur awaz sunein.','<b>Written remarks</b> mein acha comment likhein aur <b>Grade / stars</b> dein.','<b>Send feedback</b> dabayein.'],'Pehle ek achi baat likhein, phir ek cheez jo behtar karni hai.'),
('Monthly Report Bharein','My Students mein student ka naam kholein.','t-mr',['Skills, lafz, haaziri aur games ke number <b>khud aa jate hain</b>.','Aap sirf <b>Class Habits</b> mein 5 mein se number dein.','<b>Strengths</b>: bacha kis mein acha hai.','<b>Practise At Home</b>: ghar par kya kare.'],'Pre A1 ke ilawa baqi levels mein Creative Writing ke number bhi dene hotay hain.'),
('Report Parents Ko Dikhayein','Share kiye baghair parents ko nazar nahi aati.','t-mr2',['<b>Next Month We Will</b> aur <b>Message</b> likhein.','<b>Share this report</b> par nishan zaroor lagayein.','Email bhejni ho to <b>Email the parents</b> par bhi nishan lagayein.','<b>Save Report</b> dabayein.'],'Yeh har mahine ke aakhri hafte mein har student ke liye karein.'),
]
TQ=[('Lesson dete waqt likha aata hai "skipped".','Matlab class ke paas yeh lesson pehle se hai. Naya lesson chunein, ya Give again par nishan lagayein.'),
('Naya student aaya hai, usay purane lessons nazar nahi aate.','Naye student ko sirf aaj ke baad wale lessons milte hain. Purana lesson dena ho to us student ko chun kar lesson dein.'),
('Ek hi student se lesson hatana hai, poori class se nahi.','Class ko diya hua lesson poori class se hatta hai. Ek student ko alag se diya ho to sirf us se hatta hai.'),
('Student kehta hai lesson nazar nahi aa raha.','Assigned Work mein dekhein. "Opens" likha ho to woh us tareekh ko khule ga.'),
('Bachay ko class se Remove kar diya, ab wapas bulana hai.','Bacha <b style="display:inline;font-size:inherit">Ask to Join Again</b> dabaye to aap Let In dabayein. Ya khud More mein Removed Students se wapas bula lein.'),
('Class mein camera ya mic nahi chal raha.','Chrome istemal karein, Allow dabayein aur Zoom ya Meet band karein. Phir page dobara kholein.'),
('Yeh guide dobara chahiye','Portal mein login kar ke menu mein <b style="display:inline;font-size:inherit">Guide</b> kholein. Wahan hamesha sab se nayi guide hoti hai.')]
TX='<span class=no>Yaad Rakhein</span><h1>Teacher Ka Roz Ka Kaam</h1><p class=sub>Yeh page print kar ke apne paas rakh lein.</p><table>'+''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a,b in [('Class se pehle','Assigned Work mein agla lesson dekhein aur Give New Lessons se dein'),('Class shuru','Record this class par nishan lagayein'),('Class ke foran baad','Haaziri, aaj ka sabaq aur Lesson you taught save karein'),('Homework','Lesson par Give Homework dabayein, nishan lagayein aur de dein'),('Roz','Review &amp; Feedback mein homework check karein'),('Mahine ke aakhir mein','Monthly Report bharein aur Share karein')])+'</table>'
build('teacher-guide','Teacher Portal Guide','Class, lessons, homework aur report ka aasan tareeqa',TS,TQ,TX)

# ---------- The same guides inside the portal (Guide tab): data and small pictures for the plugin ----------
import json
from PIL import Image
OUT=os.path.join(D,'../../plugins/easy-peasy-lms/assets/guide'); os.makedirs(OUT,exist_ok=True)
SINCE={'s-wait':'1.19.0','t-class':'1.19.0','t-more':'1.19.0','t-room':'1.19.0','t-recedit':'1.19.0','r-fee':'1.13.0','t-new':'1.12.0','t-assigned':'1.12.0','t-given':'1.12.0','t-repeat':'1.12.0','t-hwgiven':'1.12.0'}  # shows a "New" tag while that version is current
G={}; used=set()
for role,title,sub,steps,qa in [('join','Portal Join Guide','Registration se pehli class tak',J,QA),('student','Student Guide','Portal istemal karne ka aasan tareeqa',S,QA1),('parent','Parent Guide','Apne bachay ki parhai dekhnay ka aasan tareeqa',P,QA1),('teacher','Teacher Guide','Class, lessons, homework aur report ka aasan tareeqa',TS,TQ)]:
    L2=[]
    for h,sb,img,li,tip in steps:
        assert img not in [x['id'] for x in L2],(role,img); used.add(img)
        L2.append({'id':img,'title':h,'sub':sb,'steps':li,'tip':tip,'since':SINCE.get(img,'')})
    G[role]={'title':title,'sub':sub,'items':L2,'qa':[{'q':q,'a':a.replace(' style="display:inline;font-size:inherit"','')} for q,a in qa]}
L3=[]
for sec,l in SEC:
    for x in l:
        if x=='TABLE': continue
        h,sb,img,w,st,pa=x[:6]; used.add(img)
        L3.append({'id':img,'label':sec,'title':h,'sub':sb,'steps':['<b>Yeh Kya Hai:</b> '+w,'<b>Student Ko Faida:</b> '+st,'<b>Parents Ko Faida:</b> '+pa],'tip':x[6] if len(x)>6 else '','since':''})
G['benefits']={'title':'Learning Portal Ke Faiday','sub':'Students aur parents ko kya kya milta hai','items':L3,'qa':[]}
for f in os.listdir(OUT):
    if f.endswith('.webp') and f[:-5] not in used: os.remove(os.path.join(OUT,f))
size={}
for i in used:
    im=Image.open(f'{D}/img/{i}.png').convert('RGB'); im.thumbnail((560,1600)); im.save(f'{OUT}/{i}.webp',quality=78,method=6); size[i]=im.size
for g in G.values():
    for x in g['items']: x['w'],x['h']=size[x['id']]
json.dump(G,open(f'{OUT}/guides.json','w'),ensure_ascii=False,indent=1)
