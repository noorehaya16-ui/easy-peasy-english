<?php
if ( ! defined( 'ABSPATH' ) ) exit;
return json_decode( <<<'EPPJSON'
{
 "type": "kids",
 "title": "English Adventure Planner For Kids",
 "units": 6,
 "unit_days": 30,
 "unit_word": "Month",
 "day_types": [
  {
   "k": "word",
   "en": "Word Day",
   "ur": ""
  },
  {
   "k": "listen",
   "en": "Listen Day",
   "ur": ""
  },
  {
   "k": "speak",
   "en": "Say-It Day",
   "ur": ""
  },
  {
   "k": "read",
   "en": "Read Day",
   "ur": ""
  },
  {
   "k": "write",
   "en": "Write Day",
   "ur": ""
  },
  {
   "k": "play",
   "en": "Play Day",
   "ur": ""
  },
  {
   "k": "free",
   "en": "Free Day",
   "ur": ""
  },
  {
   "k": "catch",
   "en": "Catch-Up Day",
   "ur": ""
  },
  {
   "k": "show",
   "en": "Show-Off Day",
   "ur": ""
  }
 ],
 "unit_names": [
  "First Steps",
  "Growing Words",
  "Everyday Life",
  "Me And My World",
  "Out And About",
  "Play And Express"
 ],
 "unit_sub": [
  "",
  "",
  "",
  "",
  "",
  ""
 ],
 "sample_days": 7,
 "pre_guide": [
  [
   "Before You Start",
   "This planner is made for you and your child to use together. Your child is learning to hear and say English, so you lead and they follow. Sit side by side, switch off the TV, and keep every session short, about ten minutes."
  ],
  [
   "How Each Day Works",
   "Every day has one small task, a Parent Guide with the steps, and a few words your child can tap to hear. When you finish, tap the button and your child gets a sticker."
  ],
  [
   "What To Say And Not To Say",
   "Say \"Well done\" for every try. If a word is wrong, say it correctly yourself without pointing out the mistake. Never ask a young child to repeat a word again and again."
  ],
  [
   "About The Sounds",
   "Say letter sounds short and clear, not letter names: for example the first sound of sun, not the name of the letter. Your child will hear the sound button on whole words, so you say the single sounds yourself."
  ],
  [
   "If A Day Goes Badly",
   "Skip it. Come back the next day. There is a Catch-Up Day each month for exactly this reason."
  ],
  [
   "Your Child Is Not Behind",
   "Children learn at their own speed. Every child who practises a little most days is doing well. Do not compare with other children."
  ]
 ],
 "tracks": [
  {
   "k": "pre",
   "name": "Pre A1",
   "ages": "3 To 5 Years"
  },
  {
   "k": "a1",
   "name": "Level A1",
   "ages": "6 To 9 Years"
  },
  {
   "k": "a2",
   "name": "Level A2",
   "ages": "10 To 13 Years"
  }
 ]
}
EPPJSON
, true );
