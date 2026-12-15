<?php
if ( ! defined( 'ABSPATH' ) ) exit;
return json_decode( <<<'EPPJSON'
{
 "n": 3,
 "name": "Expanding Fluency",
 "ur": "روانی میں وسعت",
 "mission": "Read one short article each week and retell it aloud.",
 "tiers": [
  "Read one short news paragraph a week and say three sentences about it.",
  "Read one short article each week and retell it aloud.",
  "Read one article a week and record a two-minute summary each time."
 ],
 "steps": [
  "Choose four short articles you actually care about.",
  "Underline ten new words in each and define them in English.",
  "Retell one article from notes only.",
  "Retell one article with no notes at all."
 ],
 "reward": "A book you have wanted to buy",
 "days": [
  {
   "n": 1,
   "type": "vocab",
   "task": "Collect 8 words from the article you read this week."
  },
  {
   "n": 2,
   "type": "listen",
   "task": "Listen to a news report and write its main idea in one sentence."
  },
  {
   "n": 3,
   "type": "speak",
   "task": "Retell in your own words something you read today. Record and listen again."
  },
  {
   "n": 4,
   "type": "read",
   "task": "Read this week's article and write its three main points."
  },
  {
   "n": 5,
   "type": "write",
   "task": "Write a summary of the article in six sentences."
  },
  {
   "n": 6,
   "type": "grammar",
   "task": "Practise Lesson A: continuous and perfect. Write six sentences."
  },
  {
   "n": 7,
   "type": "free",
   "task": "Choose your own practice. Do something you have never tried in English."
  },
  {
   "n": 8,
   "type": "vocab",
   "task": "Collect 8 words from the article you read this week."
  },
  {
   "n": 9,
   "type": "listen",
   "task": "Listen to a news report and write its main idea in one sentence."
  },
  {
   "n": 10,
   "type": "speak",
   "task": "Retell in your own words something you read today. Record and listen again."
  },
  {
   "n": 11,
   "type": "read",
   "task": "Read this week's article and write its three main points."
  },
  {
   "n": 12,
   "type": "write",
   "task": "Write a summary of the article in six sentences."
  },
  {
   "n": 13,
   "type": "grammar",
   "task": "Practise Lesson A: continuous and perfect. Write six sentences."
  },
  {
   "n": 14,
   "type": "free",
   "task": "Choose your own practice. Do something you have never tried in English."
  },
  {
   "n": 15,
   "type": "vocab",
   "task": "Collect 8 words from the article you read this week."
  },
  {
   "n": 16,
   "type": "listen",
   "task": "Listen to a news report and write its main idea in one sentence."
  },
  {
   "n": 17,
   "type": "speak",
   "task": "Retell in your own words something you read today. Record and listen again."
  },
  {
   "n": 18,
   "type": "read",
   "task": "Read this week's article and write its three main points."
  },
  {
   "n": 19,
   "type": "write",
   "task": "Write a summary of the article in six sentences."
  },
  {
   "n": 20,
   "type": "grammar",
   "task": "Practise Lesson A: continuous and perfect. Write six sentences."
  },
  {
   "n": 21,
   "type": "free",
   "task": "Choose your own practice. Do something you have never tried in English."
  },
  {
   "n": 22,
   "type": "vocab",
   "task": "Collect 8 words from the article you read this week."
  },
  {
   "n": 23,
   "type": "listen",
   "task": "Listen to a news report and write its main idea in one sentence."
  },
  {
   "n": 24,
   "type": "speak",
   "task": "Retell in your own words something you read today. Record and listen again."
  },
  {
   "n": 25,
   "type": "read",
   "task": "Read this week's article and write its three main points."
  },
  {
   "n": 26,
   "type": "write",
   "task": "Write a summary of the article in six sentences."
  },
  {
   "n": 27,
   "type": "grammar",
   "task": "Practise Lesson A: continuous and perfect. Write six sentences."
  },
  {
   "n": 28,
   "type": "free",
   "task": "Choose your own practice. Do something you have never tried in English."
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
  "title": "Present Continuous & Present Perfect",
  "ur": "جاری اور مکمل حال",
  "intro": "Use the continuous for what is happening around now, and the perfect for experience or results that still matter today.",
  "rules": [
   [
    "am / is / are + verb-ing → happening now",
    "I am reading an article. They are learning fast."
   ],
   [
    "have / has + past participle → experience or result",
    "I have read three articles. She has lived here for a year."
   ],
   [
    "for = a length of time · since = a starting point",
    "for two months · since January"
   ]
  ],
  "mistake": [
   "I am knowing this word since Monday.",
   "I have known this word since Monday."
  ],
  "practice": [
   "Describe what three people around you are doing right now.",
   "Write three things you have done this month.",
   "Write two sentences with for and two with since."
  ]
 },
 "lessonB": {
  "title": "/v/ vs /w/ and /p/ vs /f/",
  "ur": "v/w اور p/f میں فرق",
  "intro": "Urdu speakers often swap v and w, and soften p into f. These four sounds separate very common words.",
  "points": [
   [
    "/v/: top teeth touch the bottom lip and buzz.",
    "very, voice, never, value, live"
   ],
   [
    "/w/: round the lips, no teeth at all.",
    "west, water, well, wait, away"
   ]
  ],
  "pairs": [
   "vest · west",
   "vine · wine",
   "pull · full"
  ],
  "line": "We were very worried when the west wind pulled the full vase over."
 }
}
EPPJSON
, true );
