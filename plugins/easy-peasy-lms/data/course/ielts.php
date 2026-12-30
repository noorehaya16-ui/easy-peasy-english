<?php if ( ! defined( 'ABSPATH' ) ) exit; // IELTS course page. Written by hand (not made by build.py). ?>
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
%%META%%
<style>
@font-face{font-family:Figtree;font-weight:300 900;font-display:swap;src:url(%%A%%ielts/figtree.woff2) format("woff2")}
:root{--ink:#2b0f31;--plum:#682872;--deep:#431549;--rose:#bc3265;--pink:#fdeef4;--line:#ecd3e0;--gold:#f4c04e;--soft:#6b5470}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:84px}
body{margin:0;background:#fff;color:var(--ink);font:400 17px/1.6 Figtree,system-ui,"Segoe UI",sans-serif;overflow-x:clip}
h1,h2,h3,p,ul,ol,dl,dd{margin:0}h1,h2,h3{line-height:1.12;letter-spacing:-.02em;font-weight:800;text-wrap:balance}
h1{font-size:clamp(38px,6vw,66px);letter-spacing:-.035em}h2{font-size:clamp(28px,3.8vw,42px)}h3{font-size:20px;letter-spacing:-.01em}
a{color:var(--plum)}img{max-width:100%}
.in{width:min(1120px,100% - 40px);margin:auto}
section{padding:clamp(60px,8vw,104px) 0}.lead{color:var(--soft);max-width:62ch;margin-top:14px;font-size:18px}
:focus-visible{outline:3px solid var(--gold);outline-offset:3px;border-radius:6px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:10px 24px;border-radius:12px;border:2px solid transparent;font:700 16px/1.2 Figtree,system-ui,sans-serif;text-decoration:none;cursor:pointer;transition:transform .15s,background-color .15s}
.btn:active{transform:scale(.98)}
.b1{background:var(--gold);color:var(--ink)}.b1:hover{background:#ffd272}.b2{border-color:rgba(255,255,255,.55);color:#fff}.b2:hover{background:rgba(255,255,255,.12)}
.b3{background:var(--plum);color:#fff}.b3:hover{background:var(--deep)}
.row{display:flex;flex-wrap:wrap;gap:12px}
/* top */
.top{position:sticky;top:0;z-index:9;background:#fff;border-bottom:1px solid var(--line)}
.top .in{display:flex;align-items:center;gap:26px;min-height:70px}.top img{height:38px;width:auto;display:block}
.top nav{display:flex;gap:22px;margin-left:auto}.top nav a{color:var(--ink);text-decoration:none;font-weight:600;font-size:15px;padding:10px 0}.top nav a:hover{color:var(--rose)}
.top .btn{min-height:44px;padding:8px 18px;font-size:15px}
/* hero */
.hero{background:var(--deep);color:#fff;padding:clamp(56px,8vw,100px) 0 0}
.hero .lead{color:#ecd9ef;font-size:clamp(18px,2vw,21px)}.hero .row{margin-top:30px}
.facts{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin-top:clamp(40px,6vw,64px);border-top:1px solid rgba(255,255,255,.2)}
.facts div{padding:20px 20px 22px 0}.facts dt{font-size:14px;color:#dcbfe1}.facts dd{font-weight:700;font-size:19px}
/* test day */
.hg{display:grid;grid-template-columns:1.15fr .85fr;gap:40px clamp(32px,6vw,80px);align-items:center}
.day{background:var(--pink);color:var(--ink);padding:clamp(20px,2.4vw,28px);border-radius:20px}
.day h2{font-size:24px}.bar{display:grid;gap:5px;margin-top:16px}
.bar>div{border-radius:10px;padding:0 16px;color:#fff;display:flex;justify-content:space-between;align-items:center;gap:14px}
.bar b{font-size:17px}.bar span{font-size:15px;line-height:1.35;text-align:right}
.s1{background:#1d5f8a;height:58px}.s2{background:var(--plum);height:116px}.s3{background:var(--rose);height:116px}.s4{background:#8a4a00;height:32px}
.note{font-size:15px;color:var(--soft);margin-top:14px;max-width:75ch}
/* test type */
.two{display:grid;grid-template-columns:1fr 1fr;margin-top:36px;border:1px solid var(--line);border-radius:18px;overflow:hidden}
.two>div{padding:clamp(24px,3vw,38px)}.two>div+div{background:var(--pink)}.two h3{font-size:25px}.two p{margin-top:10px}
.two dl{margin-top:20px}.two dt{font-weight:700;margin-top:14px}.two dd{color:var(--soft)}
/* skills */
.sk{margin-top:36px;border-top:2px solid var(--ink)}
.sk article{display:grid;grid-template-columns:210px 1fr 1fr;gap:12px 40px;padding:28px 0;border-bottom:1px solid var(--line)}
.sk h3{font-size:25px}.sk h3 small{display:block;font:500 15px/1.5 Figtree,sans-serif;letter-spacing:0;color:var(--soft);margin-top:6px}
.sk h4{margin:0 0 6px;font-size:15px;color:var(--rose)}
/* weeks */
.wk{background:var(--pink)}.wk details{background:#fff;border:1px solid var(--line);border-radius:14px;margin-top:12px}
.wk .list{margin-top:32px}.wk summary{display:grid;grid-template-columns:92px 1fr 24px;gap:14px;align-items:center;padding:20px 24px;cursor:pointer;list-style:none}
summary::-webkit-details-marker{display:none}.wk summary span{font-weight:700;color:var(--rose)}
summary:after{content:"";width:10px;height:10px;border:solid var(--plum);border-width:0 2.5px 2.5px 0;transform:rotate(45deg);transition:transform .2s;justify-self:center}details[open]>summary:after{transform:rotate(225deg)}
.wk .bd{padding:0 24px 24px 130px;display:grid;gap:14px}.wk .bd ul{padding-left:20px;display:grid;gap:6px}.wk .bd p{border-top:1px solid var(--line);padding-top:14px}
/* try */
.try{display:grid;grid-template-columns:1fr 1fr;gap:36px;margin-top:34px;align-items:start}
.pas{background:var(--pink);border-radius:18px;padding:clamp(22px,3vw,34px);font-size:18px}.pas h3{margin-bottom:12px}
.q{border:0;padding:0 0 22px;margin:0 0 22px;border-bottom:1px solid var(--line)}.q:last-child{border:0;margin:0;padding:0}.q legend{font-weight:700;padding:0;margin-bottom:12px}
.op{display:flex;flex-wrap:wrap;gap:8px}.op button{min-height:46px;padding:8px 18px;border-radius:10px;border:2px solid var(--line);background:#fff;color:var(--ink);font:600 16px Figtree,sans-serif;cursor:pointer}
.op button:hover{border-color:var(--plum);background:#fff;color:var(--ink)}.op button.ok{background:#17663a;border-color:#17663a;color:#fff}.op button.no{background:#fff;border-color:#a3213f;color:#a3213f;text-decoration:line-through}
.why{margin-top:12px}.why:empty{display:none}
/* band */
.band{background:var(--deep);color:#fff}.band .lead{color:#ecd9ef}
.cal{display:grid;grid-template-columns:1.25fr 1fr;gap:clamp(28px,5vw,70px);margin-top:36px;align-items:center}
.cal .f{display:grid;grid-template-columns:1fr 1fr;gap:18px}.cal label{font-weight:700;display:grid;gap:8px}
.cal select{width:100%;min-height:52px;border-radius:12px;border:2px solid rgba(255,255,255,.35);background:#fff;color:var(--ink);font:700 18px Figtree,sans-serif;padding:8px 14px}
.out{border-left:4px solid var(--gold);padding-left:28px}.out strong{display:block;font-size:clamp(72px,10vw,112px);line-height:1;letter-spacing:-.05em;color:var(--gold);font-variant-numeric:tabular-nums}
.band .note{color:#dcbfe1}
/* how */
.how{display:grid;grid-template-columns:1fr 1.5fr;gap:30px clamp(30px,6vw,90px)}.how dl{display:grid;gap:26px}.how dt{font-weight:800;font-size:20px}.how dd{color:var(--soft);margin-top:4px}
.faq{background:var(--pink)}.faq details{border-top:1px solid #dfbccd}.faq details:last-child{border-bottom:1px solid #dfbccd}.faq .list{margin-top:30px}
.faq summary{display:grid;grid-template-columns:1fr 24px;gap:16px;align-items:center;padding:20px 0;font-weight:700;font-size:19px;cursor:pointer;list-style:none}.faq details p{padding:0 40px 22px 0;max-width:75ch}
.end{background:var(--plum);color:#fff;padding:clamp(60px,8vw,96px) 0 34px}.end p{margin:14px 0 26px;max-width:58ch;font-size:18px}.end small{display:block;margin-top:56px;padding-top:22px;border-top:1px solid rgba(255,255,255,.25);font-size:14px;color:#ecd9ef}
.end small a{color:#fff}
@media(max-width:860px){.top nav{display:none}.top .btn{margin-left:auto}.facts{grid-template-columns:1fr 1fr}.sk article{grid-template-columns:1fr}.hg,.two,.try,.cal,.how{grid-template-columns:1fr}

.wk summary{grid-template-columns:70px 1fr 20px;padding:18px}.wk .bd{padding:0 18px 20px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important}}
</style></head><body>
<div class="top"><div class="in"><a href="%%HOME%%"><img src="%%A%%logo.webp" width="124" height="38" alt="Easy Peasy English"></a>
<nav aria-label="On This Page"><a href="#skills">The Four Skills</a><a href="#weeks">6-Week Plan</a><a href="#try">Try A Question</a><a href="#band">Band Calculator</a><a href="#faq">Questions</a></nav>
<a class="btn b3" href="%%WA%%">Book A Trial Class</a></div></div>
<header class="hero"><div class="in"><div class="hg"><div><h1>One-On-One IELTS Preparation Course</h1>
<p class="lead">A 6-week live online course for the Academic and General Training tests. Every class focuses on your English, your mistakes and your test date.</p>
<div class="row"><a class="btn b1" href="%%WA%%">Book A Trial Class</a><a class="btn b2" href="#weeks">See The 6-Week Plan</a></div></div>
<div class="day"><h2>The IELTS Test At A Glance</h2>
<div class="bar"><div class="s1"><b>Listening</b><span>About 30 min<br>40 questions</span></div><div class="s2"><b>Reading</b><span>60 minutes<br>40 questions</span></div><div class="s3"><b>Writing</b><span>60 minutes<br>2 tasks</span></div><div class="s4"><b>Speaking</b><span>11 to 14 min</span></div></div>
<p class="note">Speaking is a face-to-face interview with an examiner. It may take place on the same day as the other parts or on a different day.</p></div></div>
<dl class="facts"><div><dt>Length</dt><dd>6 Weeks</dd></div><div><dt>Class Type</dt><dd>One-On-One Only</dd></div><div><dt>Where</dt><dd>Live Online</dd></div><div><dt>Test Types</dt><dd>Academic Or General Training</dd></div></dl></div></header>
<main>
<section><div class="in"><h2>Academic Or General Training?</h2><p class="lead">Listening and Speaking are the same in both. Reading and Writing are different. Your university, employer or visa office tells you which one you need, so check with them before you book.</p>
<div class="two"><div><h3>Academic</h3><p>Usually for university study and professional registration.</p><dl><dt>Reading</dt><dd>Longer texts from books, journals, magazines and newspapers.</dd><dt>Writing Task 1</dt><dd>Describe a graph, table, chart or diagram in your own words.</dd></dl></div>
<div><h3>General Training</h3><p>Usually for work, training or moving to an English-speaking country.</p><dl><dt>Reading</dt><dd>Everyday texts such as notices, advertisements and workplace information.</dd><dt>Writing Task 1</dt><dd>Write a letter that asks for information or explains a situation.</dd></dl></div></div></div></section>
<section id="skills" style="padding-top:0"><div class="in"><h2>What Each Part Tests And What You Practise</h2>
<div class="sk">
<article><h3>Listening<small>4 parts, 40 questions</small></h3><div><h4>What The Test Involves</h4><p>You listen to conversations and talks by speakers with different accents and answer the questions as you listen.</p></div><div><h4>What You Practise</h4><p>Reading the questions in advance, writing down numbers and spellings correctly, and noticing when a speaker changes their mind.</p></div></article>
<article><h3>Reading<small>40 questions, 60 minutes</small></h3><div><h4>What The Test Involves</h4><p>You find facts, main ideas and the writer’s opinions in different texts, all within 60 minutes.</p></div><div><h4>What You Practise</h4><p>Skimming, scanning, matching headings, and telling the difference between False and Not Given.</p></div></article>
<article><h3>Writing<small>2 tasks, 60 minutes</small></h3><div><h4>What The Test Involves</h4><p>You write at least 150 words for Task 1 and at least 250 words for the Task 2 essay. Task 2 is worth twice as much as Task 1.</p></div><div><h4>What You Practise</h4><p>Planning before you write, organising clear paragraphs, keeping one clear opinion throughout the essay, and correcting your own mistakes.</p></div></article>
<article><h3>Speaking<small>3 parts, 11 to 14 minutes</small></h3><div><h4>What The Test Involves</h4><p>You answer short questions about yourself, give a talk of up to two minutes after one minute of preparation, and then take part in a discussion.</p></div><div><h4>What You Practise</h4><p>Giving full answers without memorising them, speaking for two minutes without long pauses, and pronouncing words clearly.</p></div></article>
</div></div></section>
<section class="wk" id="weeks"><div class="in"><h2>Your 6-Week Plan</h2><p class="lead">This is the usual order. Your teacher will adjust it to suit your level, your test type and your test date.</p><div class="list">
<details open><summary><span>Week 1</span><h3>Know The Test And Your Starting Point</h3></summary><div class="bd"><ul><li>Sample tasks in all four skills to find your strengths and weaknesses</li><li>How the Academic or General Training test is marked</li><li>A study plan for your practice at home</li></ul><p><b>By the end,</b> you will know which skill needs the most time.</p></div></details>
<details><summary><span>Week 2</span><h3>Listening And Speaking Part 1</h3></summary><div class="bd"><ul><li>Reading the questions in advance, and understanding signal words, numbers, dates and spellings</li><li>Noticing when a speaker corrects or changes an answer</li><li>Supporting your answers to simple questions with a reason and an example</li></ul><p><b>By the end,</b> you will be able to follow a talk and write answers at the same time.</p></div></details>
<details><summary><span>Week 3</span><h3>Reading And The Two-Minute Talk</h3></summary><div class="bd"><ul><li>Skimming, scanning and deciding how much time to spend on each text</li><li>True, False or Not Given questions, matching headings and sentence completion</li><li>Using the one-minute preparation time in Speaking Part 2</li></ul><p><b>By the end,</b> you will have your own time plan for the Reading test.</p></div></details>
<details><summary><span>Week 4</span><h3>Writing Task 1</h3></summary><div class="bd"><ul><li>Academic: choosing the main trend and comparing figures</li><li>General Training: formal, semi-formal and friendly letters</li><li>Sentence variety, linking words and correct tenses</li></ul><p><b>By the end,</b> you will be able to plan and write Task 1 in about 20 minutes.</p></div></details>
<details><summary><span>Week 5</span><h3>Writing Task 2 And Speaking Part 3</h3></summary><div class="bd"><ul><li>Understanding the question before you start writing</li><li>Writing an introduction, body paragraphs with examples, and a conclusion</li><li>Discussing ideas: comparing, agreeing, disagreeing and making predictions about the future</li></ul><p><b>By the end,</b> you will be able to plan and write an essay in about 40 minutes.</p></div></details>
<details><summary><span>Week 6</span><h3>Full Timed Practice</h3></summary><div class="bd"><ul><li>Full practice tests under timed conditions</li><li>Reviewing the mistakes you still make</li><li>A clear plan for test day, including your documents and timing</li></ul><p><b>By the end,</b> you will be familiar with every part of the test.</p></div></details>
</div></div></section>
<section id="try"><div class="in"><h2>Try A Reading Question</h2><p class="lead">Many students confuse False with Not Given. Read the text and choose an answer. False means that the text says the opposite. Not Given means that the text does not give this information.</p>
<div class="try"><div class="pas"><h3>The Late Library</h3><p>When a library in a small town started staying open until ten at night, the staff expected students to use it during the new hours. In fact, most of the late visitors were shop workers who came after closing time. Many of them borrowed cookery books, and some asked for a quiet place to do online courses.</p><p class="note">Written by us for practice. It is not from a real test.</p></div>
<div id="qs">
<fieldset class="q" data-a="True" data-w="True. The text says that the staff expected students to use the library during the new hours."><legend>1. The staff thought that students would use the library in the evening.</legend><div class="op"><button type="button">True</button><button type="button">False</button><button type="button">Not Given</button></div><p class="why" aria-live="polite"></p></fieldset>
<fieldset class="q" data-a="False" data-w="False. The text says the opposite: most late visitors were shop workers."><legend>2. Most of the late visitors were students.</legend><div class="op"><button type="button">True</button><button type="button">False</button><button type="button">Not Given</button></div><p class="why" aria-live="polite"></p></fieldset>
<fieldset class="q" data-a="Not Given" data-w="Not Given. It may be true, but the text does not mention new staff."><legend>3. The library hired more staff for the late hours.</legend><div class="op"><button type="button">True</button><button type="button">False</button><button type="button">Not Given</button></div><p class="why" aria-live="polite"></p></fieldset>
</div></div></div></section>
<section class="band" id="band"><div class="in"><h2>IELTS Band Score Calculator</h2><p class="lead">Your overall band is the average of the four skills, rounded to the nearest half band. An average ending in .25 is rounded up to the next half band, and an average ending in .75 is rounded up to the next whole band.</p>
<div class="cal"><div class="f" id="cf"><label>Listening<select data-d="6.5"></select></label><label>Reading<select data-d="6.5"></select></label><label>Writing<select data-d="6"></select></label><label>Speaking<select data-d="6"></select></label></div>
<div class="out" aria-live="polite"><span>Overall Band</span><strong id="ob">6.5</strong><span id="av">Average 6.25</span></div></div>
<p class="note">This calculator only works out your average. It does not predict your result. Your official score is the one on your IELTS Test Report Form.</p></div></section>
<section><div class="in how"><h2>How The Classes Work</h2><dl>
<div><dt>One-On-One From Start To Finish</dt><dd>There are no IELTS groups. You have the whole class time to speak, write and ask questions.</dd></div>
<div><dt>Live Online, From Anywhere</dt><dd>You need a phone or computer and a stable internet connection. Learners can join from Pakistan or abroad.</dd></div>
<div><dt>A Plan Around Your Test Date</dt><dd>The course lasts 6 weeks. Tell us your test type and test date, and we will make a plan for you.</dd></div>
<div><dt>A School That Specialises In English</dt><dd>Easy Peasy English was founded in 2020 by Noor e Haya, who holds TESOL and TEFL certifications.</dd></div></dl></div></section>
<section class="faq" id="faq"><div class="in"><h2>Frequently Asked Questions</h2><div class="list">
<details><summary>Can You Guarantee A Band Score?</summary><p>No, and no honest school can. Your result depends on your current level, how much you practise and how you perform on test day. We help you prepare well for each part of the test.</p></details>
<details><summary>What Level Do I Need To Join?</summary><p>The course is most suitable for you if you can already hold a simple conversation in English. If your English is at beginner level, start with our <a href="%%SITE%%basic-english-course/">Basic English Course</a>. If you understand English but hesitate to speak, look at our <a href="%%SITE%%spoken-english-course/">Spoken English Course</a>. Not sure? Ask us on WhatsApp.</p></details>
<details><summary>Do You Conduct The IELTS Test?</summary><p>No. We only prepare you for it. You book and take the test at an official IELTS test centre. In Pakistan, the test is offered by the British Council and IDP.</p></details>
<details><summary>Is The Test On Paper Or On Computer?</summary><p>IELTS is now mainly taken on a computer. Some centres also allow you to write your Writing test answers by hand. This varies from city to city, so check with your test centre before you book.</p></details>
<details><summary>How Many Times Can I Take IELTS?</summary><p>You can take the test again whenever you feel ready. In some places, you can also retake just one skill. First, ask your university or visa office whether they accept this.</p></details>
<details><summary>How Do I Start?</summary><p>Send us a WhatsApp message to book a trial class, or fill in the <a href="%%ENROLL%%">online form</a> and choose IELTS Preparation.</p></details>
</div></div></section>
</main>
<footer class="end"><div class="in"><h2>Ready To Start Your IELTS Preparation?</h2><p>Tell us your test type and your test date. Message us on WhatsApp at <span style="white-space:nowrap">+92 316 2138218</span> or enroll online.</p><div class="row"><a class="btn b1" href="%%WA%%">Book A Trial Class</a><a class="btn b2" href="%%ENROLL%%">Enroll Now</a></div>
<small>IELTS is a registered trademark of its respective owners. Easy Peasy English is an independent school and is not affiliated with or endorsed by the IELTS partners. Test details can change: check <a href="https://ielts.org/" rel="noopener">ielts.org</a> before you book. More courses: <a href="%%SITE%%courses/">All Courses</a>, <a href="%%SITE%%business-english-course/">Business English</a>, <a href="%%SITE%%one-on-one-session/">One-On-One Classes</a>.</small></div></footer>
<script data-no-optimize="1" data-no-defer="1" data-cfasync="false">{
document.querySelectorAll('.q').forEach(q=>q.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||q.querySelector('.ok'))return;const w=q.querySelector('.why');
if(b.textContent===q.dataset.a){b.classList.add('ok');w.textContent=q.dataset.w}else{b.classList.add('no');w.textContent='That is not correct. Look at the text again and choose another answer.'}}));
const s=[...document.querySelectorAll('#cf select')];s.forEach(x=>{for(let i=18;i>=0;i--)x.add(new Option((i/2).toFixed(1),i/2,false,i/2==x.dataset.d))});
const go=()=>{const a=s.reduce((t,x)=>t+ +x.value,0)/4;document.getElementById('ob').textContent=(Math.round(a*2)/2).toFixed(1);document.getElementById('av').textContent='Average '+(+a.toFixed(3))};
document.getElementById('cf').addEventListener('change',go);go();
}</script></body></html>
