# The lessons that were empty (30 Dec 2026). Built by build.py. "ur" = the Urdu line under the English one.
L=[]
def add(**k): L.append(k)
add(id=1150,level='a2',title='Noun',topic='Grammar',order=101,ur_topic='اسم (Noun)',
 can=['I can find the nouns in a sentence.','I can write names with a capital letter.','I can make plural nouns: books, boxes, babies, children.'],
 desc='Naming words: people, animals, places and things, capital letters for names, and plural nouns.',
 warm='Look around you. Say the names of five things you can see.',warm_ur='اپنے ارد گرد دیکھیں۔ پانچ چیزوں کے نام انگریزی میں بتائیں۔',
 words=[('teacher','استاد','🧑‍🏫','The teacher opens the door.'),('hospital','ہسپتال','🏥','My aunt works in a hospital.'),('bicycle','سائیکل','🚲','Bilal has a new bicycle.'),('elephant','ہاتھی','🐘','The elephant is drinking water.'),('book','کتاب','📖','This book is about space.'),('baby','چھوٹا بچہ','👶','The baby is sleeping.')],
 learn='''<p>A noun is a naming word. It is the name of a person, an animal, a place or a thing.</p>
<p class="epe-urdu">اسم (Noun) کسی شخص، جانور، جگہ یا چیز کے نام کو کہتے ہیں۔</p>
<table><tr><th>Person</th><th>Animal</th><th>Place</th><th>Thing</th></tr>
<tr><td>teacher, Sara</td><td>elephant, cat</td><td>hospital, Lahore</td><td>book, bicycle</td></tr></table>
<p><strong>Names start with a capital letter:</strong> Sara, Lahore, Pakistan, Monday.</p>
<p class="epe-urdu">خاص ناموں کا پہلا حرف ہمیشہ بڑا (Capital) ہوتا ہے۔</p>
<table><tr><th>One</th><th>More Than One</th><th>Rule</th></tr>
<tr><td>book</td><td>books</td><td>add s</td></tr>
<tr><td>box</td><td>boxes</td><td>after s, x, ch, sh add es</td></tr>
<tr><td>baby</td><td>babies</td><td>y becomes ies</td></tr>
<tr><td>child</td><td>children</td><td>a new word: learn it</td></tr></table>
<p class="epe-urdu">ایک سے زیادہ چیزیں ہوں تو اکثر آخر میں s لگتا ہے۔ کچھ الفاظ بدل جاتے ہیں، جیسے child سے children۔</p>''',
 dlg=[('Hina','What is in your bag, Bilal?'),('Bilal','Two books, three pencils and a lunch box.'),('Hina','Is that a ball?'),('Bilal','No, it is an orange. It is for my teacher.'),('Hina','That is kind. Where is your teacher?'),('Bilal','She is in the library with the children.')],
 lis=[('How many books does Bilal have?',['two','three','one']),('Who is the orange for?',["Bilal's teacher","Hina","Bilal's sister"]),('Where is the teacher?',['in the library','in the park','at the hospital'])],
 rt='A Day At The Zoo',rd='On Sunday, Sara went to the zoo in Lahore with her family. She saw two elephants, a tall giraffe and many monkeys. Her brother liked the monkeys because they were eating bananas. Sara had a camera and took ten photos. At four o\'clock, the family sat under a tree and ate sandwiches.',
 rq=[('Where is the zoo?',['in Lahore','in Karachi','in Multan']),('How many elephants did Sara see?',['two','four','ten']),('What were the monkeys eating?',['bananas','sandwiches','apples']),('Which word is a noun?',['camera','tall','ate'])],
 ch=['The [[*elephant / drink / slowly]] is very big. (Find the noun.)','My friend lives in [[*Karachi / karachi]].','There are three [[*boxes / boxs / box]] on the table.','Two [[*babies / babys / baby]] are sleeping.','The [[*children / childs / childrens]] are playing in the park.'],
 wr=['I have four [[books]]. (book)','She has two [[watches]]. (watch)','There are five [[cities]] on the map. (city)','Many [[children]] like football. (child)'],
 fix=[('My brother has two cat.','My brother has two cats.'),('We went to murree in June.','We went to Murree in June.')],
 build=['The teacher opens the door.','Two babies are sleeping.','Sara lives in Lahore.','The children are in the library.'],
 wt='Write about your room. Use five nouns. Use two plural nouns.',wt_ur='اپنے کمرے کے بارے میں لکھیں۔ پانچ اسم استعمال کریں، جن میں سے دو جمع ہوں۔',model='This is my room. There is a bed and a big window. I have two chairs and many books. My bag is on the table.',
 say='In my bag, I have ___, ___ and ___.',home='Write ten nouns you can see at home: three people, three rooms and four things.',home_ur='گھر میں نظر آنے والے دس اسم لکھیں: تین لوگ، تین کمرے اور چار چیزیں۔',
 parent='بچے نے آج اسم (Noun) سیکھا، یعنی لوگوں، جانوروں، جگہوں اور چیزوں کے نام۔ گھر میں 5 منٹ: باری باری کمرے کی چیزوں کے انگریزی نام بتائیں۔')
add(id=1151,level='a2',title='Adjective',topic='Grammar',order=102,ur_topic='صفت (Adjective)',
 can=['I can use adjectives to describe people and things.','I can put an adjective in the right place.','I can say the opposite: hot and cold, clean and dirty.'],
 desc='Describing words: where they go in a sentence, and common opposites.',
 warm='Think of an elephant. Is it big or small? Is it fast or slow?',warm_ur='ہاتھی کے بارے میں سوچیں۔ وہ بڑا ہے یا چھوٹا؟ تیز ہے یا آہستہ؟',
 words=[('hot','گرم','🥵','The tea is hot.'),('cold','ٹھنڈا','🥶','The water is cold.'),('happy','خوش','😊','Ayesha is happy today.'),('sad','اداس','😢','The boy is sad.'),('fast','تیز','🐴','A horse is a fast animal.'),('slow','آہستہ','🐢','A tortoise is a slow animal.')],
 learn='''<p>An adjective is a describing word. It tells us more about a noun.</p>
<p class="epe-urdu">صفت (Adjective) اسم کے بارے میں بتاتی ہے کہ وہ کیسا ہے: بڑا، چھوٹا، گرم، ٹھنڈا۔</p>
<table><tr><th>Place</th><th>Example</th></tr>
<tr><td>before the noun</td><td>a <strong>red</strong> car, an <strong>old</strong> house</td></tr>
<tr><td>after am, is, are</td><td>The car is <strong>red</strong>. The houses are <strong>old</strong>.</td></tr></table>
<p class="epe-urdu">صفت اسم سے پہلے آتی ہے، یا پھر am، is، are کے بعد۔</p>
<p><strong>Remember:</strong> an adjective never takes s. We say "two red cars", not "two reds cars".</p>
<p class="epe-urdu">یاد رکھیں: صفت کے ساتھ جمع کا s کبھی نہیں لگتا۔</p>
<table><tr><th>Word</th><th>Opposite</th></tr>
<tr><td>hot</td><td>cold</td></tr><tr><td>happy</td><td>sad</td></tr><tr><td>fast</td><td>slow</td></tr><tr><td>clean</td><td>dirty</td></tr><tr><td>new</td><td>old</td></tr></table>''',
 dlg=[('Sara','I lost my bag at school.'),('Ali','What does it look like?'),('Sara','It is a small blue bag.'),('Ali','Is it new or old?'),('Sara','It is new. It has a white star on it.'),('Ali','Look! It is under the green chair.'),('Sara','Thank you, Ali! I am so happy.')],
 lis=[('What colour is the bag?',['blue','green','white']),('Is the bag new or old?',['new','old']),('Where is the bag?',['under the green chair','on the blue table','in the white car'])],
 rt='Our New Kitten',rd='We have a new kitten. Her name is Snowy because she is white. She has a long tail and big green eyes. Snowy is small, but she is very fast. In the morning she is hungry, so I give her warm milk. At night she is sleepy, and she sleeps in a soft basket near my bed.',
 rq=[('What colour is the kitten?',['white','black','brown']),('What colour are her eyes?',['green','blue','white']),('How is Snowy in the morning?',['hungry','sad','sleepy']),('Which word is an adjective?',['soft','basket','sleeps'])],
 ch=['The soup is very [[*hot / fire / cook]]. Be careful!','I have two [[*red / reds]] pens.','She lives in [[*an old house / a house old]].','My shoes are [[*dirty / dirt / dirtily]]. I must wash them.','A tortoise is [[*slow / fast]].'],
 wr=['The opposite of happy is [[sad]].','The opposite of clean is [[dirty]].','The opposite of new is [[old]].','Ice is very [[cold]]. (ٹھنڈا)'],
 fix=[('I have a bag blue.','I have a blue bag.'),('They are three talls boys.','They are three tall boys.')],
 build=['I have a small blue bag.','The tea is very hot.','A horse is a fast animal.','She has big green eyes.'],
 wt='Describe your favourite toy or thing. Use four adjectives.',wt_ur='اپنے پسندیدہ کھلونے یا چیز کے بارے میں لکھیں۔ چار صفات استعمال کریں۔',model='My favourite thing is my bicycle. It is a big red bicycle. It is new and very fast. I am happy when I ride it.',
 say='I have a ___ ___. It is ___ and ___.',home='Choose five things at home. Write one adjective for each thing: a soft bed, a round clock.',home_ur='گھر کی پانچ چیزیں چنیں اور ہر چیز کے ساتھ ایک صفت لکھیں، جیسے a soft bed۔',
 parent='بچے نے آج صفت (Adjective) سیکھی، یعنی چیزیں کیسی ہیں۔ گھر میں 5 منٹ: کوئی چیز دکھائیں اور پوچھیں: Is it big or small? Is it new or old?')
add(id=1152,level='a2',title='Possessive Pronouns: My And Mine',old='Possessives Pronoun',topic='Grammar',order=104,ur_topic='میرا، تمہارا، اس کا (My And Mine)',
 can=['I can use my, your, his, her, our and their before a noun.','I can use mine, yours, his, hers, ours and theirs without a noun.','I can say who something belongs to.'],
 desc='My and mine, your and yours, her and hers: saying who something belongs to.',
 warm='Hold up your pencil and say: "This is my pencil." Now point to your teacher\'s pencil. What can you say?',warm_ur='اپنی پنسل اٹھا کر کہیں: This is my pencil۔ اب ٹیچر کی پنسل کے لیے کیا کہیں گے؟',
 words=[('pencil','پنسل','✏️','This pencil is mine.'),('umbrella','چھتری','☂️','The red umbrella is hers.'),('football','فٹ بال','⚽','Is this football yours?'),('cat','بلی','🐱','That cat is ours.'),('car','گاڑی','🚗','The blue car is theirs.'),('watch','گھڑی','⌚','This watch is his.')],
 learn='''<p>We use these words to say who something belongs to.</p>
<p class="epe-urdu">یہ الفاظ بتاتے ہیں کہ چیز کس کی ہے۔</p>
<table><tr><th>Before A Noun</th><th>Without A Noun</th><th>Urdu</th></tr>
<tr><td><strong>my</strong> book</td><td>It is <strong>mine</strong>.</td><td>میرا</td></tr>
<tr><td><strong>your</strong> book</td><td>It is <strong>yours</strong>.</td><td>تمہارا</td></tr>
<tr><td><strong>his</strong> book</td><td>It is <strong>his</strong>.</td><td>اس کا (لڑکا)</td></tr>
<tr><td><strong>her</strong> book</td><td>It is <strong>hers</strong>.</td><td>اس کا (لڑکی)</td></tr>
<tr><td><strong>our</strong> book</td><td>It is <strong>ours</strong>.</td><td>ہمارا</td></tr>
<tr><td><strong>their</strong> book</td><td>It is <strong>theirs</strong>.</td><td>ان کا</td></tr></table>
<p><strong>Remember:</strong> after mine, yours, hers, ours and theirs there is no noun. We say "It is my bag" or "It is mine", not "It is mine bag".</p>
<p class="epe-urdu">یاد رکھیں: mine، yours، hers، ours اور theirs کے بعد چیز کا نام نہیں آتا۔</p>''',
 dlg=[('Teacher','There are two bags here. Ayesha, is this bag yours?'),('Ayesha','No, it is not mine. My bag is pink.'),('Teacher','Is it Hina\'s?'),('Ayesha','Yes, it is hers. Her name is inside.'),('Teacher','And the black bag?'),('Ayesha','That is Bilal\'s. The football is his too.')],
 lis=[('What colour is Ayesha\'s bag?',['pink','black','blue']),('Whose name is inside the bag?',["Hina's","Ayesha's","Bilal's"]),('Who has a football?',['Bilal','Hina','Ayesha'])],
 rt='Our Picnic Bags',rd='Today our class is going on a picnic. All the bags are on the bus. My bag is small and yellow. The big green bag is Omar\'s, and his lunch is inside it. Hina has a blue bag, and the blue umbrella is hers too. Two boys ask, "Where are our bags?" The teacher smiles and says, "Yours are at the back!"',
 rq=[('Where are the bags?',['on the bus','in the classroom','under a tree']),('Whose bag is big and green?',["Omar's","Hina's","the teacher's"]),('What does Hina have too?',['a blue umbrella','a yellow bag','a football']),('"Yours are at the back." What does "yours" mean here?',['your bags','your lunch','your seats'])],
 ch=['This is [[*my / mine]] pencil.','This pencil is [[*mine / my]].','Is this umbrella [[*yours / your]]?','Sara lost [[*her / hers]] watch.','We love our cat. The cat is [[*ours / our]].','The blue car is [[*theirs / their]].'],
 wr=['It is my book. It is [[mine]].','It is her bag. It is [[hers]].','It is our house. It is [[ours]].','It is their ball. It is [[theirs]].'],
 fix=[('This is mine bag.','This is my bag.'),('The red pen is her.','The red pen is hers.')],
 build=['The red umbrella is hers.','This is my new football.','Their car is very old.','That small cat is ours.'],
 wt='Write four sentences about things at home. Use my, mine, her or his, and ours.',wt_ur='گھر کی چیزوں کے بارے میں چار جملے لکھیں۔ my، mine، her یا his، اور ours استعمال کریں۔',model='This is my bed. The blue pillow is mine. My sister has a doll, and her doll is on the chair. The big TV is ours.',
 say='This is my ___. It is mine. That is her ___. It is hers.',home='Pick six things at home. Say and write who they belong to: "This cup is mine. That cup is hers."',home_ur='گھر کی چھ چیزیں چنیں اور لکھیں کہ وہ کس کی ہیں۔',
 parent='بچے نے آج my اور mine جیسے الفاظ سیکھے، جو بتاتے ہیں کہ چیز کس کی ہے۔ گھر میں 5 منٹ: چیزیں اٹھا کر پوچھیں: Is this yours? بچہ جواب دے: Yes, it is mine. یا No, it is hers.')
add(id=1153,level='a2',title='More about Adjectives',topic='Grammar',order=103,ur_topic='صفت کے بارے میں مزید (More About Adjectives)',
 can=['I can put two adjectives in the right order.','I can use bored and boring, excited and exciting.','I can describe a person, a thing and a feeling.'],
 desc='The order of adjectives (a beautiful big red kite) and words like bored and boring.',
 warm='Say one sentence about a kite. Now say it again with two adjectives.',warm_ur='پتنگ کے بارے میں ایک جملہ بولیں۔ اب وہی جملہ دو صفات کے ساتھ بولیں۔',
 words=[('kite','پتنگ','🪁','It is a beautiful big kite.'),('bored','بور، اکتایا ہوا','🥱','I am bored. I have nothing to do.'),('excited','پرجوش','🤩','We are excited about the trip.'),('tired','تھکا ہوا','😴','Dad is tired after work.'),('surprised','حیران','😮','She was surprised by the gift.'),('scared','ڈرا ہوا','😨','The kitten is scared of dogs.')],
 learn='''<p><strong>1. Two or three adjectives.</strong> Use this order: what you think, size, colour, then the noun.</p>
<p class="epe-urdu">ایک سے زیادہ صفات ہوں تو ترتیب یہ ہے: رائے، سائز، رنگ، پھر چیز کا نام۔</p>
<table><tr><th>What You Think</th><th>Size</th><th>Colour</th><th>Noun</th></tr>
<tr><td>a beautiful</td><td>big</td><td>red</td><td>kite</td></tr>
<tr><td>a lovely</td><td>small</td><td>white</td><td>cat</td></tr></table>
<p><strong>2. Feelings and things.</strong> Words with <strong>ed</strong> tell us how a person feels. Words with <strong>ing</strong> tell us what a thing is like.</p>
<p class="epe-urdu">آخر میں ed ہو تو انسان کا احساس بتاتا ہے۔ آخر میں ing ہو تو چیز کے بارے میں بتاتا ہے کہ وہ کیسی ہے۔</p>
<table><tr><th>How I Feel</th><th>What The Thing Is Like</th></tr>
<tr><td>I am <strong>bored</strong>.</td><td>The film is <strong>boring</strong>.</td></tr>
<tr><td>I am <strong>excited</strong>.</td><td>The match is <strong>exciting</strong>.</td></tr>
<tr><td>I am <strong>tired</strong>.</td><td>The long walk is <strong>tiring</strong>.</td></tr></table>''',
 dlg=[('Omar','Did you watch the match yesterday?'),('Hina','Yes! It was very exciting.'),('Omar','I was so excited that I jumped on my bed.'),('Hina','My little brother was bored. He fell asleep.'),('Omar','Look at my new shirt. My uncle gave it to me.'),('Hina','Wow! It is a beautiful green shirt.')],
 lis=[('What did Hina think of the match?',['It was exciting.','It was boring.','It was tiring.']),('How did Hina\'s brother feel?',['bored','excited','scared']),('What did Omar\'s uncle give him?',['a green shirt','a red kite','a small bed'])],
 rt='The Kite Day',rd='Last Friday, Ali went to the park with his cousins. He had a beautiful big yellow kite. At first there was no wind, and the children were bored. Then a strong wind came, and Ali was excited. His kite went up and up! It was an exciting afternoon. In the evening they walked home. The long walk was tiring, and Ali was tired but happy.',
 rq=[('What was Ali\'s kite like?',['beautiful, big and yellow','small, old and red','long and green']),('Why were the children bored at first?',['There was no wind.','It was dark.','The park was small.']),('How did Ali feel when the wind came?',['excited','bored','sad']),('What was tiring?',['the long walk','the kite','the wind'])],
 ch=['It is a [[*beautiful big red / red big beautiful]] kite.','She has a [[*small white / white small]] cat.','The film was [[*boring / bored]].','I was [[*bored / boring]] because the film was too long.','We are [[*excited / exciting]] about the school trip.','The story was very [[*exciting / excited]].'],
 wr=['I worked all day. I am [[tired]]. (tired / tiring)','It was a [[tiring]] day. (tired / tiring)','It was a [[surprising]] gift. (surprised / surprising)','She was [[surprised]] to see me. (surprised / surprising)'],
 fix=[('I am very boring today. I have nothing to do.','I am very bored today. I have nothing to do.'),('He has a black big dog.','He has a big black dog.')],
 build=['It is a beautiful big red kite.','The match was very exciting.','I was bored at home.','She has a small white cat.'],
 wt='Write about a day you remember. How did you feel? What was exciting or boring? Use two adjectives together one time.',wt_ur='کسی یادگار دن کے بارے میں لکھیں۔ آپ کو کیسا لگا؟ کیا چیز دلچسپ یا بور تھی؟ ایک جگہ دو صفات اکٹھی استعمال کریں۔',model='Last week we went to a farm. I was excited because I saw a lovely small brown horse. The long drive was boring, but the farm was interesting. In the evening I was tired and happy.',
 say='I was excited because ___. The ___ was exciting.',home='Draw one thing you love. Write a sentence with two adjectives under it. Then write one sentence with bored and one with boring.',home_ur='اپنی پسند کی ایک چیز بنائیں اور نیچے دو صفات والا جملہ لکھیں۔ پھر ایک جملہ bored کے ساتھ اور ایک boring کے ساتھ لکھیں۔',
 parent='بچے نے آج دو صفات کو صحیح ترتیب میں بولنا اور bored / boring کا فرق سیکھا۔ گھر میں 5 منٹ: پوچھیں: Are you tired? Was your day boring or exciting?')
add(id=1158,level='a2',title='Possessive Pronouns: Whose Is It?',old='Possessive Pronouns',topic='Grammar',order=105,ur_topic='یہ کس کا ہے؟ (Whose Is It?)',
 can=["I can ask: Whose is it?","I can use 's with a name: Sara's bag.","I can reply with mine, yours, his, hers, ours and theirs."],
 desc="Asking Whose is it?, using 's with names, and replying with mine, yours, his and hers.",
 warm='You find a watch in the classroom. What question can you ask your friends?',warm_ur='آپ کو کلاس میں ایک گھڑی ملتی ہے۔ آپ دوستوں سے کیا سوال پوچھیں گے؟',
 words=[('hat','ٹوپی','🎩','Whose hat is this?'),('glasses','عینک','','Are these glasses yours?'),('violin','وائلن','🎻',"It is Omar's violin."),('phone','فون','📱','This phone is hers.'),('shoes','جوتے','👟','Whose shoes are these?'),('gift','تحفہ','🎁','The big gift is ours.')],
 learn='''<p>We ask <strong>Whose</strong> when we want to know who something belongs to.</p>
<p class="epe-urdu">جب پوچھنا ہو کہ چیز کس کی ہے تو Whose استعمال کرتے ہیں۔</p>
<table><tr><th>Question</th><th>With A Name</th><th>Short Reply</th></tr>
<tr><td>Whose hat is this?</td><td>It is Ali's hat.</td><td>It is his.</td></tr>
<tr><td>Whose phone is that?</td><td>It is Sara's phone.</td><td>It is hers.</td></tr>
<tr><td>Whose shoes are these?</td><td>They are my shoes.</td><td>They are mine.</td></tr></table>
<p><strong>One person:</strong> add 's. Sara's bag, my brother's room.</p>
<p class="epe-urdu">ایک شخص کے نام کے بعد 's لگائیں: Sara's bag یعنی سارہ کا بیگ۔</p>
<p><strong>Be careful:</strong> "Whose bag is this?" asks who it belongs to. "Who's" is short for "Who is": Who's at the door?</p>
<p class="epe-urdu">دھیان دیں: Whose کا مطلب ہے کس کا، اور Who's کا مطلب ہے کون ہے۔</p>''',
 dlg=[('Mama','Whose shoes are these on the stairs?'),('Bilal','They are not mine. Mine are in my room.'),('Mama','Are they Sara\'s?'),('Bilal','No, hers are white. These are black.'),('Baba','Oh, sorry! They are mine.'),('Mama','And whose glasses are these on your head?'),('Baba','Mine too! I looked for them all morning.')],
 lis=[('Where are the shoes?',['on the stairs','in the car','under the bed']),('What colour are Sara\'s shoes?',['white','black','red']),('Whose shoes are on the stairs?',["Baba's","Bilal's","Sara's"]),('Where are the glasses?',["on Baba's head",'in the kitchen','on the stairs'])],
 rt='The Lost And Found Box',rd='There is a big box near the school office. It is the lost and found box. Today Miss Hina opens it. "Whose hat is this?" she asks. "It is mine!" says Omar. Then she finds a phone. "I think it is Sara\'s," says Ali. "Hers has a red cover." At the bottom there is an old violin. "Whose violin is this?" Nobody knows. "Then it is ours!" says Miss Hina, and she puts it in the music room.',
 rq=[('Where is the box?',['near the school office','in the music room','at the bus stop']),('Whose hat is it?',["Omar's","Ali's","Sara's"]),('How does Ali know the phone is Sara\'s?',['It has a red cover.','It is old.','Her name is on it.']),('Where does Miss Hina put the violin?',['in the music room','in the box','in the office'])],
 ch=["[[*Whose / Who's]] hat is this?","[[*Who's / Whose]] at the door?","This is [[*Sara's / Sara]] phone.","That violin belongs to Omar. It is [[*his / hers]].","These shoes belong to us. They are [[*ours / our]].","My [[*brother's / brothers]] room is very clean."],
 wr=['This phone belongs to Sara. It is [[hers]].','This gift belongs to me. It is [[mine]].','That car belongs to them. It is [[theirs]].','[[Whose]] glasses are these? They are Baba\'s.'],
 fix=[('This is Ali hat.',"This is Ali's hat."),("Who's bag is this?",'Whose bag is this?')],
 build=['Whose hat is this?',"It is Omar's violin.",'These black shoes are mine.','Are these glasses yours?'],
 wt="Three things are in the lost and found box. Write whose they are. Use 's one time, and hers, his or mine.",wt_ur="گمشدہ چیزوں کے ڈبے میں تین چیزیں ہیں۔ لکھیں کہ وہ کس کی ہیں۔ ایک جگہ 's اور باقی جگہ hers، his یا mine استعمال کریں۔",model="There is a blue bottle in the box. It is Hina's bottle. The red hat is Ali's. The small book is mine.",
 say='Whose ___ is this? It is ___.',home='Put five family things on a table. Ask your family, "Whose is it?" Write the replies.',home_ur='گھر والوں کی پانچ چیزیں میز پر رکھیں۔ پوچھیں: Whose is it? اور جواب لکھیں۔',
 parent="بچے نے آج Whose (کس کا) اور 's کا استعمال سیکھا۔ گھر میں 5 منٹ: کوئی چیز اٹھا کر پوچھیں: Whose is it? بچہ جواب دے: It is Mama's. یا It is mine.")
