# Business English lesson 406 ("Introducing Yourself At A Business Meeting"), upgraded to the
# international Business format (LESSON-RULES.md section 8B). All original parts are kept:
# goal, situation card, model dialogue, useful phrases, role cards, variation challenges, homework, answers.
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
TITLE = 'Business English: Introducing Yourself At A Business Meeting'

content = """
<h3>Goal</h3>
<p><strong>CEFR level: B1 (Business English).</strong> By the end of this lesson you can introduce yourself and your company at a business meeting and ask polite questions to start a good working relationship.</p>
<ul>
<li>I can say my name, company and job in a professional way.</li>
<li>I can ask polite questions with "May I ask ...?" and "Could you tell me ...?".</li>
<li>I can exchange contact details and arrange a next meeting.</li>
<li>I can write a short follow-up email after a first meeting.</li>
</ul>

<h3>Lead In</h3>
<p>Think about a time you met someone new at work, at a fair or at an online meeting.</p>
<ol>
<li>What is the first thing you say when you meet a business contact?</li>
<li>Do you shake hands, smile, or give a business card first?</li>
<li>What information do you want to know about a new contact in the first two minutes?</li>
</ol>

<h3>Situation Card</h3>
<p>Mr Kamran Ali works for a furniture company in Lahore. Today he is at a trade fair in Karachi. He meets Ms Sadia Noor, who works for a supplier of wood. They have never met before. They want to talk about working together.</p>

<h3>Key Vocabulary And Collocations</h3>
<table><tr><th>Word / collocation</th><th>Meaning</th><th>Example</th></tr>
<tr><td>trade fair</td><td>a big event where companies show their products</td><td>We met at a trade fair in Karachi.</td></tr>
<tr><td>supplier</td><td>a company that sells materials to another company</td><td>Noor Timber is our new supplier.</td></tr>
<tr><td>position</td><td>your job title in a company</td><td>What is your position at the bank?</td></tr>
<tr><td>be in charge of</td><td>be responsible for</td><td>She is in charge of sales.</td></tr>
<tr><td>business card</td><td>a small card with your name and contact details</td><td>Here is my business card.</td></tr>
<tr><td>arrange a meeting</td><td>agree a time and place to meet</td><td>Let's arrange a meeting for Monday.</td></tr>
<tr><td>follow up</td><td>contact someone again after a meeting</td><td>I will follow up by email tomorrow.</td></tr>
<tr><td>working relationship</td><td>how two people or companies work together</td><td>We want a long working relationship.</td></tr></table>

<h3>Useful Phrases</h3>
<table><tr><th>Phrase</th><th>When to use it</th><th>Example</th></tr>
<tr><td>I'm ... from ...</td><td>to say your name and company</td><td>I'm Kamran Ali from Ali Furniture.</td></tr>
<tr><td>Pleased to meet you.</td><td>when you meet a person for the first time</td><td>Pleased to meet you, Ms Noor.</td></tr>
<tr><td>I'm in charge of ...</td><td>to describe your responsibility</td><td>I'm in charge of buying materials.</td></tr>
<tr><td>I work as a ...</td><td>to say your job</td><td>I work as an accountant.</td></tr>
<tr><td>May I ask ...?</td><td>to ask a polite question</td><td>May I ask what your company does?</td></tr>
<tr><td>Here is my business card.</td><td>to give your contact details</td><td>Here is my business card.</td></tr>
<tr><td>Could you tell me more about ...?</td><td>to ask for more information</td><td>Could you tell me more about your prices?</td></tr>
<tr><td>I look forward to ...</td><td>to end politely</td><td>I look forward to working with you.</td></tr></table>
<p><strong>By function:</strong></p>
<ul>
<li><strong>Opening:</strong> Good morning. / Let me introduce myself. / May I introduce my colleague, Mr Raza?</li>
<li><strong>Asking:</strong> What does your company do? / How long have you been with ...? / Who are your main customers?</li>
<li><strong>Closing:</strong> It was a pleasure meeting you. / Shall we meet tomorrow at ten? / I'll send you an email this afternoon.</li>
</ul>

<h3>Model Dialogue</h3>
<table><tr><th>Speaker</th><th>Line</th></tr>
<tr><td>Kamran</td><td>Good morning. I'm Kamran Ali from Ali Furniture in Lahore.</td></tr>
<tr><td>Sadia</td><td>Good morning, Mr Ali. I'm Sadia Noor. Pleased to meet you.</td></tr>
<tr><td>Kamran</td><td>Pleased to meet you too. What is your position at your company?</td></tr>
<tr><td>Sadia</td><td>I'm the sales manager at Noor Timber. We supply wood to furniture makers.</td></tr>
<tr><td>Kamran</td><td>That's interesting. I'm in charge of buying materials for our factory.</td></tr>
<tr><td>Sadia</td><td>Then we should talk. May I ask how many suppliers you work with now?</td></tr>
<tr><td>Kamran</td><td>We work with three suppliers, but we are looking for a new one.</td></tr>
<tr><td>Sadia</td><td>Here is my business card. Could you tell me more about what you need?</td></tr>
<tr><td>Kamran</td><td>Of course. Thank you for the card. Here is mine. Shall we meet tomorrow at ten?</td></tr>
<tr><td>Sadia</td><td>That would be fine. I look forward to it.</td></tr></table>

<h3>Listening: Check Your Understanding</h3>
<p>Listen to the model dialogue again (Listen or Listen Slowly). Choose the right answer.</p>
<ol>
<li>Where do Kamran and Sadia meet? [[*At a trade fair in Karachi / At an office in Lahore / At an online meeting]]</li>
<li>What is Sadia's position? [[*Sales manager / Buyer / Accountant]]</li>
<li>What is Kamran in charge of? [[*Buying materials / Selling furniture / Hiring staff]]</li>
<li>How many suppliers does Ali Furniture work with now? [[*Three / Two / Five]]</li>
<li>Which phrase does Sadia use to ask a polite question? [[*May I ask ...? / Tell me now. / What do you want?]]</li>
<li>What is the next step? [[*A meeting tomorrow at ten / An email next week / A phone call tonight]]</li>
</ol>

<h3>Reading: First Impressions In International Business</h3>
<p>In business, people decide a lot about you in the first few minutes. A clear introduction, a friendly smile and a polite question show that you are professional.</p>
<p>The way people introduce themselves is different from country to country. In Pakistan and in many Gulf countries, people often spend time on greetings and ask about your journey or your family before they talk about work. In Germany or the USA, people usually move to business more quickly. In Japan, a business card is given and received with both hands, and people read it carefully before they put it away.</p>
<p>Some rules work almost everywhere: use the person's title and family name (Mr Ali, Ms Noor) until they invite you to use their first name; say your company name clearly; listen more than you speak; and always follow up. A short email within 24 hours reminds your new contact who you are and what you agreed.</p>
<p>Choose the right answer.</p>
<ol>
<li>In the USA, people usually [[*move to business quickly / talk about family first]].</li>
<li>In Japan, a business card is given with [[*both hands / one hand]].</li>
<li>Before someone invites you to use their first name, you should use [[*their title and family name / their first name]].</li>
<li>A follow-up email should be sent within [[*24 hours / one month]].</li>
<li>The text says good professionals [[*listen more than they speak / speak more than they listen]].</li>
</ol>

<h3>Grammar In Context: Polite Questions</h3>
<p>Direct questions can sound too strong in business. Indirect questions are more polite. Look at the word order: after "Could you tell me" and "May I ask", the verb comes after the person, like a normal sentence.</p>
<table><tr><th>Direct (less polite)</th><th>Indirect (more polite)</th></tr>
<tr><td>What does your company do?</td><td>Could you tell me what your company does?</td></tr>
<tr><td>How many suppliers do you have?</td><td>May I ask how many suppliers you have?</td></tr>
<tr><td>Where is your office?</td><td>Do you know where your office is?</td></tr>
<tr><td>When can we meet?</td><td>Could you let me know when we can meet?</td></tr></table>

<h3>Practice</h3>
<h4>Exercise 1: Choose the more professional sentence</h4>
<ol>
<li>[[*Good morning. I'm Hina Raza from Raza Textiles. / Hi, I'm Hina, what's up?]]</li>
<li>[[*Could you tell me more about your prices? / Tell me your prices.]]</li>
<li>[[*It was a pleasure meeting you. / OK bye, see you.]]</li>
</ol>
<h4>Exercise 2: Complete the phrases</h4>
<ol>
<li>Pleased to [[meet]] you.</li>
<li>I'm in [[charge]] of buying materials.</li>
<li>Here is my business [[card]].</li>
<li>I look forward [[to]] working with you.</li>
<li>Could you [[tell]] me more about your company?</li>
</ol>
<h4>Exercise 3: Make the question polite</h4>
<ol>
<li>What does your company sell? (Could you tell me ...) [[Could you tell me what your company sells?|Could you tell me what your company sells]]</li>
<li>Where is your factory? (May I ask ...) [[May I ask where your factory is?|May I ask where your factory is]]</li>
<li>How long have you worked there? (May I ask ...) [[May I ask how long you have worked there?|May I ask how long you've worked there?]]</li>
</ol>
<h4>Exercise 4: Write two sentences to introduce yourself at a meeting</h4>
<p>[[write: Good morning. I'm Hina Raza from Raza Textiles in Faisalabad. I'm in charge of exports, and I work mainly with buyers in the UK.]]</p>

<h3>Role Cards</h3>
<table><tr><th>Student A</th><th>Student B</th></tr>
<tr><td>You are Mr Kamran Ali, a buyer from a furniture company in Lahore.</td><td>You are Ms Sadia Noor, a sales manager at a wood supplier in Karachi.</td></tr>
<tr><td>Goal: introduce yourself, explain your job, find out what the other company sells and arrange a meeting.</td><td>Goal: introduce yourself, explain what your company sells, ask about the other company's needs and give your business card.</td></tr></table>
<p>Use at least four phrases from the table. Speak for two minutes. Then change roles.</p>

<h3>Case Study: The Online Fair</h3>
<p>This year the trade fair is online. You have three minutes in a video call with a possible new partner.</p>
<table><tr><th>Student A: Buyer</th><th>Student B: Supplier</th></tr>
<tr><td>You work for a school uniform company in Sialkot. You need a new cloth supplier because your old supplier is often late.</td><td>You sell cotton cloth from Faisalabad. You deliver in 10 days and you are looking for big customers.</td></tr>
<tr><td>Find out: delivery time, minimum order, how to stay in contact.</td><td>Find out: how much cloth they need, how often, who decides.</td></tr></table>
<p>Your teacher checks: a clear introduction, two polite indirect questions, exchange of contact details, a clear next step.</p>

<h3>Variation Challenges</h3>
<ol>
<li>Change the place: you meet at an online meeting. How do you greet each other and share contact details?</li>
<li>Change the people: Student B is much older and is a company owner. Use extra polite language.</li>
<li>Change the problem: you forgot your business cards. What do you say?</li>
<li>Change the time: you have only one minute. Introduce yourself in three sentences.</li>
</ol>

<h3>Writing: A Follow-Up Email</h3>
<p>Write a short email (60 to 90 words) to the person you met at the fair. Thank them, remind them who you are, confirm the next step, and attach your details.</p>
<p>[[write: Subject: Meeting at the Karachi Trade Fair. Dear Ms Noor, Thank you for your time at the trade fair yesterday. It was a pleasure to meet you. As we discussed, Ali Furniture is looking for a new wood supplier for our Lahore factory. I would like to confirm our meeting tomorrow at 10 am at your stand. I have attached our company profile. I look forward to speaking with you. Kind regards, Kamran Ali, Purchasing Manager, Ali Furniture]]</p>
<p><strong>Checklist:</strong> clear subject line / formal greeting (Dear Ms ...) / thank you sentence / reminder of who you are / the next step with day and time / formal ending (Kind regards) and your job title.</p>

<h3>Professional Tip</h3>
<p>Say your full name slowly and clearly, then your company. Many people forget names in the first ten seconds, so repeat the other person's name once ("Pleased to meet you, Ms Noor"). At international events, check how to say a difficult name, and never use someone's first name until they invite you to.</p>

<h3>Self Check</h3>
<ul>
<li>I can introduce myself and my company clearly.</li>
<li>I can describe my job with "I'm in charge of" and "I work as".</li>
<li>I can ask polite indirect questions.</li>
<li>I can exchange contact details and arrange a meeting.</li>
<li>I can write a short follow-up email.</li>
</ul>

<h3>Homework Idea</h3>
<p>Write a short introduction of yourself for a business meeting (five sentences): your name, company, job, what you do and what you hope to learn. Practise saying it aloud three times.</p>
<p>Then play all the games for this lesson. Your best marks go to your report.</p>

<h3>Answers</h3>
<ul>
<li>Listening: 1 at a trade fair in Karachi, 2 sales manager, 3 buying materials, 4 three, 5 May I ask ...?, 6 a meeting tomorrow at ten.</li>
<li>Reading: 1 move to business quickly, 2 both hands, 3 their title and family name, 4 24 hours, 5 listen more than they speak.</li>
<li>Exercise 1: the first sentence each time.</li>
<li>Exercise 2: meet, charge, card, to, tell.</li>
<li>Exercise 3: Could you tell me what your company sells? / May I ask where your factory is? / May I ask how long you have worked there?</li>
<li>Variation 1 (example): Good morning, everyone. I'm ... from ... May I share my email address in the chat?</li>
<li>Variation 2 (example): It is an honour to meet you, sir. May I introduce myself?</li>
<li>Variation 3 (example): I'm sorry, I have left my cards at the hotel. May I send you my details by email?</li>
<li>Variation 4 (example): Hello, I'm ... I work as ... at ... I'm in charge of ...</li>
<li>Role-plays have many correct answers. Check that you used polite phrases and complete sentences.</li>
</ul>
"""

games = [
	{'title': TITLE + ' – Role-Play', 'activity': """type: roleplay

A visitor at your stand says: "Good morning. I'm Usman Tariq from Tariq Steel."
* Good morning, Mr Tariq. I'm Hina Raza from Raza Textiles. Pleased to meet you. = Formal, uses his name and gives your name and company.
- Hi Usman! = Too informal for a first business meeting.
- What do you want? = Rude and too direct.

You want to know about the other company's products.
* Could you tell me more about your products? = Polite indirect question.
- Tell me your products. = Sounds like an order.
- Your products are good or bad? = Not polite and not correct English.

You forgot your business cards.
* I'm sorry, I don't have my cards with me. May I send you my details by email? = Apologises and offers a solution.
- No card. = Too short and unprofessional.
- Give me your card first. = Rude.

The meeting is ending.
* It was a pleasure meeting you. Shall we meet again on Monday? = Polite and gives a next step.
- OK, finished. = Too sudden.
- I'm busy now, bye. = Rude.

A senior company owner introduces herself.
* It is an honour to meet you, Mrs Siddiqui. = Extra polite for a senior person.
- Hey, nice to meet you! = Too casual for a senior owner.
- Siddiqui, hello. = Sounds rude without a title.

Someone asks: "What is your position?"
* I'm the purchasing manager. I'm in charge of buying materials. = Clear job title and responsibility.
- I work. = No information.
- Why do you ask? = Defensive and rude.
"""},
	{'title': TITLE + ' – Put It In Order', 'activity': """type: order

Put the follow-up email in the right order.
Dear Ms Noor,
Thank you for your time at the trade fair yesterday.
As we discussed, we are looking for a new wood supplier.
I would like to confirm our meeting tomorrow at 10 am.
I look forward to speaking with you.
Kind regards, Kamran Ali

Put the introduction in the right order.
Good morning.
I'm Kamran Ali from Ali Furniture.
I'm in charge of buying materials.
Here is my business card.

Put the polite question in the right order.
Could
you
tell
me
what
your
company
does?
"""},
	{'title': TITLE + ' – Find The Mistake', 'activity': """type: mistake

I'm in *charges* of buying materials. = charge | The phrase is "in charge of".
Pleased to *meeting* you. = meet | After "to" we use the base verb.
Could you tell me what *does your company* do? = your company does | In an indirect question the verb comes after the subject.
May I ask where *is your factory*? = your factory is | Indirect questions use normal sentence order.
I look forward to *work* with you. = working | "Look forward to" takes the -ing form.
I work *like* an accountant. = as | Use "work as" for a job.
"""},
	{'title': TITLE + ' – Word Race', 'activity': """type: race

trade fair = a big event where companies show their products
supplier = a company that sells materials to another company
position = your job title in a company
be in charge of = be responsible for
business card = a small card with your name and contact details
arrange a meeting = agree a time and place to meet
follow up = contact someone again after a meeting
working relationship = how two people or companies work together
purchasing manager = the person who buys materials for a company
Kind regards = a formal way to end an email
"""},
	{'title': TITLE + ' – Sort It', 'activity': """type: sort

groups: Formal | Informal
Formal: Pleased to meet you.
Formal: Could you tell me more about your company?
Formal: Kind regards
Formal: It was a pleasure meeting you.
Informal: Hey, what's up?
Informal: See ya!
Informal: Cheers
Informal: Tell me about your stuff.
"""},
	{'title': TITLE + ' – Fill The Email', 'activity': """type: gaps

Dear Ms Noor,
Thank you for your [[time]] at the trade fair yesterday. It was a [[pleasure]] to meet you.

I would like to [[confirm]] our meeting tomorrow at 10 am.
I look [[forward]] to speaking with you. Kind [[regards]], Kamran Ali
extra: send, hello, happy
"""},
]

out = {'lesson_id': 406, 'level': 'business', 'topic': 'Week 1 – Introduction to Business English', 'title': TITLE, 'content': content.strip(), 'games': games}
json.dump(out, open(os.path.join(HERE, 'business-406.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', len(content), 'chars,', len(games), 'games')
