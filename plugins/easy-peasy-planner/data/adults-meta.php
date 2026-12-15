<?php
if ( ! defined( 'ABSPATH' ) ) exit;
return json_decode( <<<'EPPJSON'
{
 "type": "adults",
 "title": "English Learning Planner For Adults",
 "units": 6,
 "unit_days": 30,
 "unit_word": "Month",
 "day_types": [
  {
   "k": "vocab",
   "en": "Vocabulary Day",
   "ur": "الفاظ کا دن"
  },
  {
   "k": "listen",
   "en": "Listening Day",
   "ur": "سننے کا دن"
  },
  {
   "k": "speak",
   "en": "Speaking Day",
   "ur": "بولنے کا دن"
  },
  {
   "k": "read",
   "en": "Reading Day",
   "ur": "پڑھنے کا دن"
  },
  {
   "k": "write",
   "en": "Writing Day",
   "ur": "لکھنے کا دن"
  },
  {
   "k": "grammar",
   "en": "Grammar Day",
   "ur": "قواعد کا دن"
  },
  {
   "k": "free",
   "en": "Free Choice Day",
   "ur": "اپنی پسند کا دن"
  },
  {
   "k": "catch",
   "en": "Catch-Up Day",
   "ur": "باقی کام کا دن"
  },
  {
   "k": "lock",
   "en": "Lock It In Day",
   "ur": "پکا کرنے کا دن"
  }
 ],
 "unit_names": [
  "Building Foundations",
  "Growing Confidence",
  "Expanding Fluency",
  "Sharpening Skills",
  "Advanced Practice",
  "Fluency & Voice"
 ],
 "unit_ur": [
  "بنیاد مضبوط کریں",
  "اعتماد میں اضافہ",
  "روانی میں وسعت",
  "مہارتوں میں نکھار",
  "اعلیٰ مشق",
  "روانی اور آواز"
 ],
 "sample_days": 7
}
EPPJSON
, true );
