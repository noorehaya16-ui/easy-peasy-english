// Peasy's script for the course pages, in Roman Urdu. Change the words here, then run build.py.
// [id, what to point at (CSS selector), words, element to press first]
const PEASY=(()=>{
const lv={
pre:{hero:'Assalam o Alaikum! Main Peasy hoon. Chaliye, main aap ko Pre A1 course dikhati hoon. Ye 3 se 5 saal ke bachon ke liye hai.',
 facts:'Ye course 12 hafton ka hai. Har class live hoti hai, teacher ke saath. Level Pre A1 hai, jo Cambridge Starters se milta julta hai.',
 w:['Pehle do hafte: Hello, Bye, Please aur Thank You. Bacha a, e, i, o, u aur b, c, d, f, g ki awazein seekhta hai, aur tameez se jawab dena bhi.',
  'Hafta 3 aur 4: Hat, Jar, Kite aur Lion jaise lafz. H se S tak ki awazein, letters trace karna, aur "Can I have that pencil?" poochna.',
  'Hafta 5 aur 6: Fish aur Goat, Big aur Small. Alphabet mukammal hota hai, aur sh, ch, th jaisi mili hui awazein shuru hoti hain.',
  'Hafta 7 aur 8: Jump, Run, Clap! Bacha awazein jor kar lafz banana shuru karta hai, jaise st, bl aur gr.',
  'Hafta 9 aur 10: khane ki cheezein, aur Happy, Sad, Tired. Bacha chhote jumle bolne lagta hai, jaise "Are you hungry? Yes, I am."',
  'Hafta 11 aur 12: school ki cheezein aur saari awazon ki dohrai. Aakhir mein bacha 30 second ka Show And Tell karta hai!'],
 game:'Ye chhoti si game bachay se khilwayen. Listen dabayen, phir sahi tasveer par tap karein.',
 can:['Listening: bacha aasaan lafz aur songs samajhta hai, aur do teen step wali hidayat follow karta hai.','Speaking: bacha salam karta hai, apna naam batata hai, aur tameez se cheez maangta hai.','Reading: bacha letters pehchanta hai aur un ki awazein nikalta hai.','Writing: bacha letters aur shapes trace karta hai, taake likhne ke liye tayyar ho jaye.'],
 upd:'Parents ko har hafte bachay ki 1 minute ki progress video milti hai.',s4:'Learning Through Play: class mein games, activities aur asal practice hoti hai.'},
a1:{hero:'Assalam o Alaikum! Main Peasy hoon. Chaliye, main aap ko A1 course dikhati hoon. Ye 6 se 9 saal ke bachon ke liye hai.',
 facts:'Ye course 2 mahine ka hai. Hafte mein 4 din, Monday se Thursday, 60 minute ki live class. Level A1 hai, jo Cambridge Movers se milta julta hai.',
 w:['Pehle do hafte: ghar, family aur numbers. Bacha kehta hai "This is my brother", aur capital letter aur full stop lagana seekhta hai.',
  'Hafta 3 aur 4: nouns, verbs aur adjectives, games ke saath. Body parts, kapray aur opposites bhi. Hafta 4 ke aakhir mein mid-term assessment hoti hai.',
  'Hafta 5 aur 6: mera din, hafte ke din aur waqt. Bacha What, Where aur Who se sawal poochta hai, aur apna journal likhna shuru karta hai.',
  'Hafta 7 aur 8: jaghon ke naam aur mausam. Bacha apni poori kahani likhta hai aur sab ke saamne sunata hai. Phir final assessment.'],
 game:'Listen dabayen, phir lafzon ko sahi order mein tap karein, aur jumla banayen. Capital letter se shuru, full stop par khatam.',
 can:['Listening: bacha ghar, family aur rozana ki aasaan baatein samajhta hai.','Speaking: bacha apni family ka taaruf karwata hai, aur aasaan sawal poochta aur jawab deta hai.','Reading: bacha chhote jumle aur aasaan kahaniyan parhta hai, tasveeron ki madad se.','Writing: bacha chhote jumle aur ek aasaan kahani likhta hai.'],
 upd:'Parents ko har hafte bachay ki feedback milti hai.',s4:'Learning Through Play: class mein games, activities aur asal practice hoti hai.'},
a2:{hero:'Assalam o Alaikum! Main Peasy hoon. Chaliye, main aap ko A2 course dikhati hoon. Ye 10 se 13 saal ke bachon ke liye hai.',
 facts:'Ye course 8 hafton ka hai. Har class live hoti hai, teacher ke saath. Level A2 hai, jo Cambridge Flyers se milta julta hai.',
 w:['Pehle do hafte: lambe jumle, naye lafz aur saaf pronunciation. Bacha "because" ke saath apni raye deta hai, aur 5 se 7 jumlon ka paragraph likhta hai.',
  'Hafta 3 aur 4: present, past aur future. Bacha teeno tenses mein bolta hai, aur My Weekend Diary likhta hai.',
  'Hafta 5 aur 6: idioms, chhoti debates aur role-play. Bacha 30 second tak bina ruke bolta hai.',
  'Hafta 7 aur 8: camera par 1 minute ki speech, essay, aur class newsletter. Yahan bacha apna hunar dikhata hai!'],
 game:'Ye tense challenge try karein. Waqt batane wala lafz dekhein, aur sahi verb chunein.',
 can:['Listening: bacha baaton aur kahaniyon ke main points samajhta hai, aur notes leta hai.','Speaking: bacha past, present aur future mein baat karta hai, aur apni raye ki wajah batata hai.','Reading: bacha chhote articles samajhta hai, aur main idea nikalta hai.','Writing: bacha jure hue paragraphs aur ek chhota essay likhta hai.'],
 upd:'Parents ko har Sunday bachay ki progress ka WhatsApp voice note milta hai.',s4:'Urdu Support: beginners ko mushkil baat Urdu mein bhi samjhai jati hai.'}}[K];
const L=[['hero','header .hg>div',lv.hero],['facts','#facts',lv.facts]];
lv.w.forEach((t,i)=>L.push(['w'+i,'#wp'+i,t,'#w'+i]));
L.push(['game','#try .game',lv.game]);
lv.can.forEach((t,i)=>L.push(['can'+i,`#can>div:nth-child(${i+1})`,t]));
L.push(['portal','#portal .sw','Ye hai hamara Learning Portal. Lessons, homework aur progress, sab ek hi jagah. Parents aur student, dono ka apna login hota hai.','#t0']);
['Own Parent Login: aap ka apna login, jahan sirf aap ke apne bachay nazar aate hain.','Progress At A Glance: kitne lessons ho gaye, kitna homework bheja, aur kitna baqi hai.','Skills Report: har skill ke marks, taake pata chale bacha kahan acha hai aur kahan mehnat chahiye.','Monthly Report: har mahine ki report, jis mein skills, naye lafz, class ki aadatein aur attendance sab hai. Isay print bhi kar sakte hain.','Attendance: bacha kis class mein aaya, kab late hua, aur kaun si class miss hui.','Teacher Feedback: har homework par teacher ka comment.','Class Recordings: jo class record hui ho, wo portal mein kuch din tak dobara dekh sakte hain.','Class Day Notice: aaj class hai ya nahi, aur class live kab hai, sab portal par nazar aata hai.'].forEach((t,i)=>L.push(['par'+i,`#p0 .ft>div:nth-child(${i+1})`,t,'#t0']));
['Ab students ke liye! Live Class Room: bacha portal ke andar se hi class join karta hai.','Step By Step Lessons: teacher har lesson tarteeb se kholti hain.','Homework: likh kar, photo ya PDF bhej kar, ya video bana kar.','Quizzes And Games: har skill ki practice, aur score usi waqt.','My Scorecard: stars, best scores aur badges, sab ek jagah.','Phone App: portal ko phone ki home screen par app ki tarah laga lein.','Extra Practice: website par WordPower aur English Games bhi hain. Ye practice ke liye hain, class nahi.'].forEach((t,i)=>L.push(['stu'+i,`#p1 .ft>div:nth-child(${i+1})`,t,'#t1']));
L.push(['bd','#bd','Har quiz aur game par 3 stars tak milte hain. Stars barhte hain to badge bhi barhta hai: Bronze, Silver, Gold, aur phir Diamond Champion!']);
L.push(['gal','#gal','Ye course outline ke saare posters hain. Kisi bhi poster par tap karein, wo bara khul jayega.']);
['Live Online Classes: har class mein asli teacher, Pakistan mein bhi aur bahar bhi.','Small Groups: ek group mein sirf 10 students tak. One-on-one class bhi mil sakti hai.','Female Teachers: hamari teachers pyaar se, step by step samjhati hain.','Regular Updates: '+lv.upd,lv.s4,'E-Certificate: course mukammal hone par bachay ko e-certificate milta hai.'].forEach((t,i)=>L.push(['sg'+i,`#sg>div:nth-child(${i+1})`,t]));
L.push(['faq','#faq','Yahan parents ke aam sawal hain. Sawal par tap karein, jawab khul jayega.']);
L.push(['end','.end .eg>div','Bas, itna aasaan! Enroll Now dabayen, ya WhatsApp par trial class book karein. Main aap ka intezaar karungi!']);
return{lines:L,ok:'Shabash! Bilkul sahi jawab.',no:'Koi baat nahi, dobara koshish karein.',hi:'Mujhe tap karein, main sab samjhaungi!',bye:'Dobara sunna ho to mujhe tap karein.'};
})();
