=== Easy Peasy Social ===
Stable tag: 0.9.0
Requires PHP: 7.4
License: GPLv2 or later

A social media studio for the school at /social-studio/ (admins only; also "Social Studio" in the WordPress menu).
Makes pictures, carousels, reels and long videos with the school's design, and publishes to a Facebook Page, Instagram and
YouTube now or at a set time. TikTok, WhatsApp and LinkedIn are shared by hand: copy the caption, save the picture or video.

Pages of the studio: Calendar, My Plan, Competitors, Research, Approve, Create, Posts, Inbox, Results, Ready Ideas, Accounts. The one-time Facebook and
YouTube setups are explained in Accounts. Public pages: /links/ (for the Instagram bio) and /go/... (counted links).

Videos are made in the browser (Chrome is best) with the bundled Mediabunny library (MPL-2.0, assets/vendor). Nothing is sent
to another service for this. The music is made by the plugin itself.

Inbox: comments (and messages, if switched on) with ready answers. Answering by itself is off until the owner switches it on.
An answer is never sent twice: if Meta's reply is lost, it is marked for a check by hand.

For Claude tasks (admin login): POST /wp-json/epso/v1/posts
{"title","caption","link","targets":["facebook","instagram"],"card":{"style":"bold|list|compare|quote|word","color":"purple|pink|blush|cream","size":"portrait|square|landscape","tag","headline","sub","points":[]}}
Also: kind (picture|carousel|reel|video), slides [{style,color,tag,headline,sub,points[],say}], caption_ig, yt {title,tags,kids}.
This always makes a draft. Only the owner schedules or publishes.

Safety: tokens and keys are encrypted in the database and never sent to the browser. The final publish call is never repeated
by itself; if Meta's answer is lost, the post is marked "Not Published" with a note to check the page first.
Due posts go out with WP-Cron (every 5 minutes, needs a visit) or a Hostinger cron job on wp-cron.php.

Auto Pilot: GET /wp-json/epso/v1/autopilot says how many posts are needed, the writing rules and used titles.
POST the same address with {"posts":[{title,style,tag,headline,sub,points[],caption,hashtags[],caption_ig,kind,slides[],yt_title,yt_tags,series}]}: drafts with a planned day.
The owner approves them on the Approve page; only then are they scheduled.

My Plan: GET /wp-json/epso/v1/plan gives the approved scripts and the draft of each one ("post").
A finished video: upload it (POST /wp-json/wp/v2/media), then POST /wp-json/epso/v1/posts/<post> with {"media":[<id>]}.
A new script, only after the owner said yes: POST /wp-json/epso/v1/plan {"day","series","title","hook","say","caption"}.

Research: once a day the studio reads the public YouTube feed of each watched channel, and Instagram's Business Discovery when
Instagram is connected. It keeps titles, links and numbers only. GET /wp-json/epso/v1/research shows everything.
The daily Claude task sends TikTok and Facebook findings and new original ideas: POST /wp-json/epso/v1/research
{"found":[{place,who,title,url,n,what:"views|likes",why}],"ideas":[{title,why,kind:"carousel|reel",caption,slides:[{style,color,tag,headline,sub,say}],say}]}
Only numbers that were really seen. Only the topic is taken from others, never their words.

== Changelog ==
= 0.9.0 =
* 250 competitors from Pakistan, India and Bangladesh (YouTube, Instagram, Facebook, TikTok), with filters by time, country, topic and kind, and a search.
* What Works Now: topics, kinds of titles and times that do well, and a plan that Auto Pilot follows.
* Websites: the most visited English learning websites of the three countries and the world, with their rank and an idea for us.
= 0.8.0 =
* Competitors: every watched account with its posts as pictures, the numbers, the most watched ones of all time, and a player inside the studio. YouTube now also gives Shorts and most watched videos.
* Shorts and long videos are compared with their own usual number.
= 0.7.0 =
* Series: posts in parts, with the first 7 parts of Ammi Ki Daant ready. Each part goes to Approve with the next free day.
* Make 3 More (Results) and Make A Post From This (Inbox): a list that the daily Claude task reads and answers with drafts.
= 0.6.4 =
* The studio has its own login page, which can be put on the phone as an app. The team makes a password there and stays logged in for 90 days.
= 0.6.3 =
* The browser no longer fills the website login into the App ID and App Secret boxes.
= 0.6.2 =
* The Social Studio button is now near the start of the black bar, in pink, and also shows on phones. In a full bar it was hidden.
= 0.6.1 =
* Easy ways in: a Social Studio button in the black admin bar, the short address /studio/, and an app icon for phone and computer.
= 0.6.0 =
* Team (in Accounts): give a manager or helper the Social Studio without website admin. Two levels: makes posts and the admin approves, or can also approve and publish. Accounts, keys and Team stay with the admin. Members can upload only pictures, videos and sound.
= 0.5.0 =
* Research: every day by itself. Topics that work now, posts that did much better than usual, posts growing fast, 10 of our own ready ideas, and a list of accounts to watch. Auto Pilot reads it too.
= 0.4.0 =
* My Plan: the 12 approved video scripts, each with its own day in the calendar and a place for its finished video. Auto Pilot fills the other days.
= 0.3.0 =
* Reels, carousels and long videos, with your own recorded voice, words on the screen and music.
* YouTube: videos and Shorts are uploaded by themselves after approval.
* Inbox: answer comments and messages in one place, ready answers, optional answering of common questions.
* Results: followers, views, best kind and best time, clicks on your links. Auto Pilot learns from them.
* Series, special days, blog posts as carousels, other words for Instagram, "Make Again" for old good posts, a page for the bio link.
= 0.2.0 =
* Auto Pilot: one post for every day of the coming week, waiting on the new Approve page with an "Approve All" button. On/off and the daily time are in Accounts.
= 0.1.0 =
* First version.
