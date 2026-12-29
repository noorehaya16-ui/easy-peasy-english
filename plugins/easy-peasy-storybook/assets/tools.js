/* Easy Peasy Story Book: sentence builder, link words, better words, rhymes, ideas, examples and writing checks. */
(function () {
'use strict';
var T = window.EPSB_TOOLS = {};

/* ---------- Sentence Builder. l = first level it is offered at, n = name, h = when to use it.
   {a|b|c} = choices, {} = own words, [[a]] = a or an, chosen by the app. ---------- */
function p(l, n, h, t) { return { l: l, n: n, h: h, t: t }; }
T.patterns = [
p('PreA1', 'This Is', 'Show a person or a thing.', 'This is {my|a|the} {cat|house|friend|ball|mother|tree}.'),
p('PreA1', 'It Is + Colour', 'Say the colour or the size.', 'It is {big|small|red|blue|green|yellow}.'),
p('PreA1', 'I Can See', 'Look at your picture.', 'I can see {a|the} {bird|star|car|boat|flower|moon}.'),
p('PreA1', 'I Like', 'Say what you like.', 'I like {apples|cats|my school|my family|the sun}.'),
p('PreA1', 'Where Is It?', 'Say the place.', 'The {cat|ball|bird|boy} is {in|on|under|near} the {box|tree|bed|table}.'),
p('PreA1', 'I Can', 'Say what somebody can do.', '{I|He|She} can {run|jump|sing|swim|draw}.'),
p('A1', 'There Is, There Are', 'Tell the reader what is in the place.', 'There is [[a]] {big|small|old|beautiful} {tree|house|river|shop} near the {school|park|road|sea}.'),
p('A1', 'Because', 'Give a reason.', '{He|She|I} was {happy|sad|tired|hungry|scared} because {}.'),
p('A1', 'But', 'Join two different ideas.', 'The {boy|girl|dog|king} was {small|poor|young|old}, but {he|she|it} was {brave|clever|kind|strong}.'),
p('A1', 'Looks And Clothes', 'Describe a person.', '{He|She} has {long|short|curly|black|brown} hair and {big|small|kind|bright} eyes.'),
p('A1', 'Every Day', 'Say what somebody does again and again.', 'Every {morning|evening|day|Friday}, {he|she} {goes to school|helps at home|plays outside|reads a book}.'),
p('A1', 'As ... As', 'Compare two things.', '{He|She|It} was as {brave|fast|quiet|strong|small} as [[a]] {lion|horse|mouse|elephant|ant}.'),
p('A2', 'When', 'Say what happened at the same time.', 'When {I|he|she|they} {opened the door|looked up|came home|heard the noise}, {}.'),
p('A2', 'Was Doing + When', 'A long action, then a sudden one.', '{He|She|I} was {walking home|reading|sleeping|cooking} when {somebody knocked|the lights went out|it started to rain|the phone rang}.'),
p('A2', 'So ... That', 'Show how strong a feeling was.', '{He|She|It} was so {tired|excited|angry|heavy|cold} that {}.'),
p('A2', 'First, Then, Finally', 'Put events in order.', 'First, {}. Then, {}. Finally, {}.'),
p('A2', 'Had To', 'Say what was necessary.', '{He|She|They} had to {run|hide|wait|choose|leave} before {it was too late|the sun went down|anyone saw them}.'),
p('A2', 'More Than', 'Compare two things.', 'The {forest|night|city|river} was {darker|colder|bigger|quieter} than {}.'),
p('A2', 'Too ... To', 'Say why something was not possible.', 'The {box|wall|water|bag} was too {heavy|high|cold|small} to {lift|climb|drink|carry}.'),
p('B1', 'Who, Which, Where', 'Add information inside a sentence.', 'The {man|woman|house|town}, {who|which|where} {}, was {strange|famous|empty|friendly}.'),
p('B1', 'If + Would', 'Imagine something that is not true now.', 'If {he|she|I} {had more time|knew the answer|could fly|were braver}, {he|she|I} would {}.'),
p('B1', 'Although', 'Join two opposite facts.', 'Although {he|she|it} was {tired|afraid|very young|late}, {he|she|it} {kept going|did not stop|smiled|tried again}.'),
p('B1', 'Had Never', 'Look back from a moment in the past.', '{He|She|I} had never {seen|heard|felt|tasted} anything so {strange|beautiful|terrible|sweet}.'),
p('B1', 'Used To', 'Tell about an old habit.', '{He|She|We} used to {}, but now {}.'),
p('B1', 'As Soon As', 'One thing happens right after another.', 'As soon as {he|she|they} {saw it|heard the news|arrived|touched it}, {}.'),
p('B1', 'In Order To', 'Give the purpose.', 'In order to {save time|find the truth|stay safe|win}, {he|she|they} decided to {}.'),
p('B2', 'If + Had', 'Imagine a different past.', 'If {he|she|they} had {listened|known|arrived earlier|told the truth}, {} would have {}.'),
p('B2', 'Not Only ... But Also', 'Add something stronger.', 'Not only was {he|she|it} {late|lost|wrong|tired}, but {he|she|it} was also {alone|angry|hungry|being followed}.'),
p('B2', 'It Was ... That', 'Point a light at one part of the sentence.', 'It was {the silence|her smile|that small mistake|the smell of rain} that {frightened him most|changed everything|she remembered}.'),
p('B2', 'Despite', 'Join a problem and a result.', 'Despite {the rain|his fear|the noise|her age}, {}.'),
p('B2', 'As If', 'Compare with something that is not real.', '{He|She} {walked|spoke|smiled|looked at me} as if {nothing had happened|he had seen a ghost|she already knew|the room were empty}.'),
p('B2', 'The More, The More', 'Two things grow together.', 'The more {he thought about it|she waited|they argued}, the {less|more} {}.'),
p('B2', 'Must Have', 'Guess about the past.', 'Somebody must have {been there before|left the door open|known the truth|heard us}, because {}.'),
p('C1', 'Opening With -ing', 'Start with an action to change the rhythm.', '{Holding|Dropping|Ignoring|Folding} {the letter|her bag|the noise|the map}, {he|she} {}.'),
p('C1', 'Opening With -ed', 'Start with a state or a feeling.', '{Exhausted by|Surprised by|Surrounded by|Drawn by} {}, {he|she|they} {}.'),
p('C1', 'Never Had', 'An inversion for a strong effect.', 'Never had {he|she|they} {felt|seen|heard|wanted} {}.'),
p('C1', 'What ... Was', 'Put the important part at the end.', 'What {surprised|hurt|frightened|moved} {him|her|me} was not {}, but {}.'),
p('C1', 'Three Beats', 'Three short parts, the last one heavier.', 'There was {no moon|no sound|no answer}, {no wind|no light|no warning}, only {}.'),
p('C1', 'The Aside', 'Interrupt your own sentence with dashes or commas.', '{The letter|His uncle|The city|Her answer}, {as it turned out|for reasons nobody explained|to put it kindly}, was {}.'),
p('C1', 'Having Done', 'One action was finished before the next.', 'Having {lost the argument|closed the door|read it twice|said goodbye}, {he|she} {}.'),
p('C2', 'Scarcely ... When', 'One event cuts into another.', 'Scarcely had {he|she|they} {sat down|spoken|turned the key|reached the corner} when {}.'),
p('C2', 'Less ... Than', 'Correct the reader\'s expectation.', 'It was less [[a]] {house|smile|conversation|plan} than [[a]] {}.'),
p('C2', 'Had It Not Been For', 'A formal way to imagine another past.', 'Had it not been for {the dog|her stubbornness|a broken lift|the wrong address}, {}.'),
p('C2', 'The Kind Of', 'Make one person or place stand for many.', 'It was the kind of {afternoon|silence|kindness|town} that {}.'),
p('C2', 'The Hidden Meaning', 'Say one thing, show another.', '{He|She} said {it was fine|nothing was wrong|there was no hurry}, and went on {folding the same shirt|looking at the clock|stirring an empty cup}.'),
p('C2', 'Balanced Pair', 'Two halves that answer each other.', 'What {the day|her voice|the city|time} {gave|promised|hid|took}, {the night|her eyes|the river|memory} {took back|denied|revealed|returned}.')
];

/* ---------- Link words ---------- */
T.links = [
{ n: 'Start The Story', ur: 'کہانی شروع کریں', w: { PreA1: ['One day'], A1: ['Once upon a time', 'One morning', 'One night'], A2: ['Long ago', 'It all started when', 'A few years ago'], B1: ['Not so long ago', 'On the first day of'], B2: ['By the time', 'It was not until'], C1: ['Long before', 'As far back as'], C2: ['There came a time when'] } },
{ n: 'What Happened Next', ur: 'پھر کیا ہوا', w: { PreA1: ['Then', 'Now'], A1: ['Next', 'After that', 'And then'], A2: ['A few minutes later', 'Soon', 'The next day', 'In the end'], B1: ['Meanwhile', 'Eventually', 'As soon as', 'At the same time'], B2: ['Shortly afterwards', 'In the meantime', 'By then'], C1: ['Subsequently', 'No sooner had', 'In due course'], C2: ['Thereafter', 'Hardly had'] } },
{ n: 'Surprise', ur: 'اچانک', w: { PreA1: ['Oh no!', 'Look!'], A1: ['Suddenly', 'But then'], A2: ['All of a sudden', 'To my surprise'], B1: ['Without warning', 'Out of nowhere', 'Unexpectedly'], B2: ['Just when it seemed that', 'Against all expectations'], C1: ['In the blink of an eye', 'As though on cue'], C2: ['Without so much as a sound'] } },
{ n: 'Add An Idea', ur: 'بات میں اضافہ', w: { PreA1: ['and'], A1: ['also', 'too'], A2: ['as well', 'and also'], B1: ['besides', 'in addition', 'what is more'], B2: ['furthermore', 'not only that, but', 'moreover'], C1: ['above all', 'let alone', 'coupled with'], C2: ['not to mention', 'still less'] } },
{ n: 'Show A Difference', ur: 'فرق دکھائیں', w: { PreA1: ['but'], A1: ['but', 'or'], A2: ['however', 'instead'], B1: ['although', 'even though', 'on the other hand'], B2: ['despite', 'in spite of', 'whereas', 'nevertheless'], C1: ['albeit', 'conversely', 'even so'], C2: ['be that as it may', 'notwithstanding'] } },
{ n: 'Give A Reason', ur: 'وجہ بتائیں', w: { PreA1: [], A1: ['because'], A2: ['because of', 'that is why'], B1: ['since', 'as', 'in case'], B2: ['due to', 'owing to', 'for fear of'], C1: ['given that', 'on the grounds that'], C2: ['in view of', 'inasmuch as'] } },
{ n: 'Show A Result', ur: 'نتیجہ بتائیں', w: { PreA1: ['so'], A1: ['so'], A2: ['so ... that', 'in the end'], B1: ['as a result', 'therefore'], B2: ['consequently', 'which meant that'], C1: ['thus', 'thereby'], C2: ['hence', 'with the result that'] } },
{ n: 'Compare', ur: 'موازنہ', w: { PreA1: ['like'], A1: ['like', 'as big as'], A2: ['the same as', 'different from'], B1: ['just like', 'as if', 'compared to'], B2: ['as though', 'similarly', 'in the same way'], C1: ['akin to', 'reminiscent of'], C2: ['not unlike', 'every bit as'] } },
{ n: 'End The Story', ur: 'کہانی ختم کریں', w: { PreA1: ['The end'], A1: ['At last', 'In the end'], A2: ['Finally', 'From that day on'], B1: ['After all', 'Ever since then'], B2: ['Looking back', 'When all was said and done'], C1: ['In hindsight', 'Ultimately'], C2: ['And that, more or less, was that'] } },
{ n: 'Examples And Facts', ur: 'مثال اور معلومات', w: { PreA1: [], A1: ['for example'], A2: ['such as', 'for example'], B1: ['for instance', 'in other words', 'in fact'], B2: ['according to', 'in particular', 'to sum up'], C1: ['to illustrate', 'that is to say', 'broadly speaking'], C2: ['by way of illustration', 'as it were'] } }
];

/* ---------- Better Words: base word -> stronger words with level ---------- */
var BW = 'said:whispered A2,shouted A2,answered A2,asked A1,cried A2,replied B1,explained B1,promised B1,complained B1,admitted B2,muttered B2,insisted B2,murmured C1,retorted C1,remarked C1,conceded C2\n' +
'good:nice A1,great A1,wonderful A2,excellent B1,brilliant B1,superb B2,remarkable B2,exquisite C1,exemplary C2\n' +
'bad:terrible A2,awful A2,horrible B1,unpleasant B1,dreadful B2,appalling C1,abysmal C2\n' +
'big:large A1,huge A2,tall A1,giant A2,enormous B1,massive B1,vast B2,immense B2,colossal C1\n' +
'small:little A1,tiny A2,short A1,narrow B1,miniature B2,minute C1,diminutive C2\n' +
'happy:glad A2,excited A2,pleased A2,cheerful B1,delighted B1,thrilled B2,overjoyed B2,elated C1,jubilant C1,euphoric C2\n' +
'sad:unhappy A2,upset A2,lonely A2,disappointed B1,miserable B1,heartbroken B2,gloomy B2,sorrowful C1,despondent C1,disconsolate C2\n' +
'angry:cross A2,mad A2,annoyed B1,furious B1,irritated B2,outraged B2,enraged C1,indignant C1,incensed C2\n' +
'scared:afraid A1,frightened A2,worried A2,nervous B1,terrified B1,anxious B2,alarmed B2,petrified C1,apprehensive C1\n' +
'tired:sleepy A1,exhausted B1,worn out B2,weary C1,drained B2,fatigued C1\n' +
'beautiful:pretty A1,lovely A2,attractive B1,gorgeous B1,stunning B2,graceful B2,breathtaking B2,exquisite C1,radiant C1\n' +
'ugly:strange A2,unattractive B2,hideous C1,grotesque C2\n' +
'nice:kind A1,friendly A2,pleasant B1,charming B1,delightful B2,agreeable C1\n' +
'kind:helpful A2,gentle A2,caring B1,generous B1,thoughtful B1,considerate B2,compassionate C1,benevolent C2\n' +
'bad person:mean A2,cruel B1,selfish B1,wicked B2,ruthless C1,malicious C1\n' +
'clever:smart A1,intelligent A2,bright B1,wise B1,sharp B2,ingenious C1,astute C1,shrewd C1\n' +
'brave:strong A1,fearless B1,courageous B2,daring B2,bold B2,valiant C1,intrepid C2\n' +
'old:ancient B1,elderly B1,worn B2,aged C1,antique B2\n' +
'new:modern A2,fresh A2,recent B1,original B1,novel C1,unprecedented C1\n' +
'fast:quick A1,rapid B1,speedy B1,swift C1,brisk C1\n' +
'slow:careful A2,gentle B1,unhurried C1,sluggish C1\n' +
'quiet:silent A2,calm A2,peaceful B1,still B1,hushed C1,tranquil C1\n' +
'loud:noisy A2,deafening B2,booming C1,thunderous C1,piercing C1\n' +
'dark:black A1,shady B2,dim B2,gloomy B2,murky C1,pitch-black B2\n' +
'bright:sunny A1,shining A2,brilliant B1,glowing B2,dazzling B2,radiant C1,luminous C1\n' +
'cold:cool A1,freezing A2,icy B1,chilly B1,bitter B2,frigid C1\n' +
'hot:warm A1,boiling A2,burning B1,scorching B2,sweltering C1\n' +
'very:so A1,really A1,extremely B1,incredibly B1,remarkably B2,deeply B2,utterly C1,profoundly C1\n' +
'walk:go A1,march B1,wander B1,stroll B2,creep B2,limp B2,stride C1,trudge C1,saunter C2\n' +
'walked:went A1,marched B1,wandered B1,crept B2,strolled B2,limped B2,strode C1,trudged C1,ambled C2\n' +
'run:hurry A2,race B1,rush B1,chase B1,dash B2,sprint B2,bolt C1,scurry C1\n' +
'ran:hurried A2,raced B1,rushed B1,dashed B2,sprinted B2,fled B2,bolted C1,scurried C1\n' +
'look:see A1,watch A1,stare B1,notice B1,glance B2,gaze B2,peer C1,scrutinise C2\n' +
'looked:saw A1,watched A1,stared B1,noticed B1,glanced B2,gazed B2,peered C1,squinted C1,glared B2\n' +
'think:believe A2,wonder B1,imagine B1,consider B2,reflect B2,ponder C1,contemplate C1\n' +
'thought:believed A2,wondered B1,imagined B1,considered B2,reflected B2,pondered C1,contemplated C1\n' +
'get:take A1,buy A1,receive B1,become A2,obtain B2,earn B1,acquire C1\n' +
'got:took A1,bought A1,received B1,became A2,earned B1,obtained B2,acquired C1\n' +
'eat:taste A2,chew B1,bite B1,swallow B2,devour C1,nibble C1\n' +
'ate:tasted A2,bit B1,chewed B1,swallowed B2,devoured C1,nibbled C1\n' +
'cry:weep B2,sob B2,wail C1,whimper C1\n' +
'cried:wept B2,sobbed B2,wailed C1,whimpered C1\n' +
'laugh:smile A1,giggle B1,chuckle B2,snigger C1,roar C1\n' +
'laughed:smiled A1,giggled B1,chuckled B2,beamed C1,cackled C1\n' +
'like:love A1,enjoy A1,prefer A2,admire B1,adore B2,cherish C1,relish C1\n' +
'liked:loved A1,enjoyed A2,preferred A2,admired B1,adored B2,cherished C1,relished C1\n' +
'want:need A1,hope A2,wish A2,dream of B1,long for B2,desire B2,yearn for C1,crave C1\n' +
'wanted:needed A1,hoped A2,wished A2,dreamed of B1,longed for B2,desired B2,yearned for C1,craved C1\n' +
'make:build A1,cook A1,create A2,design B1,produce B1,construct B2,craft C1\n' +
'made:built A2,cooked A1,created A2,designed B1,produced B1,constructed B2,forged C1\n' +
'help:save A2,support B1,protect B1,guide B1,assist B2,rescue B1\n' +
'thing:object B1,item B1,matter B1,detail B1,feature B1,element B2,aspect B2\n' +
'things:objects B1,items B1,matters B1,details B1,features B1,elements B2,aspects B2\n' +
'important:special A2,main A2,necessary B1,serious B1,essential B2,vital B2,crucial B2,paramount C2\n' +
'interesting:exciting A2,amazing A2,fascinating B1,surprising B1,remarkable B2,gripping C1,compelling C1\n' +
'funny:silly A2,amusing B2,hilarious B2,comical C1,witty C1\n' +
'easy:simple A2,clear A2,effortless C1,straightforward B2\n' +
'difficult:hard A1,tricky B1,challenging B1,demanding B2,tough B1,arduous C2,daunting C1\n' +
'rich:wealthy B1,comfortable B2,prosperous C1,affluent C1\n' +
'poor:needy B2,penniless B2,impoverished C1,destitute C2\n' +
'suddenly:quickly A1,immediately B1,unexpectedly B1,instantly B2,abruptly C1,all at once B2\n' +
'then:next A1,after that A1,later A2,soon A2,afterwards B1,eventually B1,subsequently C1\n' +
'also:too A1,as well A2,besides B1,moreover B2,furthermore B2\n' +
'but:however A2,although B1,though B1,yet B2,nevertheless B2,nonetheless C1\n' +
'because:since B1,as B1,due to the fact that B2,given that C1\n' +
'many:a lot of A1,lots of A1,several B1,plenty of B1,numerous B2,countless B2,a multitude of C1\n' +
'house:home A1,flat A1,cottage B1,mansion B2,dwelling C1\n' +
'friend:classmate A1,neighbour A2,partner B1,companion B2,ally B2,confidant C2\n' +
'went:walked A1,travelled A2,moved A2,left A2,headed B2,set off B1,proceeded C1,ventured C1\n' +
'came:arrived A2,appeared B1,returned A2,reached B1,approached B2,emerged C1\n' +
'put:place B1,drop A2,lay B1,hang B1,set B2,tuck C1\n' +
'took:carried A2,held A2,grabbed B1,picked up A2,seized B2,snatched B2,clutched C1\n' +
'told:explained B1,informed B2,warned B1,reminded B1,confided in C1\n' +
'love:adore B2,care for B1,treasure B2,cherish C1,be devoted to C1\n' +
'hate:dislike A2,cannot stand B1,detest B2,despise B2,loathe C1\n' +
'strange:odd B1,unusual B1,mysterious B1,weird B1,peculiar B2,eerie C1,uncanny C2\n' +
'dirty:muddy B1,dusty B1,messy B1,filthy B2,grimy C1\n' +
'clean:tidy A2,neat B1,fresh A2,spotless B2,pristine C1\n' +
'hungry:starving B1,ravenous C1,famished C1\n' +
'strong:powerful B1,tough B1,sturdy B2,muscular B2,robust C1,formidable C1\n' +
'weak:thin A1,delicate B2,fragile B2,feeble C1,frail C1\n' +
'happy ending:relief B1,reunion B2,triumph B2,reconciliation C1';
T.better = {};
BW.split('\n').forEach(function (r) { var i = r.indexOf(':'); T.better[r.slice(0, i)] = r.slice(i + 1).split(',').map(function (x) { var j = x.lastIndexOf(' '); return { w: x.slice(0, j), l: x.slice(j + 1) }; }); });

/* ---------- Conversation helper ---------- */
T.say = [
{ n: 'Normal', w: { A1: ['said', 'asked'], A2: ['answered'], B1: ['replied', 'explained'], B2: ['added'], C1: ['remarked', 'observed'] } },
{ n: 'Quiet', w: { A2: ['whispered'], B2: ['muttered', 'sighed'], C1: ['murmured', 'breathed'] } },
{ n: 'Loud', w: { A2: ['shouted', 'cried'], B1: ['screamed', 'called'], B2: ['yelled', 'roared'], C1: ['bellowed'] } },
{ n: 'Happy', w: { A2: ['laughed'], B1: ['joked', 'cheered'], B2: ['giggled'], C1: ['beamed'] } },
{ n: 'Angry', w: { B1: ['warned', 'ordered'], B2: ['snapped', 'demanded'], C1: ['hissed', 'retorted'] } },
{ n: 'Sad Or Scared', w: { A2: ['cried'], B1: ['begged'], B2: ['sobbed', 'stammered'], C1: ['whimpered', 'faltered'] } }
];
T.how = ['quietly', 'slowly', 'angrily', 'happily', 'sadly', 'nervously', 'kindly', 'proudly', 'suddenly', 'softly'];

/* ---------- I Am Stuck: idea cards ---------- */
T.stuck = {
	next: ['Somebody knocks at the door. Who is it?', 'The weather changes. What happens now?', 'Your hero finds something on the ground. What is it?', 'A phone rings. What does the voice say?', 'Your hero hears a strange sound. Where does it come from?', 'Somebody tells a lie. Why?', 'A new person arrives. Is this person kind or not?', 'Your hero loses something important. What is it?', 'Your hero makes a mistake. What is it?', 'It is night now. What is different?', 'An animal helps. How?', 'There is only one minute left! What does your hero do?', 'Your hero remembers something from long ago. What is it?', 'Somebody says "No". What does your hero do?', 'Your hero opens a door. What is behind it?', 'Two friends disagree. What do they say?'],
	twist: ['The enemy is really a friend.', 'The treasure is not gold. It is something better.', 'It was all planned by the quietest person.', 'The map was upside down.', 'The hero was wrong from the beginning.', 'The lost thing was never lost.', 'Two strangers are from the same family.', 'The helper wants something too.', 'The place is not empty.', 'The letter was written by the hero.', 'The clock was wrong, so there is more time.', 'The person who tells the story is not telling everything.'],
	look: ['What can you smell here?', 'What is the smallest thing in this place?', 'What colour is the light?', 'What is the hero holding?', 'What sound does not stop?', 'How do the hero\'s hands look now?', 'What is the weather doing?', 'What is missing from this room?', 'How does the ground feel?', 'What does the hero not want to look at?'],
	feel: ['What is your hero afraid of now?', 'Who does your hero miss?', 'What does your hero want to say, but does not?', 'What makes your hero angry here?', 'What is your hero proud of?', 'What would your hero like to change?', 'Whom does your hero trust?', 'What does your hero hope for?'],
	fix: ['Read your last three sentences aloud. What does the reader want to know now?', 'Write one very short sentence. Then a long one.', 'Change "he was sad" into something the reader can see.', 'Skip this part and write the next exciting thing first.', 'Ask your hero: "What will you do now?" Write the answer.', 'Finish this sentence: "Nobody knew that..."', 'Finish this sentence: "The strange thing was..."', 'Add one person who does not agree.']
};

/* ---------- Rhymes ---------- */
T.rhymes = 'day play say way stay grey away today|night light bright right kite sight flight tonight|cat hat bat mat sat that|sun fun run one done begun|tree sea me free be key tea bee|star car far are jar|moon soon spoon June noon tune|sky fly high why by cry goodbye eye|rain train again pain plane chain|blue you true new shoe too through who|house mouse blouse|ring sing king bring wing thing spring|book look took cook hook|ball tall small fall wall call|bed red head said bread ahead|boat coat goat float note wrote|snow go know grow show slow ago|town brown down crown frown|dream cream team stream seem|heart start part art apart|time rhyme climb lime|hand sand land stand grand understand|rose nose close goes knows|bird word heard|door more four floor before shore|hill still will until|fire higher wire desire tired|ground sound round found around|stone alone phone bone unknown|deep sleep keep steep|friend end send bend pretend|bell tell well smell spell fell|cake lake make take awake mistake|face place space race grace|fear hear near year clear tear appear|love above dove glove|mind kind find behind|dance chance France glance|river shiver deliver|flower shower hour power tower|mountain fountain|ocean motion emotion|weather together feather forever|story glory|silence violence|breath death|wide side ride hide inside tide|gold old cold told hold bold|dust trust must rust|home foam roam'.split('|').map(function (r) { return r.split(' '); });

/* ---------- Example pages: one short model for every level ---------- */
T.models = {
	PreA1: [['The Beginning', 'This is Momo. Momo is a cat. She is small and white.'], ['The Problem', 'Oh no! Momo is in the tree. She is sad.'], ['The Ending', 'Look! Baba has a ladder. Momo is happy. The end.']],
	A1: [['The Beginning', 'Bilal lives in a small village. He has a brown goat. Her name is Chunni. Every day, Chunni eats grass near the river.'], ['The Problem', 'One day, Chunni is not there! Bilal looks behind the house, but he cannot see her. He is sad because Chunni is his best friend.'], ['The Ending', 'Bilal hears a small sound. "Chunni!" he says. She is in the kitchen and she is eating the bread! Bilal laughs. He is happy now.']],
	A2: [['The Beginning', 'One windy afternoon, Sana went to the roof with her new kite. It was red and gold, a present from her grandfather. "Hold it well," he said. "The wind is strong today."'], ['The Problem', 'Suddenly, the string broke. The kite flew over the houses and disappeared behind the old school. Sana felt so sad that she could not speak.'], ['The Ending', 'When she reached the school, a small boy was holding the kite. He had no shoes, but he had the biggest smile. "Is it yours?" he asked. Sana looked at the kite. Then she looked at him. "It is ours," she said.']],
	B1: [['The Beginning', 'Nobody used the last bench in our classroom. The teacher said it was broken, but I had seen the light move under it. I was the kind of student who noticed small things, although I never told anyone.'], ['The Problem', 'On Monday, my notebook was missing. In its place, there was a piece of paper which said, "Stop looking." My hands went cold. Who knew that I had been watching?'], ['The Ending', 'It was only old Mr Karim, who had been repairing the bench after school as a surprise. "I needed one more day," he laughed. Now, whenever I sit there, I remember that not every secret is a bad one.']],
	B2: [['The Beginning', 'By the time the bus reached Gilgit, everyone had stopped complaining. The road had taken their voices, one bend after another, until there was only the sound of the engine. Hina pressed her forehead against the cold glass and wondered whether her aunt would recognise her after eleven years.'], ['The Problem', 'There was nobody at the station. Despite three phone calls and a promise, the platform was empty apart from a boy selling dried apricots. If she had listened to her brother, she would have been at home by now, warm and right.'], ['The Ending', 'The boy held out an apricot. "She sent me," he said. "She has been cooking since morning, and she is afraid you will not like it." Hina laughed for the first time in two days. It had never occurred to her that somebody else might be nervous too.']],
	C1: [['The Beginning', 'My uncle repaired watches, though he was never once on time. People forgave him because he listened the way he worked: head tilted, eyes half closed, waiting for the small wrong sound beneath the others. When he died, he left me the shop, a drawer of unpaid bills and one watch that nobody had ever come back for.'], ['The Problem', 'Opening it was a mistake. Inside the case, scratched in letters finer than thread, was my mother\'s name. I sat there until the light went, listening to forty clocks disagree.'], ['The Ending', 'I never asked her. Some afternoons she comes to the shop, sits in his chair and says nothing in particular. The watch is in the window now, repaired, not for sale. She has seen it. It runs, I should add, a few minutes late.']],
	C2: [['The Beginning', 'The town had been waiting for the bridge for thirty years, and like most things long awaited it arrived as a disappointment. It was the wrong colour. It went, some said, to the wrong place. Still, on the morning it opened we all put on our good clothes and walked to the other side, where there was nothing, and stood about in it, pleased.'], ['The Problem', 'My father did not cross. He gave his reasons, all of them excellent, and none of them the ferry, which had fed us, and which lay now against the bank with the look of a dog that has not been told.'], ['The Ending', 'He crossed in the end, years later, with one hand on the rail and the other on my arm, pointing out the faults in the ironwork. Halfway over he stopped to look down. "Shallow here," he said. "You would have to know that." And we stood for some time above the thing he knew.']]
};

/* ---------- Punctuation help ---------- */
T.marks = [
['.', 'Full Stop', 'End of a sentence.', 'The door was open.'], [',', 'Comma', 'A small pause, or items in a list.', 'She had bread, milk and eggs.'], ['?', 'Question Mark', 'End of a question.', 'Where is the key?'],
['!', 'Exclamation Mark', 'Surprise or a loud voice. Use one, not three.', 'Watch out!'], ['"', 'Speech Marks', 'Around the words somebody says.', '"I am here," said Ali.'], ['\'', 'Apostrophe', 'Something belongs to somebody, or letters are missing.', 'Sara\'s bag. It\'s late.'],
[';', 'Semicolon', 'Joins two close sentences.', 'The rain stopped; the street came back to life.'], [':', 'Colon', 'Before a list or an explanation.', 'He had one problem: time.'], ['…', 'Ellipsis', 'The voice stops or the reader waits.', 'And then…']
];

/* ---------- Common mistakes: [pattern, better, why] ---------- */
/* After these words the short verb is right: did he want, made it go, insisted that he go. */
function base(a) { return /\b(?:do|does|did|can|could|will|would|shall|should|may|might|must|let|lets|makes?|made|making|helps?|helped|saw|see|sees|watch(?:ed|es)?|hears?|heard|feels?|felt|had|have|having|(?:insist|suggest|demand|recommend|ask|request)(?:s|ed)?(?: that)?|important that|essential that|lest)(?:n't)?(?: not)?\s+$/i.test(a) || /\b(?:he|she|it|I|you|[A-Z][a-z]+),? (?:and|or) $/.test(a); }
var SAY = 'said|asked|replied|answered|whispered|shouted|cried|added|called|muttered|murmured|screamed|laughed';
T.speech = new RegExp('^(?:he|she|they|we|it) (?:' + SAY + ')\\b');
var PP = { saw: 'seen', went: 'gone', took: 'taken', gave: 'given', knew: 'known', ate: 'eaten', wrote: 'written', spoke: 'spoken', forgot: 'forgotten', drank: 'drunk', chose: 'chosen', came: 'come', broke: 'broken', began: 'begun', ran: 'run', fell: 'fallen', did: 'done' };
T.fixes = [
[new RegExp('\\.(["”]) (he|she|they|we|I) (' + SAY + ')\\b', 'g'), ',$1 $2 $3', 'Use a comma, not a full stop, before "he said".'],
[new RegExp(',(["”]) (He|She|They|We) (' + SAY + ')\\b', 'g'), function (m) { return ',' + m[1] + ' ' + m[2].toLowerCase() + ' ' + m[3]; }, 'After the speech marks, "he said" goes on with a small letter.'],
[new RegExp('([a-z])(["”]) (he|she|they|we|I) (' + SAY + ')\\b', 'g'), '$1,$2 $3 $4', 'Put a comma inside the speech marks before "he said".'],
[new RegExp('\\b(' + SAY + '), (["“])([a-z])', 'g'), function (m) { return m[1] + ', ' + m[2] + m[3].toUpperCase(); }, 'The first word inside the speech marks starts with a capital letter.', '', function (a) { return /["”][^.!?"“”]*$/.test(a); }],
[/\b(have|has) (saw|went|took|gave|knew|ate|wrote|spoke|forgot|drank|chose|came|broke|began|ran|fell|did)\b/gi, function (m) { return m[1] + ' ' + PP[m[2].toLowerCase()]; }, 'After have and has, use the third form of the verb.'],
[/\b(had) (saw|went|took|gave|ate|wrote|spoke|forgot|drank|chose)\b/gi, function (m) { return m[1] + ' ' + PP[m[2].toLowerCase()]; }, 'After had, use the third form of the verb.'],
[/\b(senior|junior|superior|inferior) than\b/gi, '$1 to', 'With this word we say "to", not "than".'],
[/\b(taller|bigger|smaller|older|younger|better|worse|faster|slower|stronger|weaker|higher|lower|richer|poorer|braver|darker|colder|hotter|more|less) then (me|him|her|them|us|you|before|ever|any|anyone)\b/gi, '$1 than $2', 'Use "than" when you compare. "Then" is about time.'],
[/\bone of (my|his|her|their|our|your|the) (friend|book|brother|sister|teacher|student|boy|girl|cousin|uncle|aunt|day|thing|reason|place|problem|window|door)\b/gi, 'one of $1 $2s', 'After "one of", the next word is plural.'],
[/\b(explain|explains|explained) (me|him|us|them)\b(?! to\b)/gi, '$1 to $2', 'We explain something to somebody.'],
[/\bsaid (me|him|us)\b/gi, 'told $1', 'We say something, but we tell somebody.'],
[/\b(tell|tells|told) to (me|him|her|them|us)\b/gi, '$1 $2', '"Tell" does not need "to".'],
[/\b(could|should|must|would)( not|n't)? to (go|be|do|see|find|get|make|take|come|run|stop|say|help|leave|stay|speak|believe|sleep|eat|know)\b/gi, '$1$2 $3', 'No "to" after this verb.'],
[/\b(to) (went|saw|came|took|gave|ate|ran|got|said|knew|told|wrote)\b/gi, null, 'After "to", use the basic verb: to go, to see.'],
[/\bthere was (many|two|three|four|five|six|seven|several)\b(?! a\b)/gi, 'there were $1', 'For more than one, use "were".'],
[/\byour (?=not\b|welcome[.!",])/gi, 'you\'re ', '"You\'re" is short for "you are".'],
[/\bits (?=(?:a|an|the|not|raining|snowing|been|going to)\b)/gi, 'it\'s ', '"It\'s" is short for "it is".'],
[/\bit's (own|tail|eyes|legs|wings|paws|fur|nest)\b/gi, 'its $1', '"Its" (no apostrophe) means that something belongs to it.'],
[/\byesterday,? (I|he|she|we|they|it) (am|is|are|go|goes)\b/gi, null, 'With "yesterday", use a past verb.'],
[/\beveryday(?=[.,!]| (?:I|he|she|we|they)\b)/gi, 'every day', 'Two words here. "Everyday" describes a thing: everyday clothes.'],
[/\bi\b(?!\.e)/g, 'I', 'The word "I" is always a capital letter.', 'case'],
[/\b(a) (?=[aeiou])(?!(?:one|once|uni|use|usu|euro|eur|ut|ubi)[a-z]*)/gi, 'an ', 'Use "an" before a, e, i, o, u sounds.'],
[/\ban (?=(?:[bcdfgjklmnpqrstvwxyz])|(?:one|once|uni(?:que|corn|form|vers)|use|usu|euro)[a-z]*)/gi, 'a ', 'Use "a" before this sound.', '', function (a, m, z) { return /^[FHLMNRSX](?![a-z])/.test(z); }],
[/\b(he|she|it) (go|want|like|play|run|eat|live|see|look|come|need|know|think|say|make|take|love|have|do|walk|talk|help|work|open|ask|find|feel|give|tell|write|start|stop|try|get|sit|stand|sleep|cry|laugh|smile|wait) /gi, null, 'With he, she and it, the verb needs -s now (he goes, she wants) or a past form (he went).', '', base],
[/\b(he|she|it) (don't|do not) /gi, '$1 does not ', 'With he, she and it, use "does not".'],
[/\b(we|they|you) (go|want|like|play|run|eat|live|see|look|come|need|know|think|say|make|take|love)e?s\b/gi, '$1 $2', 'With we, they and you, the verb has no -s.'],
[/\b(am|is|are|was|were) agree\b/gi, 'agree', '"Agree" is a verb: I agree, I agreed.'],
[/\b(they|we|you) was\b/gi, '$1 were', 'With they, we and you, use "were".'],
[/\b(he|she|it|I) were (?=[a-z]+ing)/gi, '$1 was ', 'Use "was" here.', '', function (a) { return /\b(?:if|as though|though|wish(?:ed|es)?|than|suppose|supposing|imagine)\s+$/i.test(a); }],
[/\bdid not (went|saw|came|took|gave|found|said|knew|ate|ran|got|made|had|was)\b/gi, null, 'After "did not", use the basic verb: did not go, did not see.'],
[/\bdidn't (went|saw|came|took|gave|found|said|knew|ate|ran|got|made|had|was)\b/gi, null, 'After "didn\'t", use the basic verb: didn\'t go, didn\'t see.'],
[/\bdiscuss(ed|ing)? about\b/gi, 'discuss$1', '"Discuss" does not need "about".'],
[/\breturn(ed|ing)? back\b/gi, 'return$1', '"Return" already means "go back".'],
[/\bmarried with\b/gi, 'married to', 'We say "married to".'],
[/\bmore (better|bigger|smaller|faster|happier|older|stronger|easier|worse)\b/gi, '$1', 'Do not use "more" with this word.'],
[/\b(informations|advices|furnitures|homeworks|equipments|luggages)\b/gi, null, 'This word has no plural -s in English.'],
[/\b(childrens|peoples|mens|womens|sheeps)\b/gi, null, 'This word is already plural.'],
[/\b(could|would|should|must) of\b/gi, '$1 have', 'Write "have", not "of".'],
[/\balot\b/gi, 'a lot', '"A lot" is two words.'], [/\bteh\b/gi, 'the', 'Spelling.'], [/\bbeleive/gi, 'believe', 'Spelling.'], [/\brecieve/gi, 'receive', 'Spelling.'], [/\bfreind/gi, 'friend', 'Spelling.'],
[/\bbeautifull\b/gi, 'beautiful', 'Spelling.'], [/\bbeutiful\b/gi, 'beautiful', 'Spelling.'], [/\bbecuse\b|\bbecasue\b|\bbcoz\b|\bcuz\b/gi, 'because', 'Spelling.'], [/\bsudenly\b|\bsuddenley\b/gi, 'suddenly', 'Spelling.'], [/\bfinaly\b/gi, 'finally', 'Spelling.'], [/\bwich\b/gi, 'which', 'Spelling.'], [/\buntill\b/gi, 'until', 'Spelling.'], [/\btommorow\b|\btomorow\b|\btommorrow\b/gi, 'tomorrow', 'Spelling.'], [/\bseperate/gi, 'separate', 'Spelling.'], [/\bdefinately\b/gi, 'definitely', 'Spelling.'],
[/\bu\b(?! ?turn)/g, 'you', 'Write the full word in a book.'], [/\bplz\b|\bpls\b/gi, 'please', 'Write the full word in a book.'], [/\bdont\b/gi, 'don\'t', 'Add the apostrophe.'], [/\bcant\b/gi, 'can\'t', 'Add the apostrophe.'], [/\bdidnt\b/gi, 'didn\'t', 'Add the apostrophe.'], [/\bwasnt\b/gi, 'wasn\'t', 'Add the apostrophe.'],
[/\b(the|a|an|and|is|was|to|in|of|he|she|it|they|we|I|my|his|her) \1\b/gi, '$1', 'The same word is there two times.'],
[/ +([,.!?;:])/g, '$1', 'No space before this mark.'], [/([,;:!?])(?=[A-Za-z])/g, '$1 ', 'Add a space after this mark.'], [/([a-z]\.)(?=[A-Z][a-z])/g, '$1 ', 'Add a space after the full stop.'], [/  +/g, ' ', 'Too many spaces.'], [/!{2,}/g, '!', 'One exclamation mark is enough.'], [/\?{2,}/g, '?', 'One question mark is enough.']
];
T.capNames = 'monday tuesday wednesday thursday friday saturday sunday january february april june july august september october november december pakistan pakistani karachi lahore islamabad peshawar quetta multan english urdu eid ramadan ramzan allah'.split(' ');
})();
