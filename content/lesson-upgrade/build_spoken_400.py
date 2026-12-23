# Builds the international-standard version of Spoken English lesson 400
# ("Getting Comfortable: Greetings And Small Talk With New People").
# Everything in the original lesson is kept (words, steps, dialogue, the 7 exercises,
# speaking task, homework, answers); new parts are added around it.
# Output: spoken-400.json (lesson content + 5 new games). Nothing is sent to the live site.
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
TITLE = 'Getting Comfortable: Greetings And Small Talk With New People'

content = """
<h3>Goal</h3>
<p><strong>CEFR level: A2 to B1 (Spoken English).</strong> By the end of this lesson you can:</p>
<ul>
<li>greet a new person politely and say who you are;</li>
<li>ask open questions and follow-up questions to keep a small talk going for one minute;</li>
<li>react with interest and end a conversation politely;</li>
<li>write a short, friendly message to someone you have just met.</li>
</ul>

<h3>Warm Up Questions</h3>
<ol>
<li>How do you greet a person you meet for the first time?</li>
<li>What do you say when you see an old friend after many months?</li>
<li>Which topics are safe for small talk with a stranger: weather, family, food, salary?</li>
</ol>

<h3>New Words And Phrases</h3>
<table><tr><th>Word/phrase</th><th>Meaning in simple English</th><th>Example sentence</th></tr>
<tr><td>small talk</td><td>light, friendly conversation about easy topics</td><td>We made small talk while we waited for the bus.</td></tr>
<tr><td>Nice to meet you</td><td>polite words when you meet someone for the first time</td><td>Nice to meet you, Mr Raza.</td></tr>
<tr><td>How are you doing?</td><td>a friendly way to ask how someone is</td><td>Hi Sana! How are you doing?</td></tr>
<tr><td>Long time no see</td><td>words you say when you have not seen someone for a long time</td><td>Long time no see, Imran!</td></tr>
<tr><td>catch up</td><td>talk about what has happened since you last met</td><td>Let's catch up over a cup of tea.</td></tr>
<tr><td>What do you do?</td><td>a question about someone's job</td><td>What do you do, Bilal? I'm a teacher.</td></tr>
<tr><td>by the way</td><td>words you use to add a new idea</td><td>By the way, do you live near here?</td></tr>
<tr><td>keep in touch</td><td>stay in contact with a person</td><td>Let's keep in touch on WhatsApp.</td></tr>
<tr><td>Take care</td><td>a kind way to say goodbye</td><td>It was lovely to see you. Take care!</td></tr>
<tr><td>neighbourhood</td><td>the area where you live</td><td>My neighbourhood is quiet and friendly.</td></tr></table>

<h3>Pronunciation: Sound Friendly</h3>
<p><strong>1. Your voice goes down at the end of Wh- questions</strong> (What, Where, How). It goes up at the end of Yes/No questions.</p>
<ul>
<li>Where are you from? (down)</li>
<li>What do you do? (down)</li>
<li>Are you a friend of the bride? (up)</li>
<li>Do you live near here? (up)</li>
</ul>
<p><strong>2. Join the words.</strong> In fast, friendly English some words join together:</p>
<ul>
<li>Nice to meet you sounds like "nice-tuh-MEE-chu".</li>
<li>What do you do? sounds like "WHAT-duh-yuh-DO".</li>
<li>Take care sounds like "tay-KCARE" (one k sound).</li>
</ul>
<p>Choose the right answer.</p>
<ol>
<li>"Are you from Lahore?" Your voice goes [[*up / down]] at the end.</li>
<li>"Where do you live?" Your voice goes [[*down / up]] at the end.</li>
<li>Which word has the main stress in "Nice to MEET you"? [[*meet / to / nice]]</li>
</ol>

<h3>Learn It: The Five Steps Of Small Talk</h3>
<table><tr><th>Step</th><th>What you do</th><th>Example</th></tr>
<tr><td>1. Greet</td><td>Say hello and give your name</td><td>Hello, I'm Ayesha.</td></tr>
<tr><td>2. Ask</td><td>Use an open question (What, Where, How)</td><td>Where are you from?</td></tr>
<tr><td>3. React</td><td>Show that you are interested</td><td>Oh, that sounds interesting!</td></tr>
<tr><td>4. Follow up</td><td>Ask one more question about the answer</td><td>Which part of Karachi do you live in?</td></tr>
<tr><td>5. Finish</td><td>End politely</td><td>It was nice talking to you. Take care!</td></tr></table>
<p><strong>Tip:</strong> Do not answer with only "Yes" or "No". Add one more piece of information.</p>
<ul>
<li>Do you like cricket? – Yes, I do. I watch every match with my brothers.</li>
<li>Do you work here? – No, I don't. I work at a bank near the station.</li>
<li>Are you from Lahore? – Yes, I am. I was born in Model Town.</li>
<li>Where do you live? – I live in Gulberg, close to the main market.</li>
<li>How was your weekend? – It was great! We visited my grandparents in Sialkot.</li>
</ul>
<p><strong>Grammar box: questions in the present simple</strong></p>
<table><tr><th>Question word</th><th>do / does</th><th>person</th><th>verb</th></tr>
<tr><td>Where</td><td>do</td><td>you</td><td>live?</td></tr>
<tr><td>What</td><td>does</td><td>your brother</td><td>do?</td></tr>
<tr><td>How</td><td>do</td><td>you</td><td>know the bride?</td></tr></table>
<p>With the verb <em>be</em> there is no do: Where <strong>are</strong> you from? How <strong>is</strong> your family?</p>

<h3>Dialogue</h3>
<table><tr><th>Speaker</th><th>Line</th></tr>
<tr><td>Ayesha</td><td>Hello! I'm Ayesha. Nice to meet you.</td></tr>
<tr><td>Bilal</td><td>Nice to meet you too. I'm Bilal. Are you a friend of the bride?</td></tr>
<tr><td>Ayesha</td><td>Yes, we studied together in Lahore. What about you?</td></tr>
<tr><td>Bilal</td><td>I'm her cousin. I live in Faisalabad, but I work in Lahore.</td></tr>
<tr><td>Ayesha</td><td>Oh, that sounds interesting! What do you do?</td></tr>
<tr><td>Bilal</td><td>I'm a software engineer. And you?</td></tr>
<tr><td>Ayesha</td><td>I'm a teacher. By the way, how do you like the food?</td></tr>
<tr><td>Bilal</td><td>It's delicious! Let's keep in touch. Can I have your WhatsApp number?</td></tr></table>

<h3>Listening: Check Your Understanding</h3>
<p>Listen to the dialogue again (use Listen or Listen Slowly above). Then choose the right answer.</p>
<ol>
<li>Where are Ayesha and Bilal? [[*At a wedding / At a bank / At a school]]</li>
<li>How does Ayesha know the bride? [[*They studied together / They are cousins / They work together]]</li>
<li>Where does Bilal live? [[*In Faisalabad / In Lahore / In Karachi]]</li>
<li>What is Bilal's job? [[*Software engineer / Teacher / Accountant]]</li>
<li>Which phrase does Ayesha use to change the topic? [[*By the way / Take care / Long time no see]]</li>
<li>How does the conversation end? [[*Bilal asks to keep in touch / Ayesha says goodbye / They talk about salary]]</li>
</ol>

<h3>Reading: Small Talk Around The World</h3>
<p>Small talk is the short, easy conversation we have with people we do not know well: at a wedding, in a waiting room or on the first day at a new job. It helps people feel relaxed before they talk about bigger things.</p>
<p>Good small talk topics are the same in most countries: the weather, food, travel, sport and the event you are at. In Pakistan, people often ask about family and where you are from, and this is friendly. In the UK, the USA and many other countries, people usually wait before they ask about family.</p>
<p>Some topics are better to avoid with a new person in almost every country: salary, weight, age, religion and politics. A question like "How much do you earn?" can make people feel uncomfortable.</p>
<p>The secret of good small talk is simple: ask an open question, listen, react and ask one more question. People remember you as friendly when you are interested in them.</p>
<p>Choose True or False.</p>
<ol>
<li>Small talk helps people feel relaxed. [[*True / False]]</li>
<li>The weather is a bad topic for small talk. [[*False / True]]</li>
<li>In many countries people wait before they ask about family. [[*True / False]]</li>
<li>"How much do you earn?" is a good first question. [[*False / True]]</li>
<li>Good small talk means you talk about yourself all the time. [[*False / True]]</li>
</ol>

<h3>Practice</h3>
<h4>Exercise 1: Match the question with the reply</h4>
<ol>
<li>How are you doing? [[*I'm doing well, thanks. / I'm a nurse. / I'm from Multan.]]</li>
<li>What do you do? [[*I'm a nurse. / I'm from Multan. / I'm doing well, thanks.]]</li>
<li>Where are you from? [[*I'm from Multan. / I'm doing well, thanks. / I'm a nurse.]]</li>
</ol>
<h4>Exercise 2: Complete with a word from the box (meet, doing, see, touch, care)</h4>
<ol>
<li>Nice to [[meet]] you.</li>
<li>How are you [[doing]]?</li>
<li>Long time no [[see]]!</li>
<li>Let's keep in [[touch]].</li>
<li>Take [[care]]!</li>
</ol>
<h4>Exercise 3: Write a follow-up question</h4>
<ol>
<li>I work at a hospital. [[write: Which hospital do you work at?]]</li>
<li>I live in Rawalpindi. [[write: Which area of Rawalpindi do you live in?]]</li>
<li>I love cooking. [[write: What is your favourite dish to cook?]]</li>
</ol>
<h4>Exercise 4: Choose the better reply (the one that gives more information)</h4>
<ol>
<li>Do you like tea? [[*Yes, I do. I drink it every morning. / Yes.]]</li>
<li>Are you a student? [[*No, I'm not. I'm a shopkeeper. / No.]]</li>
</ol>
<h4>Exercise 5: Correct the sentence</h4>
<ol>
<li>Where you are from? [[Where are you from?]]</li>
<li>How is you? [[How are you?]]</li>
<li>I am working in a bank every day. [[I work in a bank every day.|I work at a bank every day.]]</li>
</ol>
<h4>Exercise 6: Put the words in order</h4>
<ol>
<li>do / what / you / do [[What do you do?|What do you do]]</li>
<li>from / you / are / where [[Where are you from?|Where are you from]]</li>
<li>live / do / you / where [[Where do you live?|Where do you live]]</li>
</ol>
<h4>Exercise 7: Write a polite ending (two sentences)</h4>
<p>[[write: It was really nice talking to you. Take care, and let's keep in touch!]]</p>

<h3>Speaking Task</h3>
<p>Work with a partner. Have a one-minute small talk. Use all five steps: greet, ask, react, follow up, finish. Tick each step when you use it.</p>
<p><strong>Situation cards (choose one):</strong></p>
<ul>
<li>You meet a new colleague in the office kitchen on Monday morning.</li>
<li>You sit next to someone at a family wedding in Faisalabad.</li>
<li>You wait with another parent outside your child's school.</li>
</ul>
<p><strong>Useful reactions:</strong> Really? That's great! / Oh, I see. / That sounds interesting! / Me too!</p>
<p><strong>Your teacher listens for:</strong> clear greeting, at least two open questions, one follow-up question, a polite ending.</p>

<h3>Writing: A Friendly Message</h3>
<p>You met a new person at a wedding yesterday. Write a short WhatsApp message (40 to 60 words). Say it was nice to meet them, remind them of one thing you talked about, and suggest keeping in touch.</p>
<p>[[write: Hi Bilal, it was really nice to meet you at Sara's wedding yesterday. I enjoyed our chat about the food and your work as a software engineer. By the way, I found the restaurant you told me about. Let's keep in touch, and maybe we can catch up over tea next month. Take care! Ayesha]]</p>
<p><strong>Check your message:</strong> a greeting with the name / one thing you talked about / a phrase from this lesson (keep in touch, catch up, by the way, take care) / a friendly ending / capital letters and full stops.</p>

<h3>Real Life Tip</h3>
<p>At work and at international events, start with safe topics: the event, the place, travel, food and the weather. Leave questions about salary, age and marriage for close friends. A smile and the other person's name ("Nice to meet you, Bilal") make a strong first impression.</p>

<h3>Self Check</h3>
<p>Read each sentence. Can you do it? Ask your teacher to help with anything you are not sure about.</p>
<ul>
<li>I can greet a new person and say my name.</li>
<li>I can ask open questions with What, Where and How.</li>
<li>I can ask a follow-up question.</li>
<li>I can react with interest (That sounds interesting!).</li>
<li>I can end a conversation politely.</li>
<li>I can write a short, friendly message.</li>
</ul>

<h3>Homework</h3>
<p>Talk to one new person this week in English (a classmate, a neighbour or a friend of a friend). Record a 30-second voice note about what you learned about them.</p>
<p>Then play all the games for this lesson. Your best marks go to your report.</p>

<h3>Answers</h3>
<ul>
<li>Pronunciation: 1 up, 2 down, 3 meet.</li>
<li>Listening: 1 at a wedding, 2 they studied together, 3 in Faisalabad, 4 software engineer, 5 by the way, 6 Bilal asks to keep in touch.</li>
<li>Reading: 1 True, 2 False, 3 True, 4 False, 5 False.</li>
<li>Exercise 1: 1-c, 2-b, 3-a.</li>
<li>Exercise 2: 1 meet, 2 doing, 3 see, 4 touch, 5 care.</li>
<li>Exercise 3 (possible answers): 1 Which hospital? 2 Which area of Rawalpindi? 3 What is your favourite dish?</li>
<li>Exercise 4: 1-b, 2-a.</li>
<li>Exercise 5: 1 Where are you from? 2 How are you? 3 I work at a bank.</li>
<li>Exercise 6: 1 What do you do? 2 Where are you from? 3 Where do you live?</li>
<li>Exercise 7: Any polite ending, for example: It was nice talking to you. Take care!</li>
</ul>
"""

games = [
	{'title': TITLE + ' – Role-Play', 'activity': """type: roleplay

A new colleague says: "Hi, I'm Sana. I just joined the marketing team."
* Hi Sana, nice to meet you! I'm Ali from accounts. How is your first day? = Friendly, gives your name and asks an open question.
- Ok. = Too short. It stops the conversation.
- Why did you leave your old job? = Too personal for a first meeting.

At a wedding someone asks: "Are you from the bride's side?"
* Yes, I am. We studied together in Lahore. What about you? = Answers, adds information and asks back.
- Yes. = Only Yes. Add one more piece of information.
- How much did this wedding cost? = Money is not a good small talk topic.

An old friend says: "Long time no see! How are you doing?"
* I'm doing well, thanks! It's been ages. Let's catch up over tea. = Warm reply and invites the friend to catch up.
- Fine. = Correct, but cold after a long time.
- Who are you? = Rude to an old friend.

You need to leave the conversation.
* It was really nice talking to you. Take care! = A polite, warm ending.
- Bye, I'm bored. = Rude.
- I have to go now, ok bye bye bye. = Too sudden and informal.

Someone says: "I work at a hospital."
* Oh, that sounds interesting! Which hospital? = Reacts with interest and asks a follow-up question.
- Ok. = No reaction and no follow-up.
- Hospitals are boring. = Negative and rude.
"""},
	{'title': TITLE + ' – Put It In Order', 'activity': """type: order

Put the small talk in the right order.
Hello! I'm Ayesha. Nice to meet you.
Nice to meet you too. I'm Bilal.
What do you do, Bilal?
I'm a software engineer. And you?
I'm a teacher. It was nice talking to you!

Put the question in the right order.
Where
do
you
live?

Put the friendly message in the right order.
Hi Bilal,
it was nice to meet you yesterday.
Let's keep in touch.
Take care!
"""},
	{'title': TITLE + ' – Find The Mistake', 'activity': """type: mistake

Where *you are* from? = are you | In a question the verb comes before the person.
How *is* you? = are | We say "you are", so the question is "How are you?".
What *you do*? = do you do | Questions in the present simple need "do".
I am *working* in a bank every day. = work | For every day we use the present simple.
Nice to *meeting* you. = meet | After "to" we use the base verb.
Let's keep in *touching*. = touch | The phrase is "keep in touch".
"""},
	{'title': TITLE + ' – Word Race', 'activity': """type: race

small talk = light, friendly conversation about easy topics
catch up = talk about what has happened since you last met
keep in touch = stay in contact with a person
neighbourhood = the area where you live
by the way = words you use to add a new idea
Take care = a kind way to say goodbye
Long time no see = words for an old friend you have not seen for a long time
Nice to meet you = polite words when you meet someone for the first time
follow-up question = one more question about the answer
colleague = a person you work with
"""},
	{'title': TITLE + ' – Sort It', 'activity': """type: sort

groups: Good Small Talk | Better To Avoid
Good Small Talk: How do you know the bride?
Good Small Talk: How was your journey?
Good Small Talk: The food is delicious, isn't it?
Good Small Talk: What do you do?
Better To Avoid: How much do you earn?
Better To Avoid: Why are you not married yet?
Better To Avoid: How old are you?
Better To Avoid: Who did you vote for?
"""},
]

out = {'lesson_id': 400, 'level': 'spoken', 'topic': 'Week 1 – Getting Comfortable', 'title': TITLE, 'content': content.strip(), 'games': games}
json.dump(out, open(os.path.join(HERE, 'spoken-400.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', len(content), 'chars,', len(games), 'games')
