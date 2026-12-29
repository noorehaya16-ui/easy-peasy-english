=== Easy Peasy Social ===
Stable tag: 0.1.0
Requires PHP: 7.4
License: GPLv2 or later

A social media studio for the school at /social-studio/ (admins only; also "Social Studio" in the WordPress menu).
Calendar, post editor, branded picture maker, 28 ready ideas, optional writing with Claude, and publishing to a
Facebook Page and Instagram now or at a set time.

Pages of the studio: Calendar, Create, Posts, Ready Ideas, Accounts. The one-time Facebook setup is explained in Accounts.
Other apps (WhatsApp, TikTok, YouTube, LinkedIn) are shared by hand: copy the caption, save the picture.

For Claude tasks (admin login): POST /wp-json/epso/v1/posts
{"title","caption","link","targets":["facebook","instagram"],"card":{"style":"bold|list|compare|quote|word","color":"purple|pink|blush|cream","size":"portrait|square|landscape","tag","headline","sub","points":[]}}
This always makes a draft. Only the owner schedules or publishes.

Safety: tokens and keys are encrypted in the database and never sent to the browser. The final publish call is never repeated
by itself; if Meta's answer is lost, the post is marked "Not Published" with a note to check the page first.
Due posts go out with WP-Cron (every 5 minutes, needs a visit) or a Hostinger cron job on wp-cron.php.

== Changelog ==
= 0.1.0 =
* First version.
