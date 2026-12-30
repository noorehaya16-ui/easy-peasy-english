from lessons1 import L,add
add(id=1154,level='a2',title='Past Continuous',topic='Grammar',order=106,ur_topic='ماضی جاری (Past Continuous)',
 can=['I can say what was happening at a time in the past.','I can use was and were with ing.','I can use when and while to join two actions.'],
 desc='Was and were with ing: what was happening in the past, with when and while.',
 warm='What were you doing at eight o\'clock last night? Were you eating, reading or sleeping?',warm_ur='کل رات آٹھ بجے آپ کیا کر رہے تھے؟ کھا رہے تھے، پڑھ رہے تھے یا سو رہے تھے؟',
 words=[('sleeping','سو رہا','😴','The baby was sleeping.'),('reading','پڑھ رہا','📖','I was reading a story.'),('cooking','پکا رہا','🍳','Mama was cooking dinner.'),('running','دوڑ رہا','🏃','Ali was running in the park.'),('painting','رنگ کر رہا','🎨','They were painting a picture.'),('raining','بارش ہو رہی','🌧️','It was raining all night.')],
 learn='''<p>We use the past continuous for an action that was going on at a time in the past.</p>
<p class="epe-urdu">جو کام ماضی میں کسی وقت جاری تھا، اس کے لیے was یا were کے ساتھ ing لگاتے ہیں۔ جیسے: میں پڑھ رہا تھا۔</p>
<table><tr><th>Who</th><th>was / were</th><th>Verb + ing</th></tr>
<tr><td>I, he, she, it</td><td><strong>was</strong></td><td>reading</td></tr>
<tr><td>you, we, they</td><td><strong>were</strong></td><td>reading</td></tr></table>
<table><tr><th>Kind</th><th>Example</th></tr>
<tr><td>Yes</td><td>She was sleeping.</td></tr>
<tr><td>No</td><td>She was not (wasn't) sleeping.</td></tr>
<tr><td>Question</td><td>Was she sleeping?</td></tr></table>
<p><strong>A long action and a short action:</strong> I <strong>was reading</strong> when the phone <strong>rang</strong>. While I <strong>was reading</strong>, the phone <strong>rang</strong>.</p>
<p class="epe-urdu">لمبا کام: was یا were کے ساتھ ing۔ بیچ میں ہونے والا چھوٹا کام: سادہ ماضی، جیسے rang۔</p>''',
 dlg=[('Mama','Who broke the blue cup?'),('Ali','Not me! I was reading in my room.'),('Mama','What were you doing, Sara?'),('Sara','I was painting when I heard a noise.'),('Mama','And where was the cat?'),('Sara','The cat was running in the kitchen!'),('Ali','Look! She is hiding under the table.')],
 lis=[('What was Ali doing?',['reading','painting','cooking']),('What was Sara doing when she heard the noise?',['painting','sleeping','reading']),('Who was running in the kitchen?',['the cat','Ali','Mama'])],
 rt='The Night The Lights Went Out',rd='Last night at nine o\'clock, my family was at home. Baba was reading the newspaper, and Mama was cooking rice. My sisters were watching a cartoon. I was doing my homework. Outside, it was raining. Suddenly, the lights went out! While we were looking for a candle, my little sister laughed. She was wearing her shoes with the small lights, and they were shining in the dark.',
 rq=[('What was Baba doing?',['reading the newspaper','cooking rice','sleeping']),('What were the sisters doing?',['watching a cartoon','doing homework','looking for shoes']),('What was the weather like?',['It was raining.','It was sunny.','It was snowing.']),('What was shining in the dark?',["the little sister's shoes",'a candle','the moon'])],
 ch=['I [[*was / were]] reading at six o\'clock.','They [[*were / was]] playing cricket.','She was [[*sleeping / sleep / slept]] when I called.','We [[*weren\'t / wasn\'t]] watching TV.','[[*Were / Was]] you doing your homework?','I was walking home when it [[*started / was starting]] to rain.'],
 wr=['Ali was [[running]] in the park. (run)','They were [[swimming]] in the pool. (swim)','Mama [[was]] cooking dinner. (was / were)','We [[were]] painting a picture. (was / were)'],
 fix=[('They was playing in the garden.','They were playing in the garden.'),('I was read a book at nine o\'clock.',"I was reading a book at nine o'clock.")],
 build=['The baby was sleeping.','They were painting a picture.','I was reading when the phone rang.','It was raining all night.'],
 wt="What was your family doing at eight o'clock last night? Write four sentences.",wt_ur='کل رات آٹھ بجے آپ کے گھر والے کیا کر رہے تھے؟ چار جملے لکھیں۔',model="At eight o'clock last night, I was doing my homework. My mother was cooking. My brothers were playing a game. My grandmother was drinking tea.",
 say="At eight o'clock last night, I was ___. My ___ was ___.",home="Ask three people at home, \"What were you doing at five o'clock yesterday?\" Write three sentences.",home_ur="گھر میں تین لوگوں سے پوچھیں کہ کل پانچ بجے وہ کیا کر رہے تھے۔ تین جملے لکھیں۔",
 parent="بچے نے آج سیکھا کہ ماضی میں جاری کام کیسے بتاتے ہیں، جیسے I was reading۔ گھر میں 5 منٹ: پوچھیں: What were you doing at six o'clock? بچہ پورا جملہ بولے۔")
add(id=1155,level='a2',title='Past Perfect',topic='Grammar',order=107,ur_topic='ماضی بعید (Past Perfect)',
 can=['I can say which action happened first.','I can use had with the third form of the verb.','I can use before, after, already and when.'],
 desc='Had with the third form of the verb: showing which of two past actions happened first.',
 warm='Think about this morning. What did you do first? What did you do after that?',warm_ur='آج صبح کے بارے میں سوچیں۔ پہلے کیا کیا؟ اس کے بعد کیا کیا؟',
 words=[('train','ٹرین','🚆','The train had left.'),('ticket','ٹکٹ','','I had lost my ticket.'),('cake','کیک','🎂','They had eaten the cake.'),('door','دروازہ','🚪','He had closed the door.'),('breakfast','ناشتہ','🍳','She had finished her breakfast.'),('letter','خط','✉️','I had written a letter.')],
 learn='''<p>Two things happened in the past. We use <strong>had</strong> and the third form of the verb for the one that happened <strong>first</strong>.</p>
<p class="epe-urdu">ماضی میں دو کام ہوئے ہوں تو جو کام پہلے ہوا، اس کے لیے had اور فعل کی تیسری شکل استعمال کرتے ہیں۔ جیسے: ٹرین جا چکی تھی۔</p>
<table><tr><th>First</th><th>Second</th></tr>
<tr><td>The train <strong>had left</strong></td><td>when we <strong>arrived</strong>.</td></tr>
<tr><td>I <strong>had finished</strong> my homework</td><td>before I <strong>watched</strong> TV.</td></tr></table>
<table><tr><th>Kind</th><th>Example</th></tr>
<tr><td>Yes</td><td>She had eaten.</td></tr>
<tr><td>No</td><td>She had not (hadn't) eaten.</td></tr>
<tr><td>Question</td><td>Had she eaten?</td></tr></table>
<p><strong>had</strong> is the same for everyone: I had, she had, they had.</p>
<p class="epe-urdu">had سب کے ساتھ ایک جیسا رہتا ہے: I had، she had، they had۔</p>
<table><tr><th>Verb</th><th>Past</th><th>Third Form</th></tr>
<tr><td>eat</td><td>ate</td><td>eaten</td></tr><tr><td>go</td><td>went</td><td>gone</td></tr><tr><td>write</td><td>wrote</td><td>written</td></tr><tr><td>see</td><td>saw</td><td>seen</td></tr><tr><td>leave</td><td>left</td><td>left</td></tr></table>''',
 dlg=[('Hina','Why were you late for the party?'),('Omar','I missed the bus. It had left when I reached the stop.'),('Hina','Oh no! What did you do?'),('Omar','I walked. When I arrived, you had already cut the cake.'),('Hina','Yes, but I had saved a big piece for you.'),('Omar','You are a very good friend!')],
 lis=[('Why was Omar late?',['He missed the bus.','He was asleep.','He forgot the party.']),('What had Hina already done when Omar arrived?',['cut the cake','gone home','opened the gifts']),('What had Hina saved for Omar?',['a piece of cake','a gift','a seat'])],
 rt='The Empty Lunch Box',rd='At lunch time, Ali was very hungry. He opened his lunch box, but it was empty! He had left his sandwich at home. "Oh no! I had put it on the kitchen table," he thought. His friend Bilal had already eaten half of his lunch. He gave the other half to Ali. When Ali got home, the plate on the table was empty too. The cat had eaten his sandwich!',
 rq=[('Why was the lunch box empty?',['Ali had left his sandwich at home.','Bilal had eaten it.','Ali had lost it on the bus.']),('Where had Ali put the sandwich?',['on the kitchen table','in his school bag','on a chair']),('What had Bilal already done?',['eaten half of his lunch','gone home','made a sandwich']),('Who had eaten the sandwich?',['the cat','Ali','Bilal'])],
 ch=['The train had [[*left / leave / leaving]] when we arrived.','She [[*had / has]] finished her homework before dinner yesterday.','They had [[*eaten / ate / eat]] all the cake.','I was sad because I had [[*lost / lose / losing]] my ticket.','He hadn\'t [[*seen / saw / see]] the sea before that day.','I had brushed my teeth before I [[*went / had gone]] to bed.'],
 wr=['I had [[written]] a letter. (write)','She had [[gone]] home. (go)','We had [[eaten]] breakfast. (eat)','He had [[closed]] the door. (close)'],
 fix=[('When we arrived, the bus has left.','When we arrived, the bus had left.'),('She had ate her lunch.','She had eaten her lunch.')],
 build=['The train had left.','They had eaten all the cake.','She had already finished her breakfast.','I had lost my ticket.'],
 wt='Write about a day when something went wrong. Use had three times.',wt_ur='ایسے دن کے بارے میں لکھیں جب کوئی گڑبڑ ہوئی ہو۔ تین بار had استعمال کریں۔',model='Yesterday I was late for school. When I got up, my brother had already left. I had forgotten my bag, so I went back home. When I arrived, the first lesson had finished.',
 say='When I got home, my ___ had already ___.',home='Write three things that you had done before you slept last night.',home_ur='تین کام لکھیں جو آپ کل رات سونے سے پہلے کر چکے تھے۔',
 parent='بچے نے آج سیکھا کہ ماضی کے دو کاموں میں سے پہلے والا کام had کے ساتھ بتاتے ہیں۔ گھر میں 5 منٹ: پوچھیں: What had you done before you slept? بچہ جواب دے: I had brushed my teeth.')
add(id=1157,level='a2',title='Preposition',topic='Grammar',order=108,ur_topic='جگہ اور وقت بتانے والے الفاظ (Prepositions)',
 can=['I can say where things are: in, on, under, behind, between, next to.','I can use at, on and in with time.','I can describe a room.'],
 desc='Small words for place and time: in, on, under, behind, between, next to, at.',
 warm='Where is your school bag now? Is it on a chair, under a table or next to you?',warm_ur='آپ کا بیگ اس وقت کہاں ہے؟ کرسی پر، میز کے نیچے یا آپ کے ساتھ؟',
 words=[('box','ڈبہ','📦','The toys are in the box.'),('chair','کرسی','🪑','The cat is on the chair.'),('bed','بستر','🛏️','The ball is under the bed.'),('tree','درخت','🌳','Ali is behind the tree.'),('clock','گھڑی','⏰','The class starts at nine o\'clock.'),('calendar','کیلنڈر','📅','My birthday is in May.')],
 learn='''<p>A preposition is a small word. It tells us where something is, or when something happens.</p>
<p class="epe-urdu">یہ چھوٹے الفاظ بتاتے ہیں کہ چیز کہاں ہے یا کام کب ہوتا ہے۔</p>
<table><tr><th>Where</th><th>Urdu</th><th>Example</th></tr>
<tr><td><strong>in</strong></td><td>اندر</td><td>The toys are in the box.</td></tr>
<tr><td><strong>on</strong></td><td>اوپر</td><td>The cat is on the chair.</td></tr>
<tr><td><strong>under</strong></td><td>نیچے</td><td>The ball is under the bed.</td></tr>
<tr><td><strong>behind</strong></td><td>پیچھے</td><td>Ali is behind the tree.</td></tr>
<tr><td><strong>next to</strong></td><td>ساتھ</td><td>Sara is next to the door.</td></tr>
<tr><td><strong>between</strong></td><td>درمیان</td><td>The lamp is between the two beds.</td></tr></table>
<table><tr><th>When</th><th>Use It With</th><th>Example</th></tr>
<tr><td><strong>at</strong></td><td>clock times, night</td><td>at nine o'clock, at night</td></tr>
<tr><td><strong>on</strong></td><td>days and dates</td><td>on Monday, on 14 August</td></tr>
<tr><td><strong>in</strong></td><td>months, years, the morning</td><td>in May, in 2026, in the morning</td></tr></table>
<p class="epe-urdu">وقت کے لیے: گھڑی کے ساتھ at، دن اور تاریخ کے ساتھ on، مہینے اور سال کے ساتھ in۔</p>''',
 dlg=[('Bilal','Mama, where is my football?'),('Mama','Is it under your bed?'),('Bilal','No. My shoes are under the bed.'),('Mama','Look behind the door.'),('Bilal','It is not there. My match is at five o\'clock!'),('Mama','Wait. It is in the box, next to the chair.'),('Bilal','I found it! Thank you, Mama.')],
 lis=[('What is under the bed?',["Bilal's shoes",'the football','a box']),('When is the match?',["at five o'clock","at nine o'clock",'on Sunday']),('Where is the football?',['in the box','behind the door','under the bed'])],
 rt="Ayesha's Room",rd="This is Ayesha's room. Her bed is next to the window. There is a small lamp on the table, and her books are in a blue box under the table. Her slippers are behind the door. Between the bed and the table, there is a soft rug. On Sunday, Ayesha cleans her room. In the evening, she sits on the rug and reads. At nine o'clock, she goes to bed.",
 rq=[('Where is the bed?',['next to the window','behind the door','under the table']),('Where are the books?',['in a blue box','on the bed','on the rug']),('What is between the bed and the table?',['a rug','a lamp','a chair']),('When does Ayesha clean her room?',['on Sunday','on Friday',"at nine o'clock"])],
 ch=['The milk is [[*in / on]] the glass.','The plate is [[*on / in]] the table.','We have English class [[*on / at / in]] Monday.','My birthday is [[*in / on / at]] May.','I wake up [[*at / on / in]] seven o\'clock.','The boy is hiding [[*behind / between]] the tree.'],
 wr=["School starts [[at]] eight o'clock. (at / on / in)",'The cat is [[under]] the bed. (نیچے)','Sara sits [[between]] Hina and Ayesha. (درمیان)','Pakistan Day is [[on]] 23 March. (at / on / in)'],
 fix=[('My class is in Monday.','My class is on Monday.'),("I sleep on nine o'clock.","I sleep at nine o'clock.")],
 build=['The cat is on the chair.','My birthday is in May.','The ball is under the bed.','Ali is hiding behind the tree.'],
 wt='Describe your room. Use in, on, under and next to.',wt_ur='اپنے کمرے کے بارے میں لکھیں۔ in، on، under اور next to استعمال کریں۔',model='My bed is next to the door. My books are on the table. My shoes are under the bed. My toys are in a big box.',
 say='The ___ is next to the ___. The ___ is under the ___.',home='Hide a toy at home. Write five sentences about it: "It is not on the bed. It is not under the chair. It is ..."',home_ur='گھر میں ایک کھلونا چھپائیں اور اس کے بارے میں پانچ جملے لکھیں کہ وہ کہاں ہے اور کہاں نہیں ہے۔',
 parent='بچے نے آج in، on، under، behind، next to اور between سیکھے۔ گھر میں 5 منٹ: کوئی چیز چھپائیں اور بچہ پوچھے: Is it under the bed? Is it in the box?')
add(id=1170,level='a1',title="Lesson 01: How's the weather?",topic='',order=None,ur_topic='موسم کیسا ہے؟',
 can=["I can ask: How's the weather?","I can say: It's hot and sunny.",'I can ask: Where are you? What are you doing?'],desc='',
 warm="Look out of the window. How's the weather today?",warm_ur='کھڑکی سے باہر دیکھیں۔ آج موسم کیسا ہے؟',
 words=[('sunny','دھوپ والا','☀️',"It's sunny today."),('rainy','بارش والا','🌧️',"It's rainy in London."),('cloudy','بادلوں والا','☁️',"It's cloudy in Lahore."),('windy','ہوا والا','🌬️',"It's windy. Fly a kite!"),('snowy','برف والا','❄️',"It's snowy in Murree."),('hot','گرم','🥵',"It's hot in June."),('cold','ٹھنڈا','🥶',"It's cold in January.")],
 watch=True,
 learn='''<table><tr><th>Ask</th><th>Say</th></tr>
<tr><td>How's the weather?</td><td>It's hot and sunny.</td></tr>
<tr><td>Where are you?</td><td>I'm in Lahore.</td></tr>
<tr><td>What are you doing?</td><td>I'm flying a kite.</td></tr></table>
<p><strong>How's</strong> is short for How is. <strong>It's</strong> is short for It is.</p>
<p class="epe-urdu">How's یعنی How is۔ It's یعنی It is۔ موسم بتاتے وقت ہمیشہ It's سے شروع کریں۔</p>''',
 dlg=[('Ali','Hello, Sara! Where are you?'),('Sara',"Hi, Ali! I'm in Murree."),('Ali',"How's the weather in Murree?"),('Sara',"It's cold and snowy!"),('Ali','What are you doing?'),('Sara',"I'm making a snowman. How's the weather in Karachi?"),('Ali',"It's hot and sunny. I'm eating ice cream!")],
 lis=[('Where is Sara?',['in Murree','in Karachi','in Lahore']),("How's the weather in Murree?",['cold and snowy','hot and sunny','windy']),('What is Ali doing?',['eating ice cream','making a snowman','flying a kite'])],
 rt='The Weather Report',rd="Good morning! This is the weather report. It's sunny in Karachi. It's cloudy in Lahore. It's rainy in Islamabad, so take your umbrella. It's cold and snowy in Murree. Put on a warm coat and a hat. Have a nice day!",
 rq=[("How's the weather in Karachi?",['sunny','rainy','snowy']),("How's the weather in Lahore?",['cloudy','sunny','windy']),('Where do you need an umbrella?',['in Islamabad','in Karachi','in Murree']),('What do you wear in Murree?',['a warm coat','sunglasses','a T-shirt'])],
 ch=["Look at the sun! It's [[*sunny / snowy / rainy]].","I need my umbrella. It's [[*rainy / sunny / hot]].","It's [[*windy / hot]]. Fly your kite!","In December it is [[*cold / hot]] in Murree.","[[*How's / What's / Who's]] the weather? It's cloudy."],
 wr=["It's [[sunny]] today. (دھوپ والا)","It's [[rainy]] in London. (بارش والا)","It's [[cold]] in January. (ٹھنڈا)"],
 order_words=[("weather / Japan / in / how's / the","How's the weather in Japan?"),('you / what / doing / are','What are you doing?'),("hot / it's / and / sunny","It's hot and sunny."),("Argentina / I'm / in","I'm in Argentina."),('are / you / where','Where are you?')],
 build=["How's the weather in Japan?","It's hot and sunny.","I'm in Argentina.",'What are you doing?'],
 wt='Write three sentences about the weather in your city today.',wt_ur='آج اپنے شہر کے موسم کے بارے میں تین جملے لکھیں۔',model="I'm in Lahore. It's cloudy and windy today. I'm flying a kite.",
 say="I'm in ___. It's ___ and ___.",home='Draw the weather for three days. Write one sentence under each picture: "On Monday, it\'s sunny."',home_ur='تین دن کا موسم بنائیں اور ہر تصویر کے نیچے ایک جملہ لکھیں۔',
 parent="بچے نے آج موسم کے بارے میں بات کرنا سیکھا۔ گھر میں 5 منٹ: روز صبح پوچھیں: How's the weather today? بچہ جواب دے: It's sunny.")
add(id=2481,level='a1',title='Lesson: What can you do?',topic='',order=None,ur_topic='آپ کیا کر سکتے ہیں؟',
 can=['I can ask: What can you do?','I can say: I can swim.',"I can say: I can't sing."],desc='',
 warm='Can you swim? Can you ride a bike? Show your teacher one thing you can do.',warm_ur='کیا آپ تیر سکتے ہیں؟ کیا آپ سائیکل چلا سکتے ہیں؟ ٹیچر کو ایک کام کر کے دکھائیں۔',
 words=[('sing','گانا','🎤','I can sing a song.'),('swim','تیرنا','🏊','Ali can swim fast.'),('run','دوڑنا','🏃','We can run in the park.'),('draw','تصویر بنانا','🎨','Sara can draw a cat.'),('cook','پکانا','🍳','My mother can cook rice.'),('ride a bike','سائیکل چلانا','🚴',"I can't ride a bike."),('play the trumpet','ٹرمپٹ بجانا','','Tim can play the trumpet.')],
 learn='''<p>We use <strong>can</strong> for things we know how to do. We use <strong>can't</strong> for things we don't know how to do.</p>
<p class="epe-urdu">جو کام ہم کر سکتے ہیں اس کے لیے can، اور جو نہیں کر سکتے اس کے لیے can't استعمال کرتے ہیں۔</p>
<table><tr><th>Kind</th><th>Example</th></tr>
<tr><td>Yes</td><td>I <strong>can</strong> swim. She <strong>can</strong> swim.</td></tr>
<tr><td>No</td><td>I <strong>can't</strong> swim. She <strong>can't</strong> swim.</td></tr>
<tr><td>Question</td><td><strong>Can</strong> you swim?</td></tr>
<tr><td>Short reply</td><td>Yes, I <strong>can</strong>. No, I <strong>can't</strong>.</td></tr></table>
<p><strong>Remember:</strong> after can, the verb never takes s. We say "She can swim", not "She can swims".</p>
<p class="epe-urdu">یاد رکھیں: can کے بعد فعل سادہ رہتا ہے۔ اس کے ساتھ s نہیں لگتا۔</p>''',
 dlg=[('Sara','Hi, Ali! What can you do?'),('Ali','I can swim and I can ride a bike.'),('Sara','Can you sing?'),('Ali',"No, I can't sing. Can you?"),('Sara','Yes, I can. I can draw too.'),('Ali','Listen! What is Tim doing?'),('Sara','He is playing the trumpet!')],
 lis=[('What can Ali do?',['swim and ride a bike','sing and draw','cook']),('Can Ali sing?',["No, he can't.",'Yes, he can.']),('What is Tim doing?',['playing the trumpet','riding a bike','drawing a cat'])],
 rt='The Class Show',rd="Today is the class show. Hina can sing. She sings a song about the rain. Bilal can't sing, but he can draw. He draws a big elephant. Omar can run very fast. Tim can play the trumpet, and it is very loud! The teacher can cook, so she brings a cake. Everyone can do something!",
 rq=[('What can Hina do?',['sing','swim','cook']),("What can't Bilal do?",['sing','draw']),('What does Bilal draw?',['an elephant','a cake','a trumpet']),('Who can play the trumpet?',['Tim','Omar','the teacher'])],
 ch=['A fish can [[*swim / sing / cook]].','She can [[*draw / draws]] a cat.',"I am a baby. I [[*can't / can]] ride a bike.",'[[*Can / Do / Is]] you swim? Yes, I can.',"Can you cook? No, I [[*can't / don't / am not]]."],
 wr=['Ali can [[swim]] in the pool. (تیرنا)','Hina can [[sing]] a song. (گانا)','I can [[draw]] a picture. (تصویر بنانا)'],
 fix=[('She can swims.','She can swim.')],
 order_words=[('what / do / you / can','What can you do?'),("can't / what / you / do","What can't you do?"),('can / I / trumpet / play / the','I can play the trumpet.'),("sing / I / can't","I can't sing."),('Tim / is / what / doing','What is Tim doing?')],
 build=['What can you do?','I can play the trumpet.',"I can't sing.",'What is Tim doing?'],
 wt="Write two things you can do and two things you can't do.",wt_ur='دو کام لکھیں جو آپ کر سکتے ہیں اور دو جو آپ نہیں کر سکتے۔',model="I can run fast. I can draw a cat. I can't cook. I can't ride a bike.",
 say="I can ___ and I can ___. I can't ___.",home='Ask three people at home, "What can you do?" Write one sentence about each person: "My sister can draw."',home_ur='گھر میں تین لوگوں سے پوچھیں: What can you do? ہر ایک کے بارے میں ایک جملہ لکھیں۔',
 parent="بچے نے آج can اور can't سیکھا، یعنی کون سا کام کر سکتے ہیں اور کون سا نہیں۔ گھر میں 5 منٹ: پوچھیں: Can you swim? Can you cook? بچہ جواب دے: Yes, I can. یا No, I can't.")
