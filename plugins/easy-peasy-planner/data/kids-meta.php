<?php
if ( ! defined( 'ABSPATH' ) ) exit;
return json_decode( <<<'EPPJSON'
{
 "type": "kids",
 "title": "English Adventure Planner For Kids",
 "units": 6,
 "unit_days": 14,
 "unit_word": "Adventure",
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
   "k": "show",
   "en": "Show-Off Day",
   "ur": ""
  }
 ],
 "unit_names": [
  "About Me",
  "Colours And Shapes",
  "Animals",
  "Food And Drink",
  "School And Home",
  "My Day"
 ],
 "unit_sub": [
  "Hello, Friends",
  "Colour Garden",
  "Animal Friends",
  "Yummy Table",
  "My Little World",
  "Sun To Moon"
 ],
 "sample_days": 7,
 "tracks": [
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
