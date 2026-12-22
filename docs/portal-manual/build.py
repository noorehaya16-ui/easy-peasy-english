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
.qa{background:#fff;border-radius:26px;padding:15px 26px;margin-top:14px;font-size:24px;line-height:1.35}.qa b{display:block;font-size:27px;margin-bottom:4px}"""%F
WA='+92 316 2138218'; URL='easypeasyeng.net/learning-portal'
LOGIN=[('Portal Kholein Aur Login Karein','Mobile, tablet ya laptop: teeno par chalta hai.','login',[
 f'Browser (Chrome ya Safari) mein yeh link kholein: <b style="white-space:nowrap;font-size:21px">{URL}</b>','<b>Username</b> likhein, jo school ne aap ko diya hai.','<b>Password</b> likhein. Chhote aur bare huroof ka khayal rakhein.','<b>Log In</b> dabayein. Apna hi mobile ho to <b>Remember Me</b> par tick rehne dein.'],
 'Apna username aur password kisi doosray ko na batayein.'),
('Password Bhool Gaye?','Fikar na karein, naya password WhatsApp par mil jata hai.','forgot',[
 'Login page par <b>Forgot password?</b> dabayein.','Apna <b>username</b> ya <b>WhatsApp number</b> likhein.','<b>Send request</b> dabayein.','Aakhri qadam: green button <b>Send on WhatsApp</b> dabayein aur WhatsApp mein message <b>Send</b> kar dein.'],
 '5 dafa ghalat password likhne par 15 minute intezar karna parta hai. Is liye bhool gaye hon to <b>Forgot password?</b> hi dabayein.')]
S=LOGIN+[
('Home: Sab Kuch Ek Jagah','Login ke baad sab se pehle yeh page khulta hai.','s-home',[
 'Aaj class ho to sab se upar <b>Class Today</b> nazar aati hai.','<b>Lessons done</b>: kitne lesson mukammal hue.','<b>Homework to do</b>: kitna homework baqi hai.','Upar wale menu ko <b>ungli se side par</b> khiskayein. Wahan My Lessons, Quizzes &amp; Games, Homework, Feedback aur My Scorecard hain.'],
 'Lessons ki ginti <b>1/7</b> ka matlab: teacher ne 7 lesson khole hain, 1 mukammal hua hai.'),
('Class Join Karna','Class se 5 minute pehle taiyar ho kar baith jayein.','s-class',[
 '<b>Home</b> page kholein.','Teacher class shuru kare to <b>Join the class</b> ka button aata hai. Usay dabayein. Kuch classes mein <b>Join class</b> likha hota hai, jo class se 15 minute pehle khulta hai.','Mobile poochay to camera aur mic ke liye <b>Allow</b> dabayein, phir <b>Join class</b> dabayein.','Khamosh jagah baithein aur ho sakay to headphones lagayein.'],
 'Button nazar na aaye to page ko <b>Refresh</b> karein. Phir bhi na aaye to school ko WhatsApp karein.'),
('Lesson Kholna','Teacher jo lesson khole ga, wahi yahan khulay ga.','s-lessons',[
 'Menu se <b>My Lessons</b> dabayein.','Apna lesson chunein aur us par tap karein.','<b>Vocabulary, Grammar, Speaking</b> waghera dabane se sirf us skill ke lesson nazar aate hain.','Grey rang wala lesson abhi <b>band</b> hai. Teacher jab khole ga tab khulay ga.'],
 'Lessons tarteeb se parhein. Pehle Lesson 1, phir Lesson 2.'),
('Lesson Parhna','Har lesson ke do hissay hain: Lesson aur Games.','s-lesson',[
 '<b>Lesson</b> tab mein parhai hai, <b>Games</b> tab mein us lesson ki games.','Pehle <b>Goal</b> parhein: aaj kya seekhna hai.','Neeche aate jayein aur har hissa tarteeb se karein.','<b>Practice</b> ki line batati hai ke kitne hissay check ho chukay hain.'],
 'Jahan <b>Listen</b> ka button ho, usay dabayein, sunein aur zor se dohrayein.'),
('Practice Aur Check Answers','Jawab dein aur foran dekhein ke sahi hai ya nahi.','s-practice',[
 'Sahi lafz par <b>tap</b> karein, ya khali jagah mein lafz likhein.','Sab jawab de kar <b>Check Answers</b> dabayein.','<b>Hara rang</b>: jawab sahi hai.','<b>Laal rang</b>: jawab ghalat hai. Dobara koshish karein.'],
 'Ghalti se na darein. Ghalti karna seekhnay ka hissa hai.'),
('Games Khelna','Har lesson ke baad us ki games khelein.','s-games',[
 'Lesson ke upar <b>Games</b> tab dabayein, ya menu se <b>Quizzes &amp; Games</b> kholein.','Pehle game ki <b>hidayat</b> parhein ya speaker dabayein.','Game khatam ho to <b>Next game</b> dabayein.','Ek game jitni dafa chahein khelein. Aap ka <b>sab se acha score</b> save hota hai.'],
 'Awaz na aaye to mobile ki <b>volume</b> barhayein aur silent mode band karein. Phir <b>Test sound</b> dabayein.'),
('Homework Bhejna','Likh kar, photo se ya video bana kar.','s-homework',[
 'Menu se <b>Homework</b> kholein. <b>To do</b> ka matlab homework baqi hai.','<b>Your answer</b> mein jawab likhein.','Copy par kiya ho to <b>Choose File</b> se us ki photo lagayein. Video homework mein video banayein ya chunein.','<b>Send to teacher</b> dabayein aur page band na karein jab tak bheja na jaye.'],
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
('Portal ko app ki tarah rakhna hai','Android: Chrome mein Install dabayein. iPhone: Safari mein Share, phir Add to Home Screen dabayein.')]
def build(name,title,sub,steps):
    n=len(steps)+2; o=f"<!doctype html><meta charset=utf-8><title>{title}</title><style>{CSS}</style>"
    ft=lambda i:f'<div class=ft><span>Easy Peasy English · Learn &amp; Have Fun</span><span>{i} / {n}</span></div>'
    o+=f'<section class="pg cover"><img class=l src="img/logo.png"><h1>{title}</h1><p class=sub>{sub}</p><div class=box><b>Portal Ka Link</b><br>{URL}<br><b>Madad Ke Liye WhatsApp</b><br>{WA}</div><p class=sub style="margin-top:40px">Tasveeron mein naam aur number sirf misaal ke liye hain.</p>{ft(1)}</section>'
    for i,(h,s,img,li,tip) in enumerate(steps,1):
        o+=f'<section class=pg><span class=no>Step {i}</span><h1>{h}</h1><p class=sub>{s}</p><div class=row><div class="shot a"><img src="img/{img}.png"></div><ol>{"".join("<li>"+x+"</li>" for x in li)}</ol></div><div class=tip><b>Yaad Rakhein:</b> {tip}</div>{ft(i+1)}</section>'
    o+=f'<section class=pg><span class=no>Madad</span><h1>Aam Masle Aur Un Ka Hal</h1>{"".join(f"<div class=qa><b>{q}</b>{a}</div>" for q,a in QA)}<div class=tip>Masla hal na ho to screenshot ke sath WhatsApp karein: <b>{WA}</b>. Screenshot mein password nazar na aaye.</div>{ft(n)}</section>'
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
 '<b>Child 1 name</b> mein pehle bachay ka naam likhein.','Bachay ka apna WhatsApp ho to number likhein, warna khali chhor dein.','Doosra bacha ho to <b>+ Add another child</b> dabayein.','Ghalti se khul jaye to <b>Remove</b> dabayein.'],
 'Har bachay ka alag account banta hai, is liye har bachay ka naam alag likhein.'),
('Fees Ki Maloomat Aur Register','Fees ki raseed ka screenshot apne mobile mein tayyar rakhein.','r-fee',[
 '<b>Payment mode</b> chunein aur bank ya app ka naam likhein.','<b>Account holder name</b>: jis ke account se fees gayi, us ka naam likhein.','<b>Fee paid for</b> mein mahine aur <b>Starting date</b> mein shuru hone ki tareekh chunein.','<b>Choose File</b> se fees ka screenshot lagayein, phir <b>Register</b> dabayein.'],
 'Screenshot 8 MB se chhota ho. Register sirf ek dafa dabayein aur page khulne ka intezar karein.'),
('Username Aur Password Save Karein','Registration mukammal hote hi yeh page khulta hai.','r-done',[
 'Is page ka foran <b>screenshot</b> le lein.','<b>Parent</b> ka username walidain ke liye hai.','<b>Child</b> ka username bachay ke liye hai. Har bachay ka username alag hai.','Poore ghar ka <b>password ek hi</b> hai.'],
 'Yeh maloomat email par bhi aati hai. Email nazar na aaye to Spam folder dekhein.'),
('Login Karein','Parents aur students dono isi page se login karte hain.','login',[
 f'Yeh link kholein: <b style="white-space:nowrap;font-size:21px">{URL}</b>','Walidain <b>Parent</b> wala username likhein. Student <b>Child</b> wala username likhe.','<b>Password</b> likhein aur <b>Log In</b> dabayein.','Password bhool jayein to <b>Forgot password?</b> dabayein.'],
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
QA=[('Registration link nahi khul raha','Link purana ho sakta hai. School se WhatsApp par naya link mangein.'),
('Username ya password nahi mila','Email ka Spam folder dekhein. Na mile to login page par Forgot password? dabayein.')]+QA[1:4]+QA[5:]
build('join-guide','Portal Join Guide','Parents aur students ke liye: registration se pehli class tak',J)
