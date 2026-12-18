from overlay import *

# ---------------- A1 (6 pages) ----------------
a1 = {}
DK = '#1c1c28'
# Week 1-2
a1[2] = [
  P(310, 300, 350, 52), R(text(310, 318, 350, 'Theme: <span style="color:#1b3d8f">Home, Family &amp; Numbers</span>', 21, '#1c1c28', 800, align='center')),
  P(266, 412, 222, 92), R(bullets(270, 418, 218, ['Talk about my family', 'Name rooms in my home', 'Write simple sentences'], 15.5, DK, '#222', 9)),
  P(505, 412, 170, 90), R(bullets(508, 418, 170, ['Family members', 'Rooms &amp; furniture', 'Numbers (1&ndash;20)'], 16.5, DK, '#222', 9)),
  P(172, 576, 302, 159, 'light'), R('<div style="position:absolute;left:398px;top:726px;width:68px;height:10px;background:#fcfcfc"></div><div style="position:absolute;left:398px;top:736px;width:68px;height:1.5px;background:#94b4cb"></div><div style="position:absolute;left:398px;top:737.5px;width:68px;height:4px;background:#f3fafa"></div>'), R(bullets(178, 580, 296, ['Family stories with picture clues', 'Number songs and counting chants', 'Listen and tick the right picture'], 16.5, DK, '#222', 14)),
  P(502, 578, 186, 140), R(bullets(504, 580, 186, ['Introduce my family: &ldquo;This is my brother.&rdquo;', 'Count things at home', 'Ask &ldquo;How many?&rdquo;'], 16, DK, '#222', 10)),
  P(170, 796, 302, 120), R(bullets(178, 800, 296, ['Read sight words (the, is, my)', 'Read short sentences with pictures', 'Match sentence to picture'], 16.5, DK, '#222', 12)),
  P(504, 796, 170, 124), R(bullets(504, 800, 176, ['Capital letters, full stops', 'Label my home picture', 'Numbers one to ten'], 15, DK, '#222', 12)),
  P(676, 866, 74, 52),
  P(176, 968, 302, 70), R(bullets(178, 972, 290, ['Family tree craft', 'Number bingo', '&ldquo;Who Is In My Family?&rdquo; game'], 15, '#1c1c28', '#d81b60', 5)),
  P(508, 968, 192, 70), R(bullets(510, 972, 190, ['Read 3 sentences daily', 'Family tree worksheet'], 15.5, DK, '#222', 8)),
]
# Week 3-4
a1[3] = [
  P(392, 343, 222, 86), R(bullets(396, 346, 218, ['Find naming, action and describing words', 'Use he, she, it and they', 'Use a, an and plurals'], 13.5, DK, '#222', 5)),
  P(292, 604, 332, 80), R(bullets(300, 610, 320, ['Body parts: head, hands, feet', 'Clothes: shirt, cap, shoes', 'Opposites: tall / short, hot / cold'], 16, DK, '#5b2d9c', 7)),
  P(638, 560, 170, 118),
  R('<div style="position:absolute;left:678px;top:568px;width:60px;height:40px;border-radius:50%;background:#2fa33a;color:#fff;font:700 22px/40px Nunito;text-align:center">tall</div>'
    '<div style="position:absolute;left:652px;top:616px;width:70px;height:44px;border-radius:50%;background:#6a3fb0;color:#fff;font:700 21px/44px Nunito;text-align:center">short</div>'
    '<div style="position:absolute;left:732px;top:624px;width:70px;height:40px;border-radius:50%;background:#f6c244;color:#4a3300;font:700 21px/40px Nunito;text-align:center">cold</div>'),
  P(166, 790, 138, 24), R(bullets(168, 793, 136, ['Body-part songs'], 14.5, DK, '#222', 0)),
  P(326, 816, 146, 44), R(bullets(328, 818, 146, ['Use opposites (tall, short)'], 15.5, DK, '#222', 0)),
  P(160, 1000, 150, 46), R(bullets(162, 1004, 150, ['Dress-up game'], 15, DK, '#d81b60', 0)),
  P(160, 1052, 106, 26), R(bullets(162, 1054, 108, ['Sorting race'], 14.5, DK, '#d81b60', 0)),
]
# Week 5-6
a1[4] = [
  P(514, 448, 136, 30), R(bullets(516, 452, 140, ['Days of the week'], 16.5, DK, '#222', 0)),
  P(216, 586, 190, 26), R(bullets(216, 589, 190, ['My day stories'], 18, DK, '#222', 0)),
]
# Week 7-8
a1[5] = [
  P(528, 494, 150, 26), R(bullets(530, 497, 150, ['Places, weather'], 17, DK, '#222', 0)),
  P(540, 548, 170, 46),
  R('<div style="position:absolute;left:546px;top:552px;width:52px;height:34px;border-radius:17px;background:#f6c244;color:#4a3300;font:700 14px/34px Nunito;text-align:center">town</div>'
    '<div style="position:absolute;left:606px;top:552px;width:52px;height:34px;border-radius:17px;background:#7ec8f0;color:#0c3b57;font:700 14px/34px Nunito;text-align:center">sunny</div>'
    '<div style="position:absolute;left:666px;top:552px;width:52px;height:34px;border-radius:17px;background:#9ad79b;color:#0f4a16;font:700 14px/34px Nunito;text-align:center">rainy</div>'),
  P(470, 843, 160, 24), R(bullets(472, 845, 160, ['Story showcase'], 15, DK, '#d81b60', 0)),
]

# ---------------- A2 (7 pages) ----------------
a2 = {}
DK2 = '#1a1a1a'
a2[2] = [
  P(210, 672, 232, 52, 'light'), R(bullets(212, 676, 226, ['Follow the main idea of English videos'], 19, DK2, '#222', 0, 1.15, plain=True)),
]
a2[3] = [
  P(464, 500, 384, 72, 'light'), R(bullets(468, 503, 378, ['Audio clips about hobbies, sports and free time', 'Spot word stress and linking sounds in dialogues', 'Minimal pairs: ship / sheep, bad / bed, live / leave'], 14.5, DK2, '#222', 4)),
  P(464, 608, 384, 72, 'light'), R(bullets(468, 611, 378, ['Talk about hobbies and opinions using &ldquo;because&rdquo;', 'Tongue twisters and drills (-ed endings, word stress)', 'Ask and answer questions in pairs (do / does)'], 14.5, DK2, '#222', 4)),
  P(464, 722, 384, 52, 'light'), R(bullets(468, 727, 378, ['Short passages: find context clues and synonyms', 'Word builder: prefixes, suffixes and compound words'], 14.5, DK2, '#222', 8)),
  P(464, 812, 384, 52, 'light'), R(bullets(468, 817, 378, ['Write a 5&ndash;7 sentence paragraph with a topic sentence', 'Join ideas with and, but, because and so'], 14.5, DK2, '#222', 8)),
  P(192, 987, 470, 80, 'light'), R(bullets(194, 988, 470, ['Build longer sentences with and, but, because and so', 'Grow vocabulary with prefixes, suffixes and synonyms', 'Say minimal pairs and silent letters (knife, lamb) clearly', 'Write a clear paragraph with a topic sentence and details'], 15.5, '#1d3b2a', '#1d3b2a', 1.7, plain=True)),
]
a2[4] = [
  P(300, 792, 300, 40, 'light'), R(bullets(304, 796, 296, ['Write a &ldquo;My Weekend Diary&rdquo; using different tenses'], 15.5, DK2, '#222', 0)),
  P(236, 1045, 420, 26), R(text(238, 1046, 420, 'Tell a short story about a weekend in 3 tenses', 18.5, '#fff')),
]
a2[6] = [
  P(274, 797, 344, 40, 'light'), R(bullets(294, 800, 322, ['Final Project: Create a mini class newsletter with short articles'], 14.5, DK2, '#222', 0)),
  P(300, 560, 322, 24, 'light'), R(text(302, 561, 322, '&ldquo;My Dream Job&rdquo; or &ldquo;A Person Who Inspires Me&rdquo;', 14.5, DK2)),
]

if __name__ == '__main__':
    build('a1', 6, a1)
    build('a2', 7, a2)
    print('html ok')
