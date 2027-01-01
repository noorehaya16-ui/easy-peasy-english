=== Easy Peasy SEO ===
Version 0.1.0. The SEO tab of the Social Studio: /social-studio/seo/ (school admin only).

Parts
- Website Check: reads every page of the sitemap, once a week by itself or with the button. Changes nothing.
- Google Texts: titles and descriptions, saved through Yoast's route /yoast/v1/bulk_editor/update_search. Undo for the last 300 changes. The four course pages and the Karachi page have their text in the LMS plugin (course-pages.php).
- Searches: Search Console through Site Kit; the person must be signed in there. Claude can send the same rows with POST /epseo/v1/search {words:[[words,page,country,clicks,seen,position]],pages:[[page,country,clicks,seen,position]],months:[["2026-12",country,clicks,seen,position]]}. Countries are three letters (pak, are).
- Target Words: data/targets.json is only the first list; after a change the list is in the option epseo_targets.
- Old Addresses: a 301 that works only on a 404.
- Plan: data/plan.json.

The button in the studio is added by includes/page.php and assets/tab.js. The plugin Easy Peasy Social is not changed.
"Write It For Me" uses epso_claude() of Easy Peasy Social and shows only when the owner's Claude key is saved there.
