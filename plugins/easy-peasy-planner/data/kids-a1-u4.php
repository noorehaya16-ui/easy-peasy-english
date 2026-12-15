<?php
if ( ! defined( 'ABSPATH' ) ) exit;
return json_decode( <<<'EPPJSON'
{
 "n": 4,
 "name": "Food And Drink",
 "sub": "Yummy Table",
 "words": [
  "apple",
  "banana",
  "rice",
  "bread",
  "milk",
  "water",
  "egg",
  "chicken",
  "hungry",
  "tasty"
 ],
 "frame": "I like ___. I do not like ___.",
 "days": [
  {
   "n": 1,
   "type": "word",
   "task": "Say these words three times each: apple, banana, rice, bread, milk. Say each one slowly, then fast, then in a whisper.",
   "tip": "Say the words with your child and let them hear you say them in a relaxed way. Do not correct every sound."
  },
  {
   "n": 2,
   "type": "listen",
   "task": "Press the sound button on each word: apple, banana, rice, bread, milk. Point to the word you hear, with someone at home.",
   "tip": "Say a word and let your child point or show it. Praise the attempt, not only the right answer."
  },
  {
   "n": 3,
   "type": "speak",
   "task": "Say this sentence with different words from the list: \"I like ___. I do not like ___.\" Say it five times.",
   "tip": "Listen without hurrying. If they get stuck, say the sentence slowly and let them copy it."
  },
  {
   "n": 4,
   "type": "read",
   "task": "Read the words aloud: water, egg, chicken, hungry, tasty. Clap once for every word.",
   "tip": "Let your child read to you. Wait before you help."
  },
  {
   "n": 5,
   "type": "write",
   "task": "Draw a picture of apple and banana. Write each word under its picture.",
   "tip": "Look at the drawing and ask about it in English: \"What is this?\""
  },
  {
   "n": 6,
   "type": "play",
   "task": "Play Word Hunt with a family member. Say a word from the list; they find something for it, or point to it, or act it out. Then swap.",
   "tip": "Play for five minutes and keep it light. Winning is not the point."
  },
  {
   "n": 7,
   "type": "free",
   "task": "Choose your own practice. Teach one word to someone at home, sing a song in English, or draw your favourite word.",
   "tip": "Ask what they chose and why. Any English they use today counts."
  },
  {
   "n": 8,
   "type": "word",
   "task": "Say these words three times each: apple, banana, rice, bread, milk. Say each one slowly, then fast, then in a whisper.",
   "tip": "Say the words with your child and let them hear you say them in a relaxed way. Do not correct every sound."
  },
  {
   "n": 9,
   "type": "listen",
   "task": "Press the sound button on each word: apple, banana, rice, bread, milk. Point to the word you hear, with someone at home.",
   "tip": "Say a word and let your child point or show it. Praise the attempt, not only the right answer."
  },
  {
   "n": 10,
   "type": "speak",
   "task": "Say this sentence with different words from the list: \"I like ___. I do not like ___.\" Say it five times.",
   "tip": "Listen without hurrying. If they get stuck, say the sentence slowly and let them copy it."
  },
  {
   "n": 11,
   "type": "read",
   "task": "Read the words aloud: water, egg, chicken, hungry, tasty. Clap once for every word.",
   "tip": "Let your child read to you. Wait before you help."
  },
  {
   "n": 12,
   "type": "write",
   "task": "Draw a picture of apple and banana. Write each word under its picture.",
   "tip": "Look at the drawing and ask about it in English: \"What is this?\""
  },
  {
   "n": 13,
   "type": "play",
   "task": "Play Word Hunt with a family member. Say a word from the list; they find something for it, or point to it, or act it out. Then swap.",
   "tip": "Play for five minutes and keep it light. Winning is not the point."
  },
  {
   "n": 14,
   "type": "show",
   "task": "Show your stickers and say five words from this adventure to a family member. Then colour your adventure badge.",
   "tip": "Ask your child to teach you three words. Teaching is the best way to remember."
  }
 ],
 "mission": "Say five words and one full sentence about \"Food And Drink\" to someone at home."
}
EPPJSON
, true );
