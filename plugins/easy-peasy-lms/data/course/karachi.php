<?php if ( ! defined( 'ABSPATH' ) ) exit; // Page for learners in Karachi. Written by hand (not made by build.py). ?>
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
%%META%%
<style>
@font-face{font-family:Figtree;font-weight:300 900;font-display:swap;src:url(%%A%%ielts/figtree.woff2) format("woff2")}
:root{--ink:#2b0f31;--plum:#682872;--deep:#431549;--rose:#b22d5e;--pink:#fdeef4;--line:#ecd3e0;--gold:#f4c04e;--soft:#6b5470}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:84px}
body{margin:0;background:#fff;color:var(--ink);font:400 17px/1.6 Figtree,system-ui,"Segoe UI",sans-serif;overflow-x:clip}
h1,h2,h3,p,ul,ol{margin:0}h1,h2,h3{line-height:1.12;letter-spacing:-.02em;font-weight:800;text-wrap:balance}
h1{font-size:clamp(38px,5.6vw,62px);letter-spacing:-.035em}h2{font-size:clamp(28px,3.8vw,42px)}h3{font-size:21px;letter-spacing:-.01em}
a{color:var(--plum)}.in{width:min(1120px,100% - 40px);margin:auto}
section{padding:clamp(56px,7vw,92px) 0}.lead{color:var(--soft);max-width:62ch;margin-top:14px;font-size:18px}
:focus-visible{outline:3px solid var(--gold);outline-offset:3px;border-radius:6px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:10px 24px;border-radius:12px;border:2px solid transparent;font:700 16px/1.2 Figtree,system-ui,sans-serif;text-decoration:none}
.b1{background:var(--gold);color:var(--ink)}.b1:hover{background:#ffd272}.b2{border-color:rgba(255,255,255,.55);color:#fff}.b2:hover{background:rgba(255,255,255,.12)}
.b3{background:var(--plum);color:#fff}.b3:hover{background:var(--deep)}.b4{border-color:var(--plum);color:var(--plum)}.b4:hover{background:#fff}
.row{display:flex;flex-wrap:wrap;gap:12px}
.top{position:sticky;top:0;z-index:9;background:#fff;border-bottom:1px solid var(--line)}
.top .in{display:flex;align-items:center;gap:26px;min-height:70px}.top img{height:38px;width:auto;display:block}
.top nav{display:flex;gap:22px;margin-left:auto}.top nav a{color:var(--ink);text-decoration:none;font-weight:600;font-size:15px;padding:10px 0}.top nav a:hover{color:var(--rose)}
.top .btn{min-height:44px;padding:8px 18px;font-size:15px}
/* hero + course finder */
.hero{background:var(--pink);padding:clamp(44px,6vw,80px) 0}
.hg{display:grid;grid-template-columns:1.05fr .95fr;gap:36px clamp(32px,6vw,80px);align-items:center}
.hero .lead{font-size:clamp(18px,2vw,20px)}.hero .row{margin-top:28px}
.find{background:var(--deep);color:#fff;border-radius:22px;padding:clamp(22px,3vw,34px)}
.find h2{font-size:26px}.find fieldset{border:0;padding:0;margin:20px 0 0;min-width:0}.find legend{padding:0;font-weight:600;margin-bottom:10px;color:#ecd9ef}
.op{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.op button{min-height:48px;padding:8px 14px;border-radius:10px;border:2px solid rgba(255,255,255,.35);background:transparent;color:#fff;font:600 16px/1.25 Figtree,sans-serif;text-align:left;cursor:pointer}
.op button:hover{border-color:var(--gold);background:transparent;color:#fff}.op button[aria-pressed=true]{background:var(--gold);border-color:var(--gold);color:var(--ink)}
.res{margin-top:22px;padding-top:20px;border-top:1px solid rgba(255,255,255,.25);min-height:128px}.res b{display:block;font-size:24px;line-height:1.2;letter-spacing:-.02em}.res p{color:#ecd9ef;margin-top:4px}.res a{display:inline-block;margin-top:10px;color:var(--gold);font-weight:700}
/* courses */
.cs{margin-top:32px;border-top:2px solid var(--ink)}
.cs li{display:grid;grid-template-columns:1.1fr 1.5fr .75fr;gap:6px 32px;padding:20px 0;border-bottom:1px solid var(--line);align-items:baseline}.cs{list-style:none;padding:0}
.cs p{color:var(--soft)}.cs span{font-weight:600}.cs h3 a{color:var(--ink);text-decoration-color:var(--rose);text-underline-offset:4px}.cs h3 a:hover{color:var(--rose)}
/* speak */
.sp{background:var(--deep);color:#fff}.sp .in{display:grid;grid-template-columns:1fr 1.2fr;gap:30px clamp(30px,6vw,90px)}.sp .lead{color:#ecd9ef}.sp .btn{margin-top:26px}
.sp ul{list-style:none;padding:0}.sp li{padding:18px 0;border-top:1px solid rgba(255,255,255,.22)}.sp li:last-child{border-bottom:1px solid rgba(255,255,255,.22)}.sp li b{display:block;font-size:19px}.sp li span{color:#ecd9ef}
/* fit */
.two{display:grid;grid-template-columns:1fr 1fr;margin-top:34px;border:1px solid var(--line);border-radius:18px;overflow:hidden}
.two>div{padding:clamp(24px,3vw,38px)}.two>div:first-child{background:var(--pink)}.two ul{padding-left:20px;margin-top:14px;display:grid;gap:10px}
ol.st{list-style:none;counter-reset:s;padding:0;margin-top:34px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px 40px}ol.st li{counter-increment:s;border-top:2px solid var(--ink);padding-top:16px}ol.st li:before{content:counter(s);font-weight:800;font-size:34px;line-height:1;color:var(--rose);display:block;margin-bottom:10px}ol.st p{color:var(--soft);margin-top:6px}
.faq{background:var(--pink)}.faq details{border-top:1px solid #dfbccd}.faq details:last-child{border-bottom:1px solid #dfbccd}.faq .list{margin-top:30px}
summary::-webkit-details-marker{display:none}summary:after{content:"";width:10px;height:10px;border:solid var(--plum);border-width:0 2.5px 2.5px 0;transform:rotate(45deg);justify-self:center}details[open]>summary:after{transform:rotate(225deg)}
.faq summary{display:grid;grid-template-columns:1fr 24px;gap:16px;align-items:center;padding:20px 0;font-weight:700;font-size:19px;cursor:pointer;list-style:none}.faq details p{padding:0 40px 22px 0;max-width:75ch}
.end{background:var(--plum);color:#fff;padding:clamp(56px,7vw,88px) 0 34px}.end p{margin:14px 0 26px;max-width:58ch;font-size:18px}.end small{display:block;margin-top:52px;padding-top:22px;border-top:1px solid rgba(255,255,255,.25);font-size:14px;color:#ecd9ef}.end small a{color:#fff}
@media(max-width:860px){.top nav{display:none}.top .btn{margin-left:auto}.hg,.two,.sp .in,ol.st{grid-template-columns:1fr}.cs li{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head><body>
<div class="top"><div class="in"><a href="%%HOME%%"><img src="%%A%%logo.webp" width="124" height="38" alt="Easy Peasy English"></a>
<nav aria-label="On This Page"><a href="#courses">Courses</a><a href="#speaking">Spoken English</a><a href="#fit">Online Or Classroom</a><a href="#faq">Questions</a></nav>
<a class="btn b3" href="%%WA%%">Book A Trial Class</a></div></div>
<header class="hero"><div class="in hg"><div><h1>Online English Classes In Karachi</h1>
<p class="lead">Learn English with a live teacher without leaving home. We teach children from the age of 3, teenagers and adults. All our classes are held online, so you can join from any part of Karachi.</p>
<div class="row"><a class="btn b3" href="%%WA%%">Book A Trial Class</a><a class="btn b4" href="%%ENROLL%%">Enroll Now</a></div></div>
<div class="find" id="find"><h2>Find Your Course</h2>
<fieldset><legend>Who is the class for?</legend><div class="op" data-g="who"><button type="button" data-k="pre">Child, 3 To 5</button><button type="button" data-k="a1">Child, 6 To 9</button><button type="button" data-k="a2">Child, 10 To 13</button><button type="button" data-k="adult" aria-pressed="true">Teenager Or Adult</button></div></fieldset>
<fieldset id="goal"><legend>What do you want to do?</legend><div class="op" data-g="goal"><button type="button" data-k="basic">Start From The Basics</button><button type="button" data-k="spoken" aria-pressed="true">Speak With Confidence</button><button type="button" data-k="business">Use English At Work</button><button type="button" data-k="ielts">Prepare For IELTS</button></div></fieldset>
<div class="res" aria-live="polite"><b>Spoken English Course</b><p>2 months, in a group of up to 10 students</p><a href="%%SITE%%spoken-english-course/">See The Course</a></div></div></div></header>
<main>
<section id="courses"><div class="in"><h2>English Courses You Can Join From Karachi</h2><p class="lead">Each course has its own level and length. If you are not sure about your level, ask us on WhatsApp before you enroll.</p>
<ul class="cs">
<li><h3><a href="%%SITE%%spoken-english-course/">Spoken English Course</a></h3><p>For teenagers and adults at B1 and B2 level who understand English but hesitate to speak it.</p><span>2 Months, Group</span></li>
<li><h3><a href="%%SITE%%basic-english-course/">Basic English Course</a></h3><p>For teenagers and adults at A1 and A2 level who want to build a strong base.</p><span>3 Months, Group</span></li>
<li><h3><a href="%%SITE%%business-english-course/">Business English Course</a></h3><p>For professionals who need English for meetings, emails and presentations.</p><span>One-On-One</span></li>
<li><h3><a href="%%IELTS%%">IELTS Preparation Course</a></h3><p>For Academic and General Training candidates.</p><span>6 Weeks, One-On-One</span></li>
<li><h3><a href="%%PRE%%">Pre A1 Course For Ages 3 To 5</a></h3><p>Alphabet, phonics, first words and speaking.</p><span>3 Months</span></li>
<li><h3><a href="%%A1%%">A1 Course For Ages 6 To 9</a></h3><p>Speaking, reading, writing, listening and grammar for school-age children.</p><span>2 Months</span></li>
<li><h3><a href="%%A2%%">A2 Course For Ages 10 To 13</a></h3><p>Fluent speaking, creative writing, reading and grammar.</p><span>2 Months</span></li>
<li><h3><a href="%%SITE%%one-on-one-session/">One-On-One Classes</a></h3><p>For every age group, with a plan that is made for you.</p><span>One-On-One</span></li>
</ul></div></section>
<section class="sp" id="speaking"><div class="in"><div><h2>Spoken English Classes With A Live Teacher</h2><p class="lead">Watching videos can help you understand English, but you learn to speak by speaking. In our Spoken English Course, you practise with your teacher and other students in every class.</p><a class="btn b1" href="%%SITE%%spoken-english-course/">See The Spoken English Course</a></div>
<ul><li><b>Group Discussions And Role Plays</b><span>You practise conversations that you can use in daily life.</span></li><li><b>Pronunciation</b><span>You learn how to say words clearly, so that people can understand you easily.</span></li><li><b>Vocabulary, Idioms And Phrasal Verbs</b><span>You learn new words and use them in your own sentences.</span></li><li><b>Public Speaking Practice</b><span>You take small steps to become comfortable when you speak in front of others.</span></li></ul></div></section>
<section id="fit"><div class="in"><h2>Online Class Or Classroom?</h2><p class="lead">Karachi has many English language centres. An online class is not the right choice for everyone, so here is an honest comparison.</p>
<div class="two"><div><h3>An Online Class Suits You If</h3><ul><li>You do not want to travel across the city for a class.</li><li>You want your child to learn at home, where you can see the lesson.</li><li>You feel shy in a large class and prefer a small group or a private teacher.</li><li>You have a phone or computer and a stable internet connection.</li></ul></div>
<div><h3>A Classroom May Suit You Better If</h3><ul><li>You do not have a quiet place to study at home.</li><li>Your internet connection often stops working.</li><li>You find it hard to pay attention to a screen.</li><li>You want to meet your classmates in person.</li></ul></div></div></div></section>
<section style="padding-top:0"><div class="in"><h2>How To Start</h2><ol class="st"><li><h3>Message Us On WhatsApp</h3><p>Tell us the student’s age and what you want to improve.</p></li><li><h3>Book A Trial Class</h3><p>Meet a teacher and see how our online classes work.</p></li><li><h3>Join Your Course</h3><p>Enroll in the course that matches your level and start learning from home.</p></li></ol></div></section>
<section class="faq" id="faq"><div class="in"><h2>Frequently Asked Questions</h2><div class="list">
<details><summary>Do You Have A Branch In Karachi?</summary><p>All our classes are held live online, so there is no classroom to visit. You can join from Clifton, Gulshan-e-Iqbal, North Nazimabad, Malir or any other part of the city.</p></details>
<details><summary>How Many Students Are In A Group?</summary><p>A group has up to 10 students. If you want a teacher for yourself or your child, choose <a href="%%SITE%%one-on-one-session/">One-On-One Classes</a>. Business English and IELTS Preparation are always one-on-one.</p></details>
<details><summary>What Is The Fee?</summary><p>Tell us on WhatsApp which course you are interested in, and we will share the current fee with you.</p></details>
<details><summary>Which Course Is Best For Speaking?</summary><p>If you can already make simple sentences, look at the <a href="%%SITE%%spoken-english-course/">Spoken English Course</a>. If you are a beginner, start with the <a href="%%SITE%%basic-english-course/">Basic English Course</a>.</p></details>
<details><summary>Can My Child Join?</summary><p>Yes. We have separate courses for children aged 3 to 5, 6 to 9 and 10 to 13.</p></details>
<details><summary>Who Runs Easy Peasy English?</summary><p>Easy Peasy English was founded in 2020 by Noor e Haya, who holds TESOL and TEFL certifications.</p></details>
</div></div></section>
</main>
<footer class="end"><div class="in"><h2>Start Learning English From Home</h2><p>Tell us the student’s age and goal. Message us on WhatsApp at <span style="white-space:nowrap">+92 316 2138218</span> or enroll online.</p><div class="row"><a class="btn b1" href="%%WA%%">Book A Trial Class</a><a class="btn b2" href="%%ENROLL%%">Enroll Now</a></div>
<small>Easy Peasy English is an online English school for learners in Pakistan and abroad. See <a href="%%SITE%%courses/">All Courses</a>, <a href="%%SITE%%about-us/">About Us</a> or our <a href="%%SITE%%games/">English Games</a>.</small></div></footer>
<script data-no-optimize="1" data-no-defer="1" data-cfasync="false">(function(){
var S='%%SITE%%',C={pre:['Pre A1 Course','3 months, for ages 3 to 5','%%PRE%%'],a1:['A1 Course','2 months, for ages 6 to 9','%%A1%%'],a2:['A2 Course','2 months, for ages 10 to 13','%%A2%%'],basic:['Basic English Course','3 months, in a group of up to 10 students',S+'basic-english-course/'],spoken:['Spoken English Course','2 months, in a group of up to 10 students',S+'spoken-english-course/'],business:['Business English Course','One-on-one classes for professionals',S+'business-english-course/'],ielts:['IELTS Preparation Course','6 weeks, one-on-one','%%IELTS%%']},v={who:'adult',goal:'spoken'},f=document.getElementById('find'),r=f.querySelector('.res');
f.addEventListener('click',function(e){var b=e.target.closest('.op button');if(!b)return;var g=b.parentNode;g.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});v[g.dataset.g]=b.dataset.k;
var a=v.who==='adult',c=C[a?v.goal:v.who];document.getElementById('goal').hidden=!a;r.children[0].textContent=c[0];r.children[1].textContent=c[1];r.children[2].href=c[2]})})()</script></body></html>
