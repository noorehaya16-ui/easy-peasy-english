# Kids lesson 156 (A1, "My Daily Routine: New Words"), upgraded to the international Kids format
# (LESSON-RULES.md section 8C). The pack words, sentence pattern, teacher plan and the two old games
# are kept; the lesson gets content (English + Urdu instructions) and six more games.
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
PIC = '/wp-content/plugins/easy-peasy-lms/assets/pics/'

def img(code, alt):
	return '<img src="' + PIC + code + '.webp" alt="' + alt + '" width="84" height="84" loading="lazy">'

def ur(t):
	return '<p class="epe-urdu">' + t + '</p>'

content = """
<h3>Goal</h3>
<p><strong>CEFR level: A1 (Kids).</strong></p>
<ul>
<li>I can say 7 words for my day: wake up, brush, breakfast, school, lunch, homework, sleep.</li>
<li>I can say what I do and when: I wake up at seven o'clock.</li>
<li>I can tell my day in order with "then".</li>
</ul>
""" + ur('آج ہم اپنے دن کے کاموں کے 7 انگریزی الفاظ سیکھیں گے اور بتائیں گے کہ ہم کون سا کام کب کرتے ہیں۔') + """

<h3>Warm Up</h3>
<p>""" + img('23f0', 'alarm clock') + img('2600', 'sun') + """</p>
<p>Look at the clock and the sun. Is it morning or night? What do you do in the morning?</p>
""" + ur('گھڑی اور سورج کو دیکھیں۔ صبح ہے یا رات؟ آپ صبح سب سے پہلے کیا کرتے ہیں؟') + """

<h3>New Words</h3>
<p>Tap each word card below to hear it. Say it two times. Do the action with your hands.</p>
""" + ur('نیچے ہر لفظ پر ٹیپ کریں اور سنیں۔ دو بار بولیں اور ہاتھوں سے اشارہ بھی کریں۔') + """
<table><tr><th>Picture</th><th>Word</th><th>Action</th></tr>
<tr><td>""" + img('23f0', 'wake up') + """</td><td>wake up</td><td>Stretch your arms.</td></tr>
<tr><td>""" + img('1faa5', 'brush') + """</td><td>brush</td><td>Brush your teeth.</td></tr>
<tr><td>""" + img('1f373', 'breakfast') + """</td><td>breakfast</td><td>Eat with a spoon.</td></tr>
<tr><td>""" + img('1f3eb', 'school') + """</td><td>school</td><td>Wave goodbye.</td></tr>
<tr><td>""" + img('1f96a', 'lunch') + """</td><td>lunch</td><td>Eat a sandwich.</td></tr>
<tr><td>""" + img('1f4dd', 'homework') + """</td><td>homework</td><td>Write in the air.</td></tr>
<tr><td>""" + img('1f634', 'sleep') + """</td><td>sleep</td><td>Put your head on your hands.</td></tr></table>

<h3>Listen And Sing: My Day Chant</h3>
<p>Tap Listen. Clap and say the chant with the teacher.</p>
""" + ur('Listen دبائیں۔ تالی بجائیں اور ٹیچر کے ساتھ یہ نظم بولیں۔') + """
<p>Wake up, wake up, it's seven o'clock!<br>
Brush, brush, brush, tick tock, tick tock!<br>
Breakfast, breakfast, yum yum yum!<br>
Off to school, here I come!<br>
Lunch at one, homework at four,<br>
Sleep at nine, I can't do more!</p>

<h3>Picture Story: Zain's Day</h3>
<p>Read the story with your teacher. Look at the pictures.</p>
""" + ur('ٹیچر کے ساتھ کہانی پڑھیں اور تصویریں دیکھیں۔') + """
<p>""" + img('23f0', 'clock') + """ Zain wakes up at seven o'clock.</p>
<p>""" + img('1faa5', 'brush') + """ Then he brushes his teeth.</p>
<p>""" + img('1f373', 'breakfast') + """ He eats eggs and paratha for breakfast.</p>
<p>""" + img('1f68c', 'bus') + """ He goes to school by bus.</p>
<p>""" + img('1f96a', 'lunch') + """ He has lunch with his friend Ali.</p>
<p>""" + img('1f4dd', 'homework') + """ At four o'clock he does his homework.</p>
<p>""" + img('1f634', 'sleep') + """ He goes to sleep at nine o'clock. Good night, Zain!</p>
<p>Choose the right answer.</p>
""" + ur('صحیح جواب پر ٹیپ کریں۔') + """
<ol>
<li>When does Zain wake up? [[*At seven o'clock / At nine o'clock / At four o'clock]]</li>
<li>What does Zain eat for breakfast? [[*Eggs and paratha / Rice / A sandwich]]</li>
<li>How does Zain go to school? [[*By bus / By car / On foot]]</li>
<li>When does Zain sleep? [[*At nine o'clock / At seven o'clock / At one o'clock]]</li>
</ol>

<h3>Practice</h3>
<p>Tap the right word.</p>
""" + ur('صحیح لفظ پر ٹیپ کریں۔') + """
<ol>
<li>I [[*brush / sleep]] my teeth.</li>
<li>I eat [[*breakfast / homework]] in the morning.</li>
<li>I go to [[*school / lunch]] by bus.</li>
<li>I do my [[*homework / breakfast]] after school.</li>
</ol>
<p>Write the missing word.</p>
""" + ur('خالی جگہ میں صحیح لفظ لکھیں۔') + """
<ol>
<li>I wake [[up]] at seven o'clock.</li>
<li>I go to [[sleep|bed]] at nine o'clock.</li>
</ol>

<h3>Trace And Write</h3>
<p>Open the Games tab and trace the words with your finger. Then copy this sentence in your notebook and here.</p>
""" + ur('گیمز والے حصے میں انگلی سے الفاظ لکھیں۔ پھر یہ جملہ کاپی میں اور یہاں لکھیں۔') + """
<p><strong>I wake up at seven o'clock. Then I brush my teeth.</strong></p>
<p>[[write: I wake up at seven o'clock. Then I brush my teeth.]]</p>

<h3>Speak And Record</h3>
<p>Say your day with the pattern. Then open the Games tab, tap the microphone and record it for your teacher.</p>
""" + ur('اس طرح اپنا دن بتائیں۔ پھر گیمز میں مائیک دبا کر ریکارڈ کریں تاکہ ٹیچر سن سکیں۔') + """
<p><strong>I wake up at ___ o'clock. Then I ___. I go to school at ___ o'clock.</strong></p>

<h3>Parent Corner</h3>
""" + ur('والدین کے لیے: آج بچے نے دن کے کاموں کے 7 انگریزی الفاظ سیکھے۔ گھر میں 5 منٹ: صبح بچے سے پوچھیں What time do you wake up? اور بچہ انگریزی میں جواب دے۔ شام کو بچے کے ساتھ نظم دوبارہ بولیں۔') + """

<h3>Homework</h3>
<p>Draw 4 pictures of your morning and write one word under each picture.</p>
""" + ur('اپنی صبح کی 4 تصویریں بنائیں اور ہر تصویر کے نیچے ایک انگریزی لفظ لکھیں۔') + """

<h3>Answers</h3>
<ul>
<li>Picture story: 1 at seven o'clock, 2 eggs and paratha, 3 by bus, 4 at nine o'clock.</li>
<li>Practice: brush, breakfast, school, homework; up, sleep (or bed).</li>
</ul>
"""

new_games = [
	{'game_type': 'memory_match', 'title': 'Memory Match', 'instructions': 'Turn over two cards. Find the picture and the word that match.', 'pairs': [
		{'word': 'wake up', 'image_key': 'wake-up', 'urdu': 'جاگنا'}, {'word': 'brush', 'image_key': 'brush', 'urdu': 'برش کرنا'},
		{'word': 'breakfast', 'image_key': 'breakfast', 'urdu': 'ناشتہ'}, {'word': 'school', 'image_key': 'school', 'urdu': 'سکول'},
		{'word': 'lunch', 'image_key': 'lunch', 'urdu': 'دوپہر کا کھانا'}, {'word': 'sleep', 'image_key': 'sleep', 'urdu': 'سونا'}]},
	{'game_type': 'sentence_builder', 'title': 'Build The Sentence', 'instructions': 'Listen, then put the words in the right order.', 'sentences': [
		{'audio_text': "I wake up at seven o'clock.", 'answer_words': ['I', 'wake', 'up', 'at', 'seven', "o'clock."]},
		{'audio_text': 'Then I brush my teeth.', 'answer_words': ['Then', 'I', 'brush', 'my', 'teeth.']},
		{'audio_text': 'I go to school by bus.', 'answer_words': ['I', 'go', 'to', 'school', 'by', 'bus.']},
		{'audio_text': 'I do my homework.', 'answer_words': ['I', 'do', 'my', 'homework.']}]},
	{'game_type': 'story_order', 'title': "Story Order: Zain's Day", 'instructions': 'Listen to the story. Put it in the right order.', 'correct_order': [
		"Zain wakes up at seven o'clock.", 'Then he brushes his teeth.', 'He eats eggs and paratha for breakfast.',
		'He goes to school by bus.', "At four o'clock he does his homework.", "He goes to sleep at nine o'clock."]},
	{'game_type': 'reading_quiz', 'title': "Read: Sana's Day", 'instructions': 'Read the text (or tap Listen). Then answer the questions.',
		'text': "Hello! I am Sana. I wake up at six o'clock. Then I brush my teeth. I eat bread and an egg for breakfast. I go to school at seven o'clock. I have lunch at one o'clock. I do my homework in the evening. I go to sleep at nine o'clock.",
		'questions': [
			{'question': 'When does Sana wake up?', 'answer': "six o'clock", 'options': ["six o'clock", "seven o'clock", "nine o'clock"]},
			{'question': 'What does Sana eat for breakfast?', 'answer': 'bread and an egg', 'options': ['rice', 'bread and an egg', 'a sandwich']},
			{'question': 'When does Sana have lunch?', 'answer': "one o'clock", 'options': ["one o'clock", "six o'clock", "four o'clock"]}]},
	{'game_type': 'trace', 'title': 'Trace The Words', 'instructions': 'Trace the words with your finger.', 'letters': ['up', 'bus', 'lunch', 'sleep']},
	{'game_type': 'speak_and_record', 'title': 'Say Your Day', 'instructions': 'Tap the microphone and say your day. Your teacher will listen.',
		'prompts': ["I wake up at ___ o'clock. Then I ___. I go to school at ___ o'clock."]},
]

out = {'lesson_id': 156, 'level': 'a1', 'title': 'My Daily Routine: New Words', 'content': content.strip(), 'add_games': new_games}
json.dump(out, open(os.path.join(HERE, 'kids-156.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', len(content), 'chars,', len(new_games), 'new games')
