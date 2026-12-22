=== Easy Peasy Mascot ===
Version: 0.3.1

Peasy, the talking 3D guide for the Easy Peasy English homepage.

== How To Use ==
1. Plugins > Add New > Upload Plugin, choose easy-peasy-mascot-v0.1.0.zip, Install, then Activate.
2. Open the page in Elementor. Add a full-width section, put a "Shortcode" widget in it and type: [easy_peasy_mascot]
3. Settings > Easy Peasy Mascot: choose where each button goes (course pages, Enroll, WhatsApp number).

== What It Does ==
- Hero, course cards, practice tools and a call to action, in the brand colours.
- Peasy speaks a welcome in Urdu or English ("Suniye"), and "Sab Dikhao" gives a guided tour: she moves to each course and points at it while captions show what she says.
- Tap Peasy to make her talk. Clicking any link or button makes her stop.
- Files load only on the page that has the shortcode. All styles are scoped to the mascot block.

== Credits ==
3D library: three.js r128 (MIT licence, see assets/three-LICENSE.txt). Voice: ElevenLabs (Urdu, English welcome). English tour voice: Kokoro 82M (Apache 2.0 licence).

== Changelog ==
= 0.3.1 =
* Pre A1, A1 and A2: "View Course" opens the new course content pages of the LMS (1.10.0), where Peasy starts explaining by herself. Without that LMS version the old Courses page opens as before.
= 0.3.0 =
* Tap a course card (or its Suniye / Listen button) and Peasy talks about that course only, then stops.
* If a visitor just watches for 12 seconds, Peasy starts the tour by herself (at most twice a visit). If the browser blocks sound, the tour runs silently with captions and an "Awaz Chalayen" (Sound On) button. Scrolling, tapping or a key stops a self-started tour.
= 0.2.2 =
* Voice files carry the plugin version, so browsers load the new voice after an update instead of an old saved copy.
= 0.2.1 =
* English tour: IELTS now said the right way ("eye-elts").
= 0.2.0 =
* English tour: with English chosen, "Show Me Around" now speaks English.
* "Shuru Se" (Start Again) button, and a small bar at the bottom during the tour to start again or stop.
* Laptop fix: the screen no longer shakes during the tour (the site's smooth scrolling was fighting Peasy's own scrolling).
