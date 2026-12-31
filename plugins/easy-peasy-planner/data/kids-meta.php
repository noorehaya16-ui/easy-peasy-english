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
   "ur": "الفاظ کا دن"
  },
  {
   "k": "listen",
   "en": "Listen Day",
   "ur": "سننے کا دن"
  },
  {
   "k": "speak",
   "en": "Say-It Day",
   "ur": "بولنے کا دن"
  },
  {
   "k": "read",
   "en": "Read Day",
   "ur": "پڑھنے کا دن"
  },
  {
   "k": "write",
   "en": "Write Day",
   "ur": "لکھنے کا دن"
  },
  {
   "k": "play",
   "en": "Play Day",
   "ur": "کھیل کا دن"
  },
  {
   "k": "free",
   "en": "Free Day",
   "ur": "اپنی پسند کا دن"
  },
  {
   "k": "catch",
   "en": "Catch-Up Day",
   "ur": "باقی کام کا دن"
  },
  {
   "k": "show",
   "en": "Show-Off Day",
   "ur": "دکھانے کا دن"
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
 "unit_ur": [
  "پہلے قدم",
  "بڑھتے الفاظ",
  "روزمرہ زندگی",
  "میں اور میری دنیا",
  "باہر کی دنیا",
  "کھیل اور اظہار"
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
   "Say the letter sounds, not the letter names. For example, say the first sound of sun, not the name of the letter. Keep each sound short and clear. Your child will hear the sound button on whole words, so you say the single sounds yourself."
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
 "pre_guide_ur": [
  [
   "شروع کرنے سے پہلے",
   "یہ پلانر آپ اور آپ کے بچے کے ساتھ مل کر استعمال کرنے کے لیے ہے۔ بچہ انگریزی سننا اور بولنا سیکھ رہا ہے، اس لیے آپ رہنمائی کریں اور وہ آپ کے پیچھے چلے۔ ساتھ ساتھ بیٹھیں، ٹی وی بند کریں، اور ہر نشست مختصر رکھیں، تقریباً دس منٹ۔"
  ],
  [
   "ہر دن کیسے چلتا ہے",
   "ہر دن ایک چھوٹا کام ہے، اس کے ساتھ والدین کی رہنمائی کے مرحلے، اور چند الفاظ جنہیں بچہ ٹیپ کر کے سن سکتا ہے۔ ختم کر کے بٹن دبائیں تو بچے کو اسٹیکر ملتا ہے۔"
  ],
  [
   "کیا کہیں اور کیا نہ کہیں",
   "ہر کوشش پر \"شاباش\" کہیں۔ لفظ غلط ہو تو غلطی بتائے بغیر خود صحیح بول دیں۔ چھوٹے بچے سے کسی لفظ کو بار بار دہرانے کو نہ کہیں۔"
  ],
  [
   "آوازوں کے بارے میں",
   "حروف کی آوازیں مختصر اور صاف بولیں، حرف کا نام نہیں۔ مثال کے طور پر sun کی پہلی آواز، نہ کہ حرف کا نام۔ بچہ ساؤنڈ بٹن مکمل الفاظ پر سنے گا، اکیلی آوازیں آپ خود بولیں۔"
  ],
  [
   "اگر کوئی دن اچھا نہ گزرے",
   "اسے چھوڑ دیں۔ اگلے دن واپس آئیں۔ ہر مہینے ایک کیچ اپ ڈے اسی لیے ہے۔"
  ],
  [
   "آپ کا بچہ پیچھے نہیں ہے",
   "بچے اپنی رفتار سے سیکھتے ہیں۔ جو بچہ زیادہ تر دن تھوڑی مشق کرتا ہے وہ اچھا کر رہا ہے۔ دوسرے بچوں سے مقابلہ نہ کریں۔"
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
