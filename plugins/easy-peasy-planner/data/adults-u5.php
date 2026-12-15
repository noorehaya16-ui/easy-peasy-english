<?php
if ( ! defined( 'ABSPATH' ) ) exit;
return json_decode( <<<'EPPJSON'
{
 "n": 5,
 "name": "Advanced Practice",
 "ur": "اعلیٰ مشق",
 "mission": "Give a recorded 3-minute talk on a topic you care about.",
 "tiers": [
  "Give a 90-second talk from written notes.",
  "Give a recorded 3-minute talk on a topic you care about.",
  "Give a 5-minute talk and answer two questions afterwards."
 ],
 "steps": [
  "Choose a topic and write ten key sentences.",
  "Build an opening, three points and a closing.",
  "Rehearse without reading; time yourself.",
  "Record the final talk and review it once."
 ],
 "reward": "Share the talk publicly and celebrate however you choose",
 "days": [
  {
   "n": 1,
   "type": "vocab",
   "task": "Collect 8 words connected to the topic of your talk."
  },
  {
   "n": 2,
   "type": "listen",
   "task": "Listen to a short talk and note how the speaker opens and closes."
  },
  {
   "n": 3,
   "type": "speak",
   "task": "Speak for 60 seconds on your talk topic without stopping."
  },
  {
   "n": 4,
   "type": "read",
   "task": "Read something written by an expert on your talk topic."
  },
  {
   "n": 5,
   "type": "write",
   "task": "Write the opening and closing of your talk."
  },
  {
   "n": 6,
   "type": "grammar",
   "task": "Practise Lesson A: modals. Write six sentences of advice and requests."
  },
  {
   "n": 7,
   "type": "free",
   "task": "Choose your own practice. Rehearse the part of your talk you dislike."
  },
  {
   "n": 8,
   "type": "vocab",
   "task": "Collect 8 words connected to the topic of your talk."
  },
  {
   "n": 9,
   "type": "listen",
   "task": "Listen to a short talk and note how the speaker opens and closes."
  },
  {
   "n": 10,
   "type": "speak",
   "task": "Speak for 60 seconds on your talk topic without stopping."
  },
  {
   "n": 11,
   "type": "read",
   "task": "Read something written by an expert on your talk topic."
  },
  {
   "n": 12,
   "type": "write",
   "task": "Write the opening and closing of your talk."
  },
  {
   "n": 13,
   "type": "grammar",
   "task": "Practise Lesson A: modals. Write six sentences of advice and requests."
  },
  {
   "n": 14,
   "type": "free",
   "task": "Choose your own practice. Rehearse the part of your talk you dislike."
  },
  {
   "n": 15,
   "type": "vocab",
   "task": "Collect 8 words connected to the topic of your talk."
  },
  {
   "n": 16,
   "type": "listen",
   "task": "Listen to a short talk and note how the speaker opens and closes."
  },
  {
   "n": 17,
   "type": "speak",
   "task": "Speak for 60 seconds on your talk topic without stopping."
  },
  {
   "n": 18,
   "type": "read",
   "task": "Read something written by an expert on your talk topic."
  },
  {
   "n": 19,
   "type": "write",
   "task": "Write the opening and closing of your talk."
  },
  {
   "n": 20,
   "type": "grammar",
   "task": "Practise Lesson A: modals. Write six sentences of advice and requests."
  },
  {
   "n": 21,
   "type": "free",
   "task": "Choose your own practice. Rehearse the part of your talk you dislike."
  },
  {
   "n": 22,
   "type": "vocab",
   "task": "Collect 8 words connected to the topic of your talk."
  },
  {
   "n": 23,
   "type": "listen",
   "task": "Listen to a short talk and note how the speaker opens and closes."
  },
  {
   "n": 24,
   "type": "speak",
   "task": "Speak for 60 seconds on your talk topic without stopping."
  },
  {
   "n": 25,
   "type": "read",
   "task": "Read something written by an expert on your talk topic."
  },
  {
   "n": 26,
   "type": "write",
   "task": "Write the opening and closing of your talk."
  },
  {
   "n": 27,
   "type": "grammar",
   "task": "Practise Lesson A: modals. Write six sentences of advice and requests."
  },
  {
   "n": 28,
   "type": "free",
   "task": "Choose your own practice. Rehearse the part of your talk you dislike."
  },
  {
   "n": 29,
   "type": "catch",
   "task": "Nothing new today. Finish what you skipped, repeat what did not stick, and start the next month with a clean page."
  },
  {
   "n": 30,
   "type": "lock",
   "task": "Close every earlier page, then fill the recall boxes from your head alone."
  }
 ],
 "lessonA": {
  "title": "Modals: can, should, must, would, might",
  "ur": "معاون افعال",
  "intro": "Modals carry attitude: ability, advice, obligation and politeness. They are how you sound thoughtful instead of blunt.",
  "rules": [
   [
    "The verb after a modal never changes.",
    "She can speak. He must go. They might come."
   ],
   [
    "should = advice · must / have to = necessity",
    "You should practise daily. I must finish this today."
   ],
   [
    "could / would = politeness",
    "Could you repeat that? I would like some water."
   ]
  ],
  "mistake": [
   "She can speaks English.",
   "She can speak English."
  ],
  "practice": [
   "Give three pieces of advice using should.",
   "Write two polite requests for a stranger.",
   "Write two things you must do this week."
  ]
 },
 "lessonB": {
  "title": "Sentence Stress & Linking",
  "ur": "جملے کا زور اور جوڑ",
  "intro": "Fluent English is not fast English. Strong words carry the meaning; small words shrink and join to the word beside them.",
  "points": [
   [
    "Stress the content words: nouns, main verbs, adjectives get the beat.",
    "I WANT to LEARN this WORD · She CALLED me last NIGHT"
   ],
   [
    "Link consonant to vowel: an apple becomes a-napple.",
    "turn_it_off · pick_up_a_pen · not_at_all"
   ]
  ],
  "pairs": [
   "want to · wanna (spoken)",
   "going to · gonna (spoken)",
   "what do you · whaddaya (spoken)"
  ],
  "line": "I'd like to talk about a topic that matters a lot to me."
 }
}
EPPJSON
, true );
